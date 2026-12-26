import { z } from "zod";
import type { CoachFacts, GapFacts, Rule } from "./types";
import { decideGap } from "./calc";
import { toLatinDigits } from "./engine";
import { roles, skills } from "./seed";

const text = (max: number) => z.string().trim().min(1).max(max);
const level = z.number().int().min(0).max(4);

/* ---------- Agent output schemas ---------- */
export const readingSchema = z.object({
  role_id: z.string().max(40).nullable(),
  skills: z.array(z.object({ skill_id: text(40), level: z.number().int().min(1).max(4), must_have: z.boolean() })).max(12),
  pay: z.string().max(80).nullable(), vacancies: z.number().int().min(1).max(9999).nullable(),
  unmapped: z.array(text(60)).max(12), language: z.enum(["bn", "en", "banglish"]),
});
export const recommendationSchema = z.object({
  priority: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  action: text(200),
  reason: text(300).refine((r) => r.split(/\s+/).length <= 30, "reason must be 30 words or fewer"),
  rule_id: text(5), confidence: z.number().min(0).max(1), needs_human: z.boolean(),
});
export const coachSchema = z.object({
  match: z.number().min(0).max(100),
  steps: z.array(z.object({ skill_id: text(40), from: level, to: level, reason: text(300) })).max(12),
  second_path: text(40), rule_id: text(5),
});
export const briefSchema = z.object({ summary: text(600), action: text(300) });

/* ---------- Request schemas (server input validation) ---------- */
const id = z.string().regex(/^[\w-]{1,40}$/);
export const factsSchema = z.object({
  gap_id: id.nullable(), skill_id: id, skill_name: text(80), skill_name_bn: text(120),
  mentions: z.number().int().min(0).max(100000), total: z.number().int().min(0).max(100000), weight: z.number().min(0).max(100),
  required: level, taught: level, coverage: z.number().min(0).max(1),
  prior_mentions: z.number().int().min(0).max(100000), prior_total: z.number().int().min(0).max(100000), teacher_level: level,
});
export const ruleSchema = z.object({
  id: z.string().regex(/^R(0[1-9]|1[01])$/), title: text(80), title_bn: text(120), condition: text(400), condition_bn: text(500),
  threshold: z.record(z.string().max(30), z.number().min(0).max(1000)), action: text(300),
  priority: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]).nullable(), source: text(200), version: z.number().int().min(1).max(10000),
  decision_types: z.array(z.enum(["reading", "gap", "coaching", "outcome", "score"])).max(5),
});
const rulesSchema = z.array(ruleSchema).length(11);
export const requestSchema = z.discriminatedUnion("agent", [
  z.object({ agent: z.literal("reader"), text: text(2000), extra: z.record(id, z.array(text(60)).max(20)).default({}) }),
  z.object({ agent: z.literal("analyst"), facts: factsSchema, rules: rulesSchema }),
  z.object({
    agent: z.literal("coach"), rules: rulesSchema,
    facts: z.object({
      role_id: id, match: z.number().min(0).max(100), evidence: z.number().int().min(0), second_path: id, second_match: z.number().min(0).max(100),
      steps: z.array(z.object({ skill_id: id, name: text(80), from: level, to: level, weight: z.number(), gain: z.number(), unlocks: z.array(text(80)).max(6), after: text(80).nullable() })).max(12),
    }),
  }),
  z.object({ agent: z.literal("brief"), facts: factsSchema, language: z.enum(["en", "bn"]), rule_id: z.string().max(5), action: text(300), reason: text(400) }),
]);
export type AgentRequest = z.infer<typeof requestSchema>;

/* ---------- Checks in code after every AI output ---------- */
export type Check<T> = { ok: true; value: T } | { ok: false; error: string };
const fail = (error: string): { ok: false; error: string } => ({ ok: false, error });
const numbersIn = (t: string) => (toLatinDigits(t).replace(/\bR\d{2}\b/g, "").match(/\d[\d,]*(\.\d+)?/g) ?? []).map((n) => Number(n.replace(/,/g, "")));
/** Every number in the sentence must be one of the input numbers. */
export function inventedNumbers(sentence: string, allowed: number[]): number[] {
  return numbersIn(sentence).filter((n) => !allowed.some((a) => Math.abs(a - n) < 0.051));
}
const values = (f: GapFacts) => [f.mentions, f.total, f.weight, f.required, f.taught, f.coverage, f.prior_mentions, f.prior_total, f.teacher_level, 90];

export function checkRecommendation(raw: unknown, f: GapFacts, supplied: Rule[], rules: Rule[]): Check<z.infer<typeof recommendationSchema>> {
  const p = recommendationSchema.safeParse(raw);
  if (!p.success) return fail(`Schema: ${p.error.issues[0].path.join(".")} ${p.error.issues[0].message}`);
  const v = p.data, d = decideGap(f, rules);
  if (!supplied.some((r) => r.id === v.rule_id)) return fail(`rule_id ${v.rule_id} is not one of the supplied rules`);
  const odd = [...inventedNumbers(v.reason, values(f)), ...inventedNumbers(v.action, values(f))];
  if (odd.length) return fail(`Number ${odd[0]} is not in the input`);
  if (!d || v.priority !== d.priority) return fail(`Priority must be ${d?.priority ?? "decided by a person"}`);
  if (v.rule_id !== d.rule_id) return fail(`The deciding rule is ${d.rule_id}`);
  return { ok: true, value: { ...v, needs_human: v.confidence < 0.7 ? true : v.needs_human } };
}
export function checkReading(raw: unknown, post: string, candidates: string[]): Check<z.infer<typeof readingSchema>> {
  const p = readingSchema.safeParse(raw);
  if (!p.success) return fail(`Schema: ${p.error.issues[0].path.join(".")} ${p.error.issues[0].message}`);
  const v = p.data;
  if (v.role_id !== null && !roles.some((r) => r.id === v.role_id)) return fail(`Unknown role_id ${v.role_id}`);
  const bad = v.skills.find((k) => !skills.some((x) => x.id === k.skill_id) || !candidates.includes(k.skill_id));
  if (bad) return fail(`skill_id ${bad.skill_id} is not a candidate skill`);
  if (new Set(v.skills.map((k) => k.skill_id)).size !== v.skills.length) return fail("A skill is listed twice");
  const seen = numbersIn(post);
  const odd = inventedNumbers(`${v.pay ?? ""} ${v.vacancies ?? ""}`, seen);
  if (odd.length) return fail(`Number ${odd[0]} is not in the post`);
  return { ok: true, value: v };
}
const PROMISE = /guarantee|will get (a|the) job|promise|চাকরি নিশ্চিত|নিশ্চয়তা/i;
export function checkCoach(raw: unknown, f: CoachFacts, supplied: Rule[]): Check<z.infer<typeof coachSchema>> {
  const p = coachSchema.safeParse(raw);
  if (!p.success) return fail(`Schema: ${p.error.issues[0].path.join(".")} ${p.error.issues[0].message}`);
  const v = p.data;
  if (!supplied.some((r) => r.id === v.rule_id)) return fail(`rule_id ${v.rule_id} is not one of the supplied rules`);
  if (v.match !== f.match || v.second_path !== f.second_path) return fail("match and second_path must equal the input");
  if (v.steps.length !== f.steps.length || v.steps.some((s, i) => s.skill_id !== f.steps[i].skill_id || s.from !== f.steps[i].from || s.to !== f.steps[i].to)) return fail("steps must equal the input steps, in the same order");
  const allowed = [f.match, f.second_match, f.evidence, 90, ...f.steps.flatMap((s) => [s.from, s.to, s.weight, s.gain])];
  for (const s of v.steps) {
    const odd = inventedNumbers(s.reason, allowed);
    if (odd.length) return fail(`Number ${odd[0]} is not in the input`);
    if (PROMISE.test(s.reason)) return fail("R10: never promise a job");
  }
  return { ok: true, value: v };
}
export function checkBrief(raw: unknown, f: GapFacts): Check<z.infer<typeof briefSchema>> {
  const p = briefSchema.safeParse(raw);
  if (!p.success) return fail(`Schema: ${p.error.issues[0].path.join(".")} ${p.error.issues[0].message}`);
  const odd = inventedNumbers(`${p.data.summary} ${p.data.action}`, values(f));
  return odd.length ? fail(`Number ${odd[0]} is not in the input`) : { ok: true, value: p.data };
}
