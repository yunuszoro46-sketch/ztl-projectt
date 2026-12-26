"use client";
import { useState } from "react";
import { newId, useStore } from "@/lib/store";
import { gapFacts, getProgramme, getRole, getSkill, needsTeacherTraining, retrieveRules } from "@/lib/calc";
import { gapAction, gapReason, recommend, routeNames } from "@/lib/engine";
import { roleNames } from "@/lib/permissions";
import { TODAY } from "@/lib/seed";
import type { Mode, Recommendation, RouteId } from "@/lib/types";
import { Blocked, Button, Card, LinkButton, Notice, PageHead, Priority, RuleLink, Status, when, Why } from "../ui";

export function GapDetail({ id }: { id: string }) {
  const { s, t, may, guard, set, log, callAgent, evidence, say, ask, ready } = useStore();
  const [busy, setBusy] = useState(false), [none, setNone] = useState(false);
  const [out, setOut] = useState<{ rec: Recommendation; mode: Mode; rules: string[] } | null>(null);
  const [step, setStep] = useState<"" | "approve" | "reject">("");
  const [reason, setReason] = useState("");
  const g = s.gaps.find((x) => x.id === id)!;
  const k = getSkill(g.skill_id), title = `${g.id}: ${t(k.name_en, k.name_bn)}`;
  if (!may("score.view")) return <><PageHead title={title} /><Blocked /></>;
  const f = gapFacts(evidence, g.programme_id, g.role_id, g.skill_id, g.id);

  async function getRecommendation() {
    if (!guard("gap.recommend", id)) return;
    setBusy(true); setOut(null); setNone(false);
    const rec = recommend(f, s.rules);
    if (!rec) {
      setNone(true); setBusy(false);
      set((o) => ({ gaps: o.gaps.map((x) => (x.id === id ? { ...x, priority: null, rule_id: null } : x)) }));
      ask(id, "No rule matches this gap");
      return;
    }
    const supplied = retrieveRules("gap", s.rules, f).map((r) => r.id);
    const r = await callAgent<Recommendation>({ agent: "analyst", facts: f, rules: s.rules }, id, `${f.mentions} of ${f.total} postings, taught ${f.taught}, required ${f.required}`, () => rec);
    set((o) => ({ gaps: o.gaps.map((x) => (x.id === id ? { ...x, priority: r.output.priority, rule_id: r.output.rule_id } : x)) }));
    log({ action: "Recommendation given", entity_id: id, input_summary: `Weight ${f.weight}%, coverage ${f.coverage}`, output_summary: `Priority ${r.output.priority}, ${r.output.rule_id}`, rule_ids: supplied, mode: r.mode, result: "Waiting for approval" });
    setOut({ rec: r.output, mode: r.mode, rules: supplied }); setBusy(false);
  }
  const thin = f.total < s.rules.find((r) => r.id === "R05")!.threshold.min_postings;
  function start(kind: "approve" | "reject") {
    if (!guard("gap.decide", id)) return;
    if (kind === "approve" && thin) return say(t("Not enough evidence to approve (R05). Ask for more posts.", "অনুমোদনের মতো প্রমাণ নেই (R05)। আরও বিজ্ঞপ্তি দরকার।"));
    setStep(kind);
  }
  function decide(decision: "Approved" | "Rejected", route: RouteId | null) {
    if (!guard("gap.decide", id) || (decision === "Approved" && thin)) return;
    const why = decision === "Rejected" ? reason.trim().slice(0, 300) : "";
    if (decision === "Rejected" && !why) return say(t("Write a short reason first.", "আগে ছোট করে কারণ লিখুন।"));
    set((o) => ({
      gaps: o.gaps.map((x) => (x.id === id ? { ...x, status: decision, route, decided_at: TODAY } : x)),
      approvals: [{ id: newId("A"), gap_id: id, role: o.role, decision, reason: why, route, created_at: new Date().toISOString() }, ...o.approvals],
    }));
    log({ action: decision === "Approved" ? "Gap approved" : "Gap rejected", entity_id: id, input_summary: `Priority ${g.priority ?? "none"}`, output_summary: route ? `Route: ${routeNames[route][0]}` : `Reason: ${why}`, rule_ids: [...(g.rule_id ? [g.rule_id] : []), "R06"], result: decision });
    setStep(""); setReason("");
  }
  const timeline = s.audit.filter((a) => a.entity_id === id && !a.action.includes("rule engine") && !a.action.includes("AI call"));
  const facts: [string, string][] = [
    [t("Programme", "প্রোগ্রাম"), t(getProgramme(g.programme_id).name, getProgramme(g.programme_id).name_bn)], [t("Role", "পদ"), t(getRole(g.role_id).title_en, getRole(g.role_id).title_bn)],
    [t("Demand", "চাহিদা"), t(`${f.mentions} of ${f.total} postings (${f.weight}%)`, `${f.total}টির ${f.mentions}টি (${f.weight}%)`)], [t("Required level", "প্রয়োজনীয় লেভেল"), f.required ? String(f.required) : t("Not in this role", "এই পদে নেই")],
    [t("Taught level", "পড়ানো লেভেল"), String(f.taught)], [t("Coverage", "কভারেজ"), f.required ? String(f.coverage) : "–"],
  ];
  return (
    <>
      <PageHead title={title} />
      <div className="grid gap-5 lg:grid-cols-[3fr_2fr]">
        <div className="grid content-start gap-5">
          <Card>
            <p className="mb-4 flex flex-wrap items-center gap-2"><Status value={g.status} /><Priority n={g.priority} />{g.rule_id && <RuleLink id={g.rule_id} />}</p>
            <dl className="num grid grid-cols-2 gap-4 sm:grid-cols-3">{facts.map(([a, b]) => <div key={a}><dt className="text-sm text-soft">{a}</dt><dd className="font-medium">{b}</dd></div>)}</dl>
          </Card>
          <Card title={t("Recommendation", "পরামর্শ")}>
            {!out && !none && <p className="mb-3 text-soft">{t("Code decides the priority. The explanation cites the rule it used.", "অগ্রাধিকার কোড ঠিক করে। ব্যাখ্যায় নিয়মের আইডি থাকে।")}</p>}
            {none && <Notice>{t("No rule matches. Sent to a person.", "কোনো নিয়ম মেলেনি। একজন মানুষের কাছে পাঠানো হয়েছে।")}</Notice>}
            {out && <div aria-live="polite" data-testid="recommendation">
              <p className="mb-2"><Priority n={out.rec.priority} /></p>
              <p className="text-lg font-semibold">{out.mode === "rule" ? gapAction(f, out.rec.rule_id, s.lang) : out.rec.action}</p>
              <p className="mt-1">{out.mode === "rule" ? gapReason(f, out.rec.rule_id, s.lang) : out.rec.reason}</p>
              {needsTeacherTraining(f) && <div className="mt-3"><Notice><strong>{t("Teacher training needed.", "শিক্ষকের প্রশিক্ষণ দরকার।")}</strong> {t(`No teacher holds this skill at level ${f.required}. Train one before the module starts (R07).`, `লেভেল ${f.required}-এ কোনো শিক্ষক নেই। মডিউল শুরুর আগে প্রশিক্ষণ দিন (R07)।`)}</Notice></div>}
              <Why rules={[out.rec.rule_id]} entity={id} mode={out.mode} confidence={out.rec.confidence} evidence={t(`${f.total} unique postings`, `${f.total}টি আলাদা বিজ্ঞপ্তি`)}>
                <p className="mb-2 text-sm">{t(`Rules considered: ${out.rules.join(", ")}. A person must approve any action.`, `বিবেচিত নিয়ম: ${out.rules.join(", ")}। যেকোনো কাজে মানুষের অনুমোদন লাগবে।`)}</p>
              </Why>
            </div>}
            <Button className="mt-4" kind={out ? "plain" : "main"} onClick={getRecommendation} disabled={busy || !ready}>{busy ? t("Working…", "কাজ চলছে…") : t("Get recommendation", "পরামর্শ নিন")}</Button>
          </Card>
        </div>
        <div className="grid content-start gap-5">
          <Card title={t("Department head decision", "বিভাগীয় প্রধানের সিদ্ধান্ত")}>
            {g.status !== "Open" ? <><p>{t(`${g.status} on ${g.decided_at}.`, `${g.decided_at} তারিখে ${g.status === "Approved" ? "অনুমোদিত" : "প্রত্যাখ্যাত"}।`)} {g.route && t(`Route: ${routeNames[g.route][0]}.`, `পথ: ${routeNames[g.route][1]}।`)}</p>{g.status === "Approved" && <div className="mt-3"><LinkButton kind="plain" href={`/app/documents?gap=${g.id}`}>{t("Open the brief", "প্রস্তাব খুলুন")}</LinkButton></div>}</> : <>
              <div className="flex flex-wrap gap-2"><Button onClick={() => start("approve")} disabled={!ready}>{t("Approve", "অনুমোদন")}</Button><Button kind="danger" onClick={() => start("reject")} disabled={!ready}>{t("Reject", "প্রত্যাখ্যান")}</Button></div>
              {!may("gap.decide") && <p className="mt-3 text-sm text-soft">{t("Only the department head or academic admin can decide.", "শুধু বিভাগীয় প্রধান বা একাডেমিক অ্যাডমিন সিদ্ধান্ত নিতে পারেন।")}</p>}
              {step === "approve" && <fieldset className="mt-4"><legend className="mb-2 font-medium">{t("Pick a delivery route to approve", "অনুমোদনের জন্য একটি পথ বাছুন")}</legend><div className="grid gap-2">{(Object.keys(routeNames) as RouteId[]).map((r) => <Button key={r} kind="plain" className="text-left" onClick={() => decide("Approved", r)}>{t(...routeNames[r])}</Button>)}</div><p className="mt-2 text-sm text-soft">{t("An institute cannot change a BTEB syllabus alone (R06).", "প্রতিষ্ঠান একা BTEB সিলেবাস বদলাতে পারে না (R06)।")}</p></fieldset>}
              {step === "reject" && <div className="mt-4"><label htmlFor="why" className="mb-1 block font-medium">{t("Reason for rejecting", "প্রত্যাখ্যানের কারণ")}</label><textarea id="why" maxLength={300} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} className="w-full rounded-md border border-line p-3" /><Button kind="danger" className="mt-2" onClick={() => decide("Rejected", null)}>{t("Confirm rejection", "প্রত্যাখ্যান নিশ্চিত করুন")}</Button></div>}
            </>}
          </Card>
          <Card title={t("Timeline", "সময়রেখা")}>
            <ol className="grid gap-4 border-l-2 border-line pl-4" data-testid="timeline">
              {timeline.map((a) => <li key={a.id}><p className="font-medium">{a.action === "Gap approved" ? t("Approved", "অনুমোদিত") : a.action === "Gap rejected" ? t("Rejected", "প্রত্যাখ্যাত") : a.action}</p><p>{a.output_summary}</p><p className="text-sm text-soft">{t(...roleNames[a.actor_role])}, {when(a.time, s.lang)}</p></li>)}
              <li><p className="font-medium">{t("First evidence", "প্রথম প্রমাণ")}</p><p className="text-sm text-soft">{g.first_seen}</p></li>
            </ol>
          </Card>
        </div>
      </div>
    </>
  );
}
