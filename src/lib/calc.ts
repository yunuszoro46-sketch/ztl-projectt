import type { CoachFacts, Gap, GapFacts, Posting, Priority, Rule, Student } from "./types";
import { courseSkills, courses, dayBefore, gaps as seedGaps, graduates, postingHistory, programmes, roles, skills, teacherSkills, TODAY } from "./seed";

export const round1 = (n: number) => Math.round((n + Number.EPSILON) * 10) / 10;
export const pct = (n: number) => `${round1(n).toFixed(1)}%`;
export const getSkill = (id: string) => skills.find((x) => x.id === id)!;
export const getRole = (id: string) => roles.find((x) => x.id === id)!;
export const getProgramme = (id: string) => programmes.find((x) => x.id === id)!;
export const getRule = (rules: Rule[], id: string) => rules.find((r) => r.id === id)!;
export const ruleText = (r: Rule, lang: "en" | "bn" = "en") =>
  (lang === "bn" ? r.condition_bn : r.condition).replace(/\{(\w+)\}/g, (_, k) => String(r.threshold[k]));
const daysBetween = (a: string, b: string) => Math.round((Date.parse(b.slice(0, 10)) - Date.parse(a.slice(0, 10))) / 86400000);
export { daysBetween };

/* ---------- R09 clean evidence ---------- */
/** Bangla letters can be stored in two ways. Normalise both the pattern and the text before matching. */
export const rx = (source: string, flags = "i") => new RegExp(source.normalize("NFC"), flags);
const MONEY = rx("রেজিস্ট্রেশন ফি|জামানত|টাকা জমা দি|registration fee|security deposit|application fee|pay .{0,20}to apply|(taka|fee) (joma|dite hobe)|joma dite hobe");
export const asksForMoney = (text: string) => MONEY.test(text.normalize("NFC"));
const tokens = (t: string) => t.normalize("NFC").toLowerCase().split(/[\s।.,;!?]+/).filter(Boolean);
export function similarity(a: string, b: string): number {
  const x = tokens(a), y = tokens(b);
  if (!x.length || !y.length) return 0;
  const pool = new Map<string, number>();
  x.forEach((w) => pool.set(w, (pool.get(w) ?? 0) + 1));
  let hit = 0;
  y.forEach((w) => { const c = pool.get(w) ?? 0; if (c > 0) { hit++; pool.set(w, c - 1); } });
  return (200 * hit) / (x.length + y.length);
}
export interface CleanEvidence { unique: Posting[]; duplicates: { id: string; of: string }[]; excluded: { id: string; reason: string }[] }
export function cleanPostings(list: Posting[], rules: Rule[]): CleanEvidence {
  const { similarity: min, days } = getRule(rules, "R09").threshold;
  const out: CleanEvidence = { unique: [], duplicates: [], excluded: [] };
  for (const p of [...list].sort((a, b) => a.posted_on.localeCompare(b.posted_on) || a.id.localeCompare(b.id))) {
    if (asksForMoney(p.raw_text)) { out.excluded.push({ id: p.id, reason: "Asks applicants for money" }); continue; }
    const twin = out.unique.find((u) => u.employer_id === p.employer_id && u.role_id === p.role_id
      && daysBetween(u.posted_on, p.posted_on) <= days && similarity(u.raw_text, p.raw_text) >= min);
    if (twin) out.duplicates.push({ id: p.id, of: twin.id }); else out.unique.push(p);
  }
  return out;
}

/* ---------- F2 score, R04 ---------- */
export function taughtLevel(programmeId: string, skillId: string): number {
  const ids = courses.filter((c) => c.programme_id === programmeId).map((c) => c.id);
  return Math.max(0, ...courseSkills.filter((c) => ids.includes(c.course_id) && c.skill_id === skillId).map((c) => c.taught_level));
}
export const teacherLevel = (programmeId: string, skillId: string) =>
  Math.max(0, ...teacherSkills.filter((t) => t.programme_id === programmeId && t.skill_id === skillId).map((t) => t.level));
export const coverageOf = (taught: number, required: number) => (required <= 0 ? 1 : Math.min(1, taught / required));

export interface ScoreRow { skill_id: string; mentions: number; total: number; weight: number; required: number; taught: number; coverage: number; weighted: number }
export interface Score { rows: ScoreRow[]; total: number; sumWeighted: number; sumWeight: number; score: number }

const rolePosts = (clean: CleanEvidence, roleId: string) =>
  clean.unique.filter((p) => p.role_id === roleId && p.posted_on > dayBefore(90) && p.posted_on <= TODAY);
export function demand(clean: CleanEvidence, roleId: string, skillId: string) {
  const list = rolePosts(clean, roleId);
  const mentions = list.filter((p) => p.skills.some((k) => k.skill_id === skillId)).length;
  return { mentions, total: list.length, weight: list.length ? (mentions / list.length) * 100 : 0 };
}
export function scoreLevels(clean: CleanEvidence, roleId: string, levelOf: (skillId: string) => number): Score {
  const rows = getRole(roleId).required.map((r) => {
    const d = demand(clean, roleId, r.skill_id);
    const taught = levelOf(r.skill_id);
    const coverage = coverageOf(taught, r.level);
    return { skill_id: r.skill_id, ...d, required: r.level, taught, coverage, weighted: d.weight * coverage };
  });
  const sumWeighted = rows.reduce((a, r) => a + r.weighted, 0);
  const sumWeight = rows.reduce((a, r) => a + r.weight, 0);
  return { rows, total: rolePosts(clean, roleId).length, sumWeighted, sumWeight, score: sumWeight ? round1((sumWeighted / sumWeight) * 100) : 0 };
}
export const alignment = (clean: CleanEvidence, programmeId: string, roleId: string, whatIf: Record<string, number> = {}) =>
  scoreLevels(clean, roleId, (id) => whatIf[id] ?? taughtLevel(programmeId, id));

/* ---------- F3 gap decision, R01 R02 R03 R05 ---------- */
export function gapFacts(clean: CleanEvidence, programmeId: string, roleId: string, skillId: string, gapId: string | null = null): GapFacts {
  const d = demand(clean, roleId, skillId);
  const k = getSkill(skillId);
  const required = getRole(roleId).required.find((r) => r.skill_id === skillId)?.level ?? 0;
  const taught = taughtLevel(programmeId, skillId);
  const h = postingHistory.find((x) => x.role_id === roleId);
  return {
    gap_id: gapId, skill_id: skillId, skill_name: k.name_en, skill_name_bn: k.name_bn,
    mentions: d.mentions, total: d.total, weight: round1(d.weight), required, taught,
    coverage: Math.round(coverageOf(taught, required) * 1000) / 1000,
    prior_mentions: h?.mentions[skillId] ?? 0, prior_total: h?.postings ?? 0, teacher_level: teacherLevel(programmeId, skillId),
  };
}
export interface Decision { priority: Priority; rule_id: "R01" | "R02" | "R03" | "R05" }
export function decideGap(f: GapFacts, rules: Rule[]): Decision | null {
  const t = (id: string) => getRule(rules, id).threshold;
  const weight = f.total ? (f.mentions / f.total) * 100 : 0;
  const coverage = coverageOf(f.taught, f.required);
  const prior = f.prior_total ? (f.prior_mentions / f.prior_total) * 100 : 0;
  let hit: Decision | null = null;
  if (weight >= t("R01").weight && coverage === 0) hit = { priority: 1, rule_id: "R01" };
  else if (weight >= t("R02").weight && coverage < t("R02").coverage) hit = { priority: 2, rule_id: "R02" };
  else if (f.taught >= t("R03").taught && weight < t("R03").share && prior < t("R03").share) hit = { priority: 3, rule_id: "R03" };
  if (f.total < t("R05").min_postings && (hit || coverage < 1)) return { priority: 4, rule_id: "R05" };
  return hit;
}
/** R07: true when no teacher holds the skill at the required level. */
export const needsTeacherTraining = (f: GapFacts) => f.required > 0 && f.teacher_level < f.required;

/** The 3 most relevant rules: decision type first, then how well the condition fits. */
export function retrieveRules(kind: "gap" | "coaching", rules: Rule[], f?: GapFacts): Rule[] {
  const winner = f ? decideGap(f, rules)?.rule_id : undefined;
  const fit = (r: Rule) => {
    if (kind === "coaching") return r.id === "R10" ? 3 : r.id === "R04" ? 2 : 1;
    if (r.id === winner) return 5;
    if (r.id === "R07") return f && needsTeacherTraining(f) ? 4 : 0;
    if (r.id === "R06") return 3;
    if (f && r.id === "R02") return f.weight >= r.threshold.weight && f.coverage < r.threshold.coverage ? 2 : 1;
    return 1;
  };
  return rules.filter((r) => r.decision_types.includes(kind)).sort((a, b) => fit(b) - fit(a) || a.id.localeCompare(b.id)).slice(0, 3);
}

/* ---------- R08 high impact ---------- */
const HIGH_IMPACT = rx(String.raw`(clos|shut|stop|end|discontinu)\w*\s.{0,40}(programme|program|department|diploma)|(cut|reduc|remov)\w*\s.{0,30}seats?|(refus|den|withdraw|stop)\w*\s.{0,30}(support|stipend|help)|প্রোগ্রাম বন্ধ|বিভাগ বন্ধ|আসন কমা|সহায়তা বন্ধ`);
export const isHighImpact = (text: string) => HIGH_IMPACT.test(text.normalize("NFC"));

/* ---------- F5 coach ---------- */
export function coachFacts(clean: CleanEvidence, input: Pick<Student, "skills" | "programme_id">, roleId: string): CoachFacts {
  const own = scoreLevels(clean, roleId, (id) => input.skills[id] ?? 0);
  const todo = own.rows.filter((r) => r.taught < r.required).map((r) => ({ ...r, gain: round1(r.weight * (1 - r.coverage)) }));
  const steps: CoachFacts["steps"] = [];
  const left = [...todo];
  while (left.length) {
    // A skill waits while its prerequisite is still to be learned. Among the rest, the biggest gain goes first.
    const open = left.filter((r) => !left.some((o) => o.skill_id === getSkill(r.skill_id).prerequisite_id));
    const next = (open.length ? open : left).sort((a, b) => b.gain - a.gain || a.skill_id.localeCompare(b.skill_id))[0];
    left.splice(left.indexOf(next), 1);
    const pre = getSkill(next.skill_id).prerequisite_id;
    steps.push({
      skill_id: next.skill_id, name: getSkill(next.skill_id).name_en, from: next.taught, to: next.required, weight: round1(next.weight), gain: next.gain,
      unlocks: todo.filter((o) => getSkill(o.skill_id).prerequisite_id === next.skill_id).map((o) => getSkill(o.skill_id).name_en),
      after: steps.some((x) => x.skill_id === pre) ? getSkill(pre!).name_en : null,
    });
  }
  const score = (rid: string) => scoreLevels(clean, rid, (id) => input.skills[id] ?? 0).score;
  const same = getProgramme(input.programme_id).role_ids.filter((r) => r !== roleId);
  const pool = same.length ? same : roles.map((r) => r.id).filter((r) => r !== roleId);
  const second = pool.map((id) => ({ id, m: score(id) })).sort((a, b) => b.m - a.m)[0];
  return { role_id: roleId, match: own.score, evidence: own.total, steps, second_path: second.id, second_match: second.m };
}

/* ---------- F6 outcomes, R11 ---------- */
export function outcomes(programmeId: string, cohort: number, rules: Rule[], list = graduates) {
  const { days, min_group } = getRule(rules, "R11").threshold;
  const group = list.filter((x) => x.programme_id === programmeId && x.cohort === cohort);
  if (group.length < min_group) return { hidden: true as const, min_group };
  const answered = group.filter((x) => x.responded);
  const study = answered.filter((x) => x.status === "further_study").length;
  const inField = answered.filter((x) => x.status === "employed" && x.in_field && x.days_to_job !== null && x.days_to_job <= days).length;
  const base = answered.length - study;
  return {
    hidden: false as const, graduates: group.length, responded: answered.length, study, inField, base, days,
    placement: base > 0 ? round1((inField / base) * 100) : null, response: round1((answered.length / group.length) * 100),
  };
}
export function medianDaysToAction(list: Gap[] = seedGaps) {
  const d = list.filter((x) => x.status === "Approved" && x.decided_at).map((x) => daysBetween(x.first_seen, x.decided_at!)).sort((a, b) => a - b);
  if (!d.length) return null;
  const m = d.length >> 1;
  return { median: d.length % 2 ? d[m] : (d[m - 1] + d[m]) / 2, count: d.length };
}
