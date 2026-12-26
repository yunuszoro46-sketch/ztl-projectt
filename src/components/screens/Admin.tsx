"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { decideGap, gapFacts, getSkill, ruleText } from "@/lib/calc";
import { skills } from "@/lib/seed";
import type { Priority as P, Rule } from "@/lib/types";
import { Blocked, Button, Card, LinkButton, ModeBadge, Notice, PageHead, RuleLink, Select, Status, Table, TextLink, when } from "../ui";

const limitsOf: Record<string, [string, string, number, number, number]> = {
  weight: ["Demand weight, %", "চাহিদা, %", 1, 100, 1], coverage: ["Coverage below", "কভারেজ এর কম", 0.01, 1, 0.01], taught: ["Taught level at least", "পড়ানো লেভেল অন্তত", 1, 4, 1],
  share: ["Share of postings under, %", "বিজ্ঞপ্তির অংশ এর কম, %", 1, 50, 1], min_postings: ["Unique postings needed", "দরকারি আলাদা বিজ্ঞপ্তি", 1, 100, 1], similarity: ["Similar text at least, %", "লেখার মিল অন্তত, %", 50, 100, 1],
  days: ["Days", "দিন", 1, 365, 1], min_group: ["Smallest group shown", "সবচেয়ে ছোট গ্রুপ", 5, 50, 1],
};
function RuleEditor({ rule }: { rule: Rule }) {
  const { t, s, set, log, guard, say } = useStore();
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const keys = Object.keys(rule.threshold);
  function save() {
    if (!guard("rule.edit", rule.id)) return;
    const next: Record<string, number> = {};
    for (const k of keys) {
      const [label, , min, max, step] = limitsOf[k], raw = draft[k] ?? String(rule.threshold[k]), v = Number(raw);
      if (!raw.trim() || !Number.isFinite(v) || v < min || v > max || (step === 1 && !Number.isInteger(v))) return setError(t(`${label}: enter a ${step === 1 ? "whole " : ""}number from ${min} to ${max}.`, `${min} থেকে ${max}-এর মধ্যে সংখ্যা দিন।`));
      next[k] = v;
    }
    setError("");
    if (keys.every((k) => next[k] === rule.threshold[k])) return say(t("Nothing changed.", "কিছু বদলায়নি।"));
    set((o) => ({ rules: o.rules.map((r) => (r.id === rule.id ? { ...r, threshold: next, version: r.version + 1 } : r)) }));
    log({ action: "Rule changed", entity_id: rule.id, input_summary: keys.map((k) => `${k} ${rule.threshold[k]}`).join(", "), output_summary: keys.map((k) => `${k} ${next[k]}`).join(", ") + `, version ${rule.version + 1}`, rule_ids: [rule.id], result: "Saved" });
    setDraft({}); say(t(`${rule.id} saved as version ${rule.version + 1}.`, `${rule.id} সংস্করণ ${rule.version + 1} হিসেবে সংরক্ষিত।`));
  }
  return (
    <li className="border-b border-line py-4 last:border-0">
      <p className="font-medium">{rule.id} {t(rule.title, rule.title_bn)} <span className="text-sm font-normal text-soft">{t(`version ${rule.version}`, `সংস্করণ ${rule.version}`)}</span></p>
      <p className="text-soft">{ruleText(rule, s.lang)}</p>
      <div className="mt-2 flex flex-wrap items-end gap-3">
        {keys.map((k) => <div key={k}><label htmlFor={`${rule.id}-${k}`} className="mb-1 block text-sm">{rule.id} {t(limitsOf[k][0], limitsOf[k][1])}</label><input id={`${rule.id}-${k}`} type="number" inputMode="decimal" min={limitsOf[k][2]} max={limitsOf[k][3]} step={limitsOf[k][4]} value={draft[k] ?? String(rule.threshold[k])} onChange={(e) => setDraft({ ...draft, [k]: e.target.value })} className="num min-h-11 w-32 rounded-md border border-line px-3" /></div>)}
        <Button kind="plain" onClick={save}>{t(`Save ${rule.id}`, `${rule.id} সংরক্ষণ`)}</Button>
      </div>
      {error && <p role="alert" className="mt-2 text-danger">{error}</p>}
    </li>
  );
}

export function Admin() {
  const { s, t, may, guard, set, log, evidence, aiAvailable, mode, say, ready } = useStore();
  const [rerun, setRerun] = useState<{ before: string; after: string } | null>(null);
  const [choice, setChoice] = useState<Record<string, string>>({});
  if (!may("rule.edit")) return <><PageHead title={t("Admin", "অ্যাডমিন")} /><Blocked /><div className="mt-4"><LinkButton href="/demo-admin">{t("Open as Academic admin", "একাডেমিক অ্যাডমিন হিসেবে খুলুন")}</LinkButton></div></>;
  const g4 = s.gaps.find((g) => g.id === "G-004")!;
  const label = (p: number | null, r: string | null) => (p ? t(`Priority ${p} (${r})`, `অগ্রাধিকার ${p} (${r})`) : t("No rule matches, a person decides", "নিয়ম মেলেনি, মানুষ ঠিক করবেন"));
  function rerunGap() {
    if (!guard("rule.edit", "G-004")) return;
    const d = decideGap(gapFacts(evidence, g4.programme_id, g4.role_id, g4.skill_id, g4.id), s.rules);
    const p: P | null = d?.priority ?? null, r = d?.rule_id ?? null;
    setRerun({ before: label(g4.priority, g4.rule_id), after: label(p, r) });
    log({ action: "Gap re-run", entity_id: "G-004", input_summary: `Before: priority ${g4.priority ?? "none"} (${g4.rule_id ?? "no rule"})`, output_summary: `After: priority ${p ?? "none"} (${r ?? "no rule"})`, rule_ids: r ? [r] : [], mode: "rule", result: p === g4.priority && r === g4.rule_id ? "No change" : "Changed" });
    set((o) => ({ gaps: o.gaps.map((x) => (x.id === "G-004" ? { ...x, priority: p, rule_id: r } : x)) }));
  }
  function map(term: string) {
    const id = choice[term];
    if (!id) return say(t("Choose a skill first.", "আগে একটি দক্ষতা বাছুন।"));
    if (!guard("skill.map", term)) return;
    set((o) => ({ aliases: { ...o.aliases, [id]: [...(o.aliases[id] ?? []), term] }, unmapped: o.unmapped.map((u) => (u.term === term ? { ...u, mapped_to: id } : u)) }));
    log({ action: "Skill mapped", entity_id: id, input_summary: term, output_summary: `Now read as ${getSkill(id).name_en}`, result: "Saved" });
  }
  const p1 = s.gaps.filter((g) => g.priority === 1);
  const open = s.unmapped.filter((u) => !u.mapped_to);
  return (
    <>
      <PageHead title={t("Admin", "অ্যাডমিন")}>{t("Keep the rules current. Every change is made by a person and logged.", "নিয়ম হালনাগাদ রাখুন। প্রতিটি পরিবর্তন মানুষ করেন এবং লগে থাকে।")}</PageHead>
      {s.warned && <div className="mb-5"><Notice kind="error"><strong>{t("The last quality check was below the pass mark.", "শেষ মান যাচাই পাস করেনি।")}</strong> {t("AI is switched off and the rule engine is in use. Review the failed tests before switching AI back on.", "AI বন্ধ, নিয়ম ইঞ্জিন চলছে। AI চালুর আগে ব্যর্থ পরীক্ষা দেখুন।")}</Notice></div>}
      <div className="grid gap-5 lg:grid-cols-[3fr_2fr]">
        <Card title={t("Rule thresholds", "নিয়মের সীমা")}><ul>{s.rules.filter((r) => Object.keys(r.threshold).length).map((r) => <RuleEditor key={r.id} rule={r} />)}</ul></Card>
        <div className="grid content-start gap-5">
          <Card title={t("Re-run a gap", "ঘাটতি আবার চালান")}>
            <p>G-004 Git: <strong data-testid="g004">{label(g4.priority, g4.rule_id)}</strong></p>
            <Button className="mt-3" onClick={rerunGap} disabled={!ready}>{t("Re-run G-004", "G-004 আবার চালান")}</Button>
            {rerun && <div className="mt-3"><Notice>{t(`Before: ${rerun.before}. Now: ${rerun.after}. Logged.`, `আগে: ${rerun.before}। এখন: ${rerun.after}। লগে রাখা হয়েছে।`)}</Notice></div>}
          </Card>
          <Card title={t("AI mode", "AI মোড")}>
            <p className="mb-2"><ModeBadge /></p>
            <p className="text-soft">{aiAvailable ? t("AI is available on the server.", "সার্ভারে AI আছে।") : t("No AI key is set on the server, so the rule engine does all the work even when AI is allowed.", "সার্ভারে AI কী নেই, তাই AI অনুমোদিত থাকলেও নিয়ম ইঞ্জিন কাজ করে।")}</p>
            <Button kind="plain" className="mt-3" aria-pressed={s.ai_on} onClick={() => { if (!guard("ai.switch", "AI mode")) return; const next = !s.ai_on; set({ ai_on: next }); log({ action: "AI setting changed", entity_id: "AI mode", output_summary: next ? "AI allowed" : "Rule engine only", result: "Saved" }); }}>{s.ai_on ? t("Use rule engine only", "শুধু নিয়ম ইঞ্জিন") : t("Allow AI mode", "AI অনুমতি দিন")}</Button>
          </Card>
          <Card title={t("Latest quality check", "শেষ মান যাচাই")}>
            {s.eval_run ? <p><span className="num text-3xl font-semibold text-accent">{s.eval_run.score} / {s.eval_run.total}</span><br />{s.eval_run.passed ? t("Passed", "পাস") : t("Below pass mark", "পাস করেনি")}, {when(s.eval_run.time, s.lang)}</p> : <p className="text-soft">{t("Not run yet in this browser.", "এই ব্রাউজারে এখনও চালানো হয়নি।")}</p>}
            <div className="mt-3"><LinkButton kind="plain" href="/audit">{t("Open tests and log", "পরীক্ষা ও লগ খুলুন")}</LinkButton></div>
          </Card>
        </div>
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card title={t("Unmapped skills", "অচেনা দক্ষতা")}>
          {!open.length && <p className="text-soft">{t("Every skill is mapped.", "সব দক্ষতা মেলানো আছে।")}</p>}
          <ul className="grid gap-4">{open.map((u) => <li key={u.term}><p><strong>{u.term}</strong> <span className="text-sm text-soft">{t(`from ${u.source}`, `উৎস ${u.source}`)}</span></p><div className="mt-1 flex flex-wrap items-end gap-3"><Select className="grow" label={t(`Map ${u.term} to`, `${u.term} মেলান`)} value={choice[u.term] ?? ""} onChange={(e) => setChoice({ ...choice, [u.term]: e.target.value })}><option value="">{t("Choose a skill", "দক্ষতা বাছুন")}</option>{skills.map((k) => <option key={k.id} value={k.id}>{t(k.name_en, k.name_bn)}</option>)}</Select><Button kind="plain" onClick={() => map(u.term)}>{t("Map", "মেলান")}</Button></div></li>)}</ul>
          {s.unmapped.some((u) => u.mapped_to) && <p className="mt-3 text-soft">{t("Mapped:", "মেলানো:")} {s.unmapped.filter((u) => u.mapped_to).map((u) => `${u.term} → ${getSkill(u.mapped_to!).name_en}`).join(", ")}</p>}
        </Card>
        <Card title={t("Priority 1 gaps to review", "অগ্রাধিকার ১ ঘাটতি পর্যালোচনা")}>
          <Table caption={t("Priority 1 gaps", "অগ্রাধিকার ১ ঘাটতি")} head={[t("Gap", "ঘাটতি"), t("Skill", "দক্ষতা"), t("Status", "অবস্থা"), t("Review", "পর্যালোচনা")]}>
            {p1.map((g) => <tr key={g.id}><td><TextLink href={`/app/gaps/${g.id}`}>{g.id}</TextLink></td><td>{t(getSkill(g.skill_id).name_en, getSkill(g.skill_id).name_bn)}{g.rule_id && <div><RuleLink id={g.rule_id} /></div>}</td><td><Status value={g.status} /></td><td>{s.reviewed.includes(g.id) ? t("Reviewed", "দেখা হয়েছে") : <Button kind="plain" onClick={() => { if (!guard("rule.edit", g.id)) return; set((o) => ({ reviewed: [...o.reviewed, g.id] })); log({ action: "Priority 1 gap reviewed", entity_id: g.id, rule_ids: g.rule_id ? [g.rule_id] : [], result: "Reviewed" }); }}>{t("Mark reviewed", "দেখা হয়েছে")}</Button>}</td></tr>)}
          </Table>
        </Card>
      </div>
    </>
  );
}
