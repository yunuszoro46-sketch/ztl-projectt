"use client";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { coachFacts, getProgramme, getRole, getSkill } from "@/lib/calc";
import { coachPlan, evidenceConfidence, stepReason } from "@/lib/engine";
import { students } from "@/lib/seed";
import type { CoachFacts, CoachPlan, Mode } from "@/lib/types";
import { Badge, Button, Card, Notice, PageHead, Select, TextLink, Why } from "../ui";

export function Coach() {
  const { s, t, may, guard, callAgent, evidence, set, log, say, ready } = useStore();
  const [picked, setPicked] = useState("S-004");
  const [target, setTarget] = useState("");
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState<{ plan: CoachPlan; facts: CoachFacts; mode: Mode; sid: string } | null>(null);
  const [agree, setAgree] = useState(false), [minor, setMinor] = useState(false), [guardian, setGuardian] = useState(false);
  useEffect(() => { const q = new URLSearchParams(window.location.search).get("student"); if (q && students.some((x) => x.id === q)) setPicked(q); }, []);
  const others = may("coach.others");
  const sid = others ? picked : "S-004";
  const st = students.find((x) => x.id === sid)!;
  const rid = target || st.target_role_id;
  const roleOptions = getProgramme(st.programme_id).role_ids;
  const saved = s.plans.find((p) => p.student_id === sid);
  const show = out && out.sid === sid ? out : null;

  async function build() {
    if (!guard("coach.use", sid)) return;
    setBusy(true); setOut(null);
    const facts = coachFacts(evidence, st, rid);
    const r = await callAgent<CoachPlan>({ agent: "coach", facts, rules: s.rules }, sid, `Skill levels only, target ${getRole(rid).title_en}`, () => coachPlan(facts));
    log({ action: "Coaching plan built", entity_id: sid, input_summary: "Skill levels, target role, prerequisites", output_summary: `${facts.match.toFixed(1)}% match: ${facts.steps.map((x) => x.name).join(", ") || "all skills met"}`, rule_ids: [r.output.rule_id, "R04"], mode: r.mode, result: "Done" });
    setOut({ plan: r.output, facts, mode: r.mode, sid }); setBusy(false);
  }
  function save() {
    if (!show || !guard("coach.save", sid)) return;
    set((o) => ({ plans: [{ student_id: sid, plan: show.plan, consent_at: new Date().toISOString() }, ...o.plans.filter((p) => p.student_id !== sid)] }));
    log({ action: "Consent given, plan saved", entity_id: sid, output_summary: "Stored in this browser only", rule_ids: ["R10"], result: "Saved" });
    setAgree(false); setMinor(false); setGuardian(false);
  }
  function withdraw() {
    if (!guard("coach.save", sid)) return;
    set((o) => ({ plans: o.plans.filter((p) => p.student_id !== sid) }));
    log({ action: "Consent withdrawn, plan deleted", entity_id: sid, result: "Deleted" });
    say(t("Consent withdrawn. The saved plan is deleted.", "সম্মতি তুলে নেওয়া হয়েছে। পরিকল্পনা মুছে ফেলা হয়েছে।"));
  }
  return (
    <>
      <PageHead title={t("AI career coach", "AI ক্যারিয়ার পরামর্শ")}>{t("See how a student's skills match a job and what to learn first. The plan uses skill levels only.", "শিক্ষার্থীর দক্ষতা কাজের সঙ্গে কতটা মেলে, আগে কী শিখতে হবে দেখুন। শুধু দক্ষতার লেভেল ব্যবহার হয়।")}</PageHead>
      <div className="grid gap-5 lg:grid-cols-[2fr_3fr]">
        <Card title={t("Student", "শিক্ষার্থী")} className="self-start">
          <Select label={t("Student record", "শিক্ষার্থীর রেকর্ড")} value={sid} disabled={busy} onChange={(e) => { setPicked(e.target.value); setTarget(""); setOut(null); }}>{(others ? students : [st]).map((x) => <option key={x.id} value={x.id}>{x.id}, {x.alias}, {getProgramme(x.programme_id).short}</option>)}</Select>
          {!others && <p className="mt-1 text-sm text-soft">{t("As a student you see only your own plan. In this demo you are S-004.", "শিক্ষার্থী হিসেবে শুধু নিজের পরিকল্পনা দেখবেন। ডেমোতে আপনি S-004।")}</p>}
          <Select className="mt-4" label={t("Target role", "লক্ষ্য পদ")} value={rid} disabled={busy} onChange={(e) => { setTarget(e.target.value); setOut(null); }}>{roleOptions.map((r) => <option key={r} value={r}>{t(getRole(r).title_en, getRole(r).title_bn)}</option>)}</Select>
          <h3 className="mb-1 mt-5">{t("Current skill levels", "বর্তমান দক্ষতার লেভেল")}</h3>
          <ul className="num">{Object.entries(st.skills).map(([k, v]) => <li key={k} className="flex justify-between border-b border-line py-1.5 last:border-0"><span>{t(getSkill(k).name_en, getSkill(k).name_bn)}</span><span>{v}</span></li>)}</ul>
          <Button className="mt-4 w-full" onClick={build} disabled={busy || !ready}>{busy ? t("Building the plan…", "তৈরি হচ্ছে…") : t("Build my plan", "আমার পরিকল্পনা বানান")}</Button>
        </Card>
        <div className="grid content-start gap-5">
          <Card title={t("Plan", "পরিকল্পনা")}>
            {!show && <p className="text-soft">{busy ? t("Building the plan…", "তৈরি হচ্ছে…") : t("Nothing yet. Choose a student and click Build my plan.", "এখনও কিছু নেই। শিক্ষার্থী বেছে বোতামে চাপ দিন।")}</p>}
            {show && <div aria-live="polite" data-testid="plan">
              <p className="num text-4xl font-semibold text-accent">{t(`${show.plan.match.toFixed(1)}% match`, `${show.plan.match.toFixed(1)}% মিল`)}</p>
              <p className="text-soft">{t(getRole(show.facts.role_id).title_en, getRole(show.facts.role_id).title_bn)}</p>
              {show.plan.steps.length === 0 ? <p className="mt-4">{t("This student already meets every required level.", "সব প্রয়োজনীয় লেভেল পূরণ হয়েছে।")}</p> :
                <ol className="mt-4 grid gap-4">{show.plan.steps.map((x, i) => <li key={x.skill_id} className="border-l-2 border-accent pl-4"><h3 className="text-lg">{i + 1}. {t(getSkill(x.skill_id).name_en, getSkill(x.skill_id).name_bn)}</h3><p className="num text-sm text-soft">{t(`From level ${x.from} to level ${x.to}`, `লেভেল ${x.from} থেকে ${x.to}`)}</p><p className="mt-1">{show.mode === "rule" ? stepReason(show.facts.steps[i], s.lang) : x.reason}</p></li>)}</ol>}
              <div className="mt-5 border-t border-line pt-4"><h3>{t("Second career path", "দ্বিতীয় পথ")}</h3><p className="num mt-1"><strong>{t(getRole(show.plan.second_path).title_en, getRole(show.plan.second_path).title_bn)}</strong>, {t(`${show.facts.second_match.toFixed(1)}% match today.`, `আজ ${show.facts.second_match.toFixed(1)}% মিল।`)}</p>{roleOptions.includes(show.plan.second_path) && <button type="button" className="min-h-11 font-medium text-accent underline underline-offset-4" onClick={() => { setTarget(show.plan.second_path); setOut(null); }}>{t("Plan for this role instead", "এই পদের জন্য পরিকল্পনা করুন")}</button>}</div>
              <p className="mt-3">{t("This plan does not promise a job.", "এই পরিকল্পনা চাকরির নিশ্চয়তা দেয় না।")}</p>
              <Why rules={["R10", "R04"]} entity={sid} mode={show.mode} confidence={evidenceConfidence(show.facts.evidence)} evidence={t(`${show.facts.evidence} unique postings`, `${show.facts.evidence}টি আলাদা বিজ্ঞপ্তি`)}><p className="mb-2 text-sm">{t("Prerequisites come first. After that, the skill that covers the most demand comes next.", "পূর্বশর্ত আগে। এরপর যে দক্ষতা বেশি চাহিদা পূরণ করে সেটি আসে।")}</p></Why>
            </div>}
          </Card>
          {(show || saved) && <Card title={t("Save this plan", "পরিকল্পনা সংরক্ষণ")}>
            {saved && <div className="mb-4"><Notice>{t("A plan is saved in this browser with consent.", "সম্মতি নিয়ে এই ব্রাউজারে একটি পরিকল্পনা রাখা আছে।")}</Notice><Button kind="danger" className="mt-2" onClick={withdraw}>{t("Withdraw consent and delete", "সম্মতি তুলে মুছে ফেলুন")}</Button></div>}
            {show && !saved && <div className="grid gap-2">
              <p lang="bn">আপনার দক্ষতার লেভেল ও শেখার পরিকল্পনা শুধু ক্যারিয়ার পরামর্শের জন্য এই ব্রাউজারে রাখা হবে। যেকোনো সময় সম্মতি তুলে নিতে পারবেন। আপনার আলাদা সম্মতি ছাড়া কোনো নিয়োগকারী এটি দেখবেন না।</p>
              {s.lang === "en" && <p className="text-sm text-soft">In English: your skill levels and plan are kept in this browser for career coaching only. You can withdraw at any time. No employer sees them without separate consent.</p>}
              <label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="size-5" checked={agree} onChange={(e) => setAgree(e.target.checked)} /><span>{t("I agree to store this plan.", "আমি সম্মতি দিচ্ছি।")} {s.lang === "en" && <span lang="bn">(আমি সম্মতি দিচ্ছি।)</span>}</span></label>
              <label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="size-5" checked={minor} onChange={(e) => setMinor(e.target.checked)} />{t("The student is under 18.", "শিক্ষার্থীর বয়স ১৮-এর কম।")}</label>
              {minor && <label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="size-5" checked={guardian} onChange={(e) => setGuardian(e.target.checked)} />{t("A parent or guardian also agrees.", "অভিভাবকও সম্মতি দিয়েছেন।")}</label>}
              <Button className="justify-self-start" disabled={!agree || (minor && !guardian)} onClick={save}>{t("Save with consent", "সম্মতিসহ সংরক্ষণ")}</Button>
            </div>}
          </Card>}
          <TextLink href="/security">{t("How student data is protected", "শিক্ষার্থীর তথ্য যেভাবে সুরক্ষিত")}</TextLink>
        </div>
      </div>
    </>
  );
}
