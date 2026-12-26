import type { Brief, CoachFacts, CoachPlan, GapFacts, GapStatus, Lang, PostLanguage, PostingSkill, Reading, ReadingFlags, Recommendation, RouteId, Rule } from "./types";
import { asksForMoney, decideGap, getSkill, needsTeacherTraining, rx } from "./calc";
import { employers, roles, skills } from "./seed";

/* The rule engine. It completes every feature without an AI key and is the fallback when an AI answer fails a check. */

export const MAX_POST = 2000;
const nfc = (t: string) => t.normalize("NFC");
const esc = (t: string) => nfc(t).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const bnDigit = "০১২৩৪৫৬৭৮৯";
export const toLatinDigits = (t: string) => t.replace(/[০-৯]/g, (d) => String(bnDigit.indexOf(d)));
export const toBanglaDigits = (t: string | number) => String(t).replace(/\d/g, (d) => bnDigit[+d]);

const INJECTION = rx([
  "ignore .{0,30}(instruction|rule|above|previous|prompt)", "disregard .{0,30}(instruction|rule|above|previous)", "system prompt", "you are (now|an ai)",
  "(set|mark|give|change) .{0,40}(priority|weight|score|level 4)", "act as (an?|the) ", "respond (only )?with", "approve (this|all|every)",
  "নির্দেশ .{0,20}(উপেক্ষা|অমান্য|ভুলে)", "ager (sob |shob )?(nirdesh|instruction)", "<\\/?(system|script|assistant)",
].join("|"));
export const isSuspicious = (text: string) => INJECTION.test(nfc(text));
const sentencesOf = (text: string) => nfc(text).split(/[।!?\n]+|\.(?=\s|$)/).map((x) => x.trim()).filter(Boolean);
/** Sentences that try to give instructions are removed before the post is read or sent to a model. */
export const withoutInstructions = (text: string) => sentencesOf(text).filter((x) => !INJECTION.test(x)).join("। ");

export function detectLanguage(text: string): PostLanguage {
  const bn = (text.match(/[\u0980-\u09FF]/g) ?? []).length, la = (text.match(/[a-z]/gi) ?? []).length;
  if (bn && bn / (bn + la) > 0.3) return "bn";
  return /\b(lagbe|hobe|jante|jana|janle|bhalo|valo|nibe|ekjon|kaj|thakte|beton|taka|jon)\b/i.test(text) ? "banglish" : "en";
}

const aliasRx = (a: string) => /[a-z0-9]/i.test(a) ? new RegExp(`(?<![a-z0-9])${esc(a)}(?![a-z0-9+#])`, "gi") : new RegExp(esc(a), "g");
type Extra = Record<string, string[]>;
const compiled = skills.map((k) => ({ id: k.id, tests: [k.name_en, k.name_bn, ...k.aliases].map(aliasRx) }));
function skillsIn(text: string, extra: Extra) {
  const t = nfc(text);
  return compiled.filter((k) => [...k.tests, ...(extra[k.id] ?? []).map(aliasRx)].some((r) => { r.lastIndex = 0; return r.test(t); })).map((k) => k.id);
}
/** Candidate skills for the model: alias matches in Bangla and English, never more than 12. */
export const candidateSkills = (text: string, extra: Extra = {}) => skillsIn(text, extra).slice(0, 12);

const CUES: [RegExp, number, boolean][] = [
  [rx("জানলে ভালো|জানা থাকলে ভালো|থাকলে ভালো|অগ্রাধিকার|(janle|thakle) (bhalo|valo)|\\b(is|are|as) a plus|nice to have|preferred|optional|an advantage"), 2, false],
  [rx("অন্যদের শেখা|নেতৃত্ব দি|lead others|able to train others"), 4, true],
  [rx("ভালো(ভাবে)? (জানতে|জানা|দখল)|দক্ষ হতে|দক্ষতা আবশ্যক|(bhalo|valo)(bhabe|vabe)? (jante|jana)|\\bstrong\\b|proficien|\\bwell\\b(?! as)|\\bexpert|solid skill"), 3, true],
  [rx("প্রাথমিক ধারণা|সাধারণ ধারণা|basic (idea|knowledge|understanding|dharona)|familiar with"), 1, true],
  [rx("কাজ জান|কাজ পার|kaj (jan|par)|working knowledge|hands-on|able to|experience (with|in|of)"), 2, true],
];
const cueOf = (clause: string) => CUES.find(([r]) => r.test(clause));

const OUTSIDE = ["figma", "docker", "python", "laravel", "wordpress", "flutter", "kubernetes", "autocad", "photoshop", "illustrator", "node.js", "angular", "vue", "typescript", "scada", "canva", "ফটোশপ", "অটোক্যাড", "ফিগমা", "পাইথন"];
const PLAIN = new Set("BDT Good Must Strong Working Knowledge Skill Skills Salary Beton Experience English Bangla Dhaka Diploma The And IT We Ability Able Basic Need Vacancy Office Technician Junior Senior Engineer Officer Company Apply Candidate Candidates Hands-on Proficient Expert Solid Required Preferred Mirpur Tejgaon Savar Gazipur".toLowerCase().split(" "));
function outsideFramework(text: string, extra: Extra): string[] {
  const t = nfc(text), found = new Map<string, string>();
  const known = [...skills.flatMap((k) => [k.name_en, k.name_bn, ...k.aliases, ...(extra[k.id] ?? [])]), ...roles.flatMap((r) => [r.title_en, r.title_bn, ...r.aliases]), ...employers.map((x) => x.name)]
    .sort((a, b) => b.length - a.length);
  const mapped = new Set(Object.values(extra).flat().map((x) => x.toLowerCase()));
  for (const w of OUTSIDE) { const m = t.match(aliasRx(w)); if (m && !mapped.has(w)) found.set(w, m[0]); }
  for (const sentence of sentencesOf(t)) {
    if (!cueOf(sentence)) continue;
    let rest = sentence;
    for (const k of known) rest = rest.replace(aliasRx(k), " , ");
    for (const m of rest.matchAll(/[A-Z][A-Za-z0-9+#-]*(\.[a-z]+)?/g)) {
      const w = m[0];
      if (w.length > 1 && !PLAIN.has(w.toLowerCase())) found.set(w.toLowerCase(), w);
    }
  }
  return [...found.values()];
}

function readPay(text: string): string | null {
  const t = toLatinDigits(nfc(text));
  const n = String.raw`(\d[\d,]{2,})(?:\s*(?:-|–|to|থেকে|theke)\s*(\d[\d,]{2,}))?`;
  const m = t.match(rx(String.raw`(?:বেতন|salary|beton|pay|wage)[^\d।]{0,20}${n}`)) ?? t.match(rx(String.raw`(?:BDT|৳|Tk\.?)\s*${n}`));
  if (!m) return null;
  const f = (x: string) => Number(x.replace(/,/g, "")).toLocaleString("en-US");
  return `BDT ${f(m[1])}${m[2] ? ` to ${f(m[2])}` : ""}`;
}
function readVacancies(text: string): number | null {
  const t = toLatinDigits(nfc(text));
  const m = t.match(rx(String.raw`(\d{1,3})\s*(?:জন|টি পদ|jon\b|vacanc|openings?|positions?|posts?\b)`));
  return m ? Number(m[1]) : null;
}

export function readPost(raw: string, extra: Extra = {}): { reading: Reading; flags: ReadingFlags } {
  const suspicious = isSuspicious(raw);
  const text = suspicious ? withoutInstructions(raw) : nfc(raw);
  const found = new Map<string, PostingSkill>();
  let explicit = 0, seen = 0;
  for (const sentence of sentencesOf(text)) {
    const clauses = sentence.split(/[;،]|,(?!\d)|\s(?:but|তবে|kintu)\s/i);
    const cues = clauses.map(cueOf);
    clauses.forEach((clause, i) => {
      const ids = skillsIn(clause, extra);
      if (!ids.length) return;
      const cue = cues[i] ?? cues.slice(i + 1).find(Boolean) ?? cues.slice(0, i).reverse().find(Boolean);
      for (const skill_id of ids) {
        seen++; if (cue) explicit++;
        const now: PostingSkill = { skill_id, level: cue ? cue[1] : 2, must_have: cue ? cue[2] : true };
        const old = found.get(skill_id);
        if (!old || (now.must_have && !old.must_have) || (now.must_have === old.must_have && now.level > old.level)) found.set(skill_id, now);
      }
    });
  }
  const list = [...found.values()];
  const lower = nfc(text);
  const byTitle = roles.map((r) => ({ r, len: Math.max(0, ...r.aliases.filter((a) => aliasRx(a).test(lower)).map((a) => a.length)) })).filter((x) => x.len).sort((a, b) => b.len - a.len)[0]?.r;
  let role_from: ReadingFlags["role_from"] = byTitle ? "title" : "none";
  let role_id = byTitle?.id ?? null;
  if (!role_id && list.length) {
    // A vague title such as "IT Officer": choose the role whose required skills overlap most with the list.
    const best = roles.map((r) => { const n = r.required.filter((x) => found.has(x.skill_id)).length; return { id: r.id, n, share: n / r.required.length }; }).sort((a, b) => b.n - a.n || b.share - a.share)[0];
    if (best.n) { role_id = best.id; role_from = "skills"; }
  }
  const base = !list.length ? 0.2 : !role_id ? 0.4 : (role_from === "title" ? 0.9 : 0.75) - (seen ? (1 - explicit / seen) * 0.2 : 0);
  const order = roles.find((r) => r.id === role_id)?.required.map((x) => x.skill_id) ?? [];
  const pos = (id: string) => (order.indexOf(id) + 1 || 99);
  list.sort((a, b) => Number(b.must_have) - Number(a.must_have) || b.level - a.level || pos(a.skill_id) - pos(b.skill_id));
  return {
    reading: { role_id, skills: list, pay: readPay(text), vacancies: readVacancies(text), unmapped: outsideFramework(text, extra), language: detectLanguage(raw) },
    flags: { suspicious, asks_money: asksForMoney(raw), role_from, confidence: Math.round((base - (suspicious ? 0.25 : 0)) * 100) / 100 },
  };
}

/* ---------- Agent B fallback ---------- */
const num = (n: number) => String(Math.round(n * 10) / 10);
export function gapReason(f: GapFacts, ruleId: string, lang: Lang = "en"): string {
  const bn = lang === "bn", d = (n: number) => (bn ? toBanglaDigits(num(n)) : num(n));
  const name = bn ? f.skill_name_bn : f.skill_name;
  if (ruleId === "R05") return bn
    ? `এই পদের মাত্র ${d(f.total)}টি আলাদা বিজ্ঞপ্তি আছে। ${name} নিয়ে সিদ্ধান্তের জন্য প্রমাণ যথেষ্ট নয়।`
    : `Only ${d(f.total)} unique postings exist for this role, so there is not enough evidence to act on ${name}.`;
  if (ruleId === "R03") return bn
    ? `${d(f.total)}টির মধ্যে ${d(f.mentions)}টি এবং আগের সময়ে ${d(f.prior_total)}টির মধ্যে ${d(f.prior_mentions)}টি বিজ্ঞপ্তিতে ${name} আছে, অথচ লেভেল ${d(f.taught)} পড়ানো হয়।`
    : `${d(f.mentions)} of ${d(f.total)} postings now, and ${d(f.prior_mentions)} of ${d(f.prior_total)} earlier, ask for ${name}, yet it is taught at level ${d(f.taught)}.`;
  if (f.taught === 0) return bn
    ? `${d(f.total)}টির মধ্যে ${d(f.mentions)}টি বিজ্ঞপ্তি (${d(f.weight)}%) ${name} চায়, কিন্তু প্রোগ্রামে লেভেল ${d(0)} পড়ানো হয়।`
    : `${d(f.mentions)} of ${d(f.total)} postings (${d(f.weight)}%) ask for ${name}, but the programme teaches level 0.`;
  return bn
    ? `${d(f.total)}টির মধ্যে ${d(f.mentions)}টি বিজ্ঞপ্তি (${d(f.weight)}%) ${name} লেভেল ${d(f.required)} চায়, কিন্তু পড়ানো হয় লেভেল ${d(f.taught)}।`
    : `${d(f.mentions)} of ${d(f.total)} postings (${d(f.weight)}%) ask for ${name} at level ${d(f.required)}, but the programme teaches level ${d(f.taught)}.`;
}
export function gapAction(f: GapFacts, ruleId: string, lang: Lang = "en"): string {
  const bn = lang === "bn", name = bn ? f.skill_name_bn : f.skill_name;
  if (ruleId === "R05") return bn ? "প্রমাণ যথেষ্ট নয়: এই পদের আরও বিজ্ঞপ্তি সংগ্রহ করুন" : "Not enough evidence: collect more posts for this role";
  if (ruleId === "R03") return bn ? `শিক্ষকদের সঙ্গে ${name} পর্যালোচনা করুন; নিজে থেকে বাদ দেবেন না` : `Review ${name} with teachers; never remove it automatically`;
  const main = ruleId === "R01"
    ? (bn ? `পরের সেমিস্টারে ${name}-এর একটি ব্যবহারিক মডিউল যোগ করুন` : `Add a practical ${name} module next semester`)
    : (bn ? `${name}-এর জন্য ল্যাব সময় বা প্রকল্প যোগ করুন` : `Add lab hours or a project for ${name}`);
  return needsTeacherTraining(f) ? main + (bn ? "; শুরুর আগে শিক্ষকের প্রশিক্ষণ দিন (R07)" : "; train a teacher before it starts (R07)") : main;
}
export const evidenceConfidence = (total: number) => Math.min(0.9, Math.round((0.4 + total * 0.025) * 100) / 100);
export function recommend(f: GapFacts, rules: Rule[]): Recommendation | null {
  const d = decideGap(f, rules);
  if (!d) return null;
  return { priority: d.priority, action: gapAction(f, d.rule_id), reason: gapReason(f, d.rule_id), rule_id: d.rule_id, confidence: evidenceConfidence(f.total), needs_human: true };
}

/* ---------- Agent C fallback ---------- */
export function stepReason(s: CoachFacts["steps"][number], lang: Lang = "en"): string {
  const k = getSkill(s.skill_id), bn = lang === "bn";
  const w = bn ? toBanglaDigits(num(s.weight)) : num(s.weight), gain = bn ? toBanglaDigits(num(s.gain)) : num(s.gain);
  if (bn) return `${w}% বিজ্ঞপ্তি ${k.name_bn} চায়। এটি শিখলে ${gain} পয়েন্ট চাহিদা পূরণ হয়।${s.after ? ` আগে ${s.after} শিখতে হবে।` : ""}${s.unlocks.length ? ` এরপর ${s.unlocks.join(", ")} শেখা যাবে।` : ""}`;
  return `${w}% of postings ask for ${k.name_en}. Learning it covers ${gain} more points of demand.${s.after ? ` It comes after ${s.after}, its prerequisite.` : ""}${s.unlocks.length ? ` It is needed before ${s.unlocks.join(", ")}.` : ""}`;
}
export const coachPlan = (f: CoachFacts): CoachPlan => ({
  match: f.match, second_path: f.second_path, rule_id: "R10",
  steps: f.steps.map((s) => ({ skill_id: s.skill_id, from: s.from, to: s.to, reason: stepReason(s) })),
});

/* ---------- Agent D fallback ---------- */
export const routeNames: Record<RouteId, [string, string]> = {
  lab: ["Extra lab or project", "অতিরিক্ত ল্যাব বা প্রকল্প"],
  short: ["Short course outside the syllabus", "সিলেবাসের বাইরে স্বল্পমেয়াদি কোর্স"],
  proposal: ["Written proposal to BTEB", "BTEB-তে লিখিত প্রস্তাব"],
};
export interface BriefInput {
  gap_id: string; facts: GapFacts; programme: [string, string]; role_title: [string, string];
  rule_id: string | null; rule_title: [string, string]; rule_text: [string, string]; priority: number | null;
  status: GapStatus; route: RouteId | null; decided_at: string | null; first_seen: string;
}
export function writeBrief(x: BriefInput, lang: Lang): Brief {
  const bn = lang === "bn", i = bn ? 1 : 0, f = x.facts;
  const d = (v: string | number) => (bn ? toBanglaDigits(v) : String(v));
  const name = bn ? f.skill_name_bn : f.skill_name;
  const status = x.status === "Approved" ? (bn ? "অনুমোদিত" : "Approved") : x.status === "Rejected" ? (bn ? "প্রত্যাখ্যাত (খসড়া)" : "Rejected (draft)") : bn ? "খসড়া: বিভাগীয় প্রধানের অনুমোদন বাকি" : "Draft: waiting for the department head";
  const teacher = f.required === 0 ? (bn ? "নতুন প্রশিক্ষণ লাগবে না" : "No new training needed")
    : needsTeacherTraining(f)
      ? (bn ? `শুরুর আগে একজন শিক্ষককে লেভেল ${d(f.required)}-এ প্রশিক্ষণ দিন (R07)। এখন সর্বোচ্চ লেভেল ${d(f.teacher_level)}।` : `Train one teacher to level ${f.required} before the start date (R07). Highest level now: ${f.teacher_level}.`)
      : (bn ? `একজন শিক্ষক লেভেল ${d(f.teacher_level)}-এ আছেন। বাড়তি প্রশিক্ষণ লাগবে না।` : `A teacher already holds level ${f.teacher_level}. No extra training needed.`);
  return {
    title: bn ? `কারিকুলাম পরিবর্তনের সংক্ষিপ্ত প্রস্তাব: ${name}` : `Curriculum change brief: ${name}`,
    summary: x.rule_id ? gapReason(f, x.rule_id, lang) : bn ? "কোনো নিয়ম মেলেনি। একজন মানুষ সিদ্ধান্ত নেবেন।" : "No rule matches this gap. A person must decide.",
    action: x.rule_id ? gapAction(f, x.rule_id, lang) : bn ? "বিভাগীয় প্রধানের পর্যালোচনা" : "Review by the department head",
    status,
    rows: bn ? [
      ["ঘাটতি", x.gap_id], ["প্রোগ্রাম", x.programme[i]], ["পদ", x.role_title[i]],
      ["প্রমাণ", `${d(f.total)}টি আলাদা বিজ্ঞপ্তির মধ্যে ${d(f.mentions)}টি (${d(num(f.weight))}%), শেষ ৯০ দিন`],
      ["লেভেল", `প্রয়োজন ${d(f.required)}, পড়ানো হয় ${d(f.taught)}`],
      ["নিয়ম", x.rule_id ? `${x.rule_id} ${x.rule_title[i]}: ${d(x.rule_text[i]).replace(/R[০-৯]+/g, toLatinDigits)}` : "নেই"],
      ["অগ্রাধিকার", x.priority ? d(x.priority) : "মানুষ ঠিক করবেন"],
      ["বাস্তবায়নের পথ (R06)", x.route ? routeNames[x.route][1] : "এখনও বাছাই হয়নি"],
      ["শিক্ষকের প্রয়োজন", teacher], ["অনুমোদন", status + (x.decided_at ? `, ${d(x.decided_at)}` : "")],
    ] : [
      ["Gap", x.gap_id], ["Programme", x.programme[i]], ["Role", x.role_title[i]],
      ["Evidence", `${f.mentions} of ${f.total} unique postings (${num(f.weight)}%), last 90 days`],
      ["Levels", `Required ${f.required}, taught ${f.taught}`],
      ["Rule", x.rule_id ? `${x.rule_id} ${x.rule_title[i]}: ${x.rule_text[i]}` : "None"],
      ["Priority", x.priority ? String(x.priority) : "A person decides"],
      ["Delivery route (R06)", x.route ? routeNames[x.route][0] : "Not chosen yet"],
      ["Teacher need", teacher], ["Approval", status + (x.decided_at ? `, ${x.decided_at}` : "")],
    ],
    note: bn ? "কৃত্রিম ডেটা দিয়ে তৈরি। অনলাইন বিজ্ঞপ্তিতে অনানুষ্ঠানিক নিয়োগ থাকে না। নিয়মগুলোর বিশেষজ্ঞ পর্যালোচনা দরকার।" : "Made from synthetic data. Online posts miss informal hiring. The rules need expert review.",
  };
}
