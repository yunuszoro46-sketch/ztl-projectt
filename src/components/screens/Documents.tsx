"use client";
import { useEffect, useState } from "react";
import { newId, useStore } from "@/lib/store";
import { gapFacts, getProgramme, getRole, getRule, getSkill, ruleText } from "@/lib/calc";
import { evidenceConfidence, gapAction, gapReason, writeBrief, type BriefInput } from "@/lib/engine";
import type { Lang, Mode } from "@/lib/types";
import { Badge, Blocked, Button, Card, ModeBadge, PageHead, Select, Why } from "../ui";

export function Documents() {
  const { s, t, may, guard, callAgent, evidence, set, log, ready } = useStore();
  const [id, setId] = useState("G-004"), [lang, setLang] = useState<Lang>("en"), [busy, setBusy] = useState(false);
  useEffect(() => { const q = new URLSearchParams(window.location.search).get("gap"); if (q && /^G-0(0[1-9]|1[0-2])$/.test(q)) setId(q); }, []);
  const title = t("Curriculum change brief", "কারিকুলাম পরিবর্তনের প্রস্তাব");
  if (!may("brief.draft")) return <><PageHead title={title} /><Blocked /></>;
  const g = s.gaps.find((x) => x.id === id)!;
  const f = gapFacts(evidence, g.programme_id, g.role_id, g.skill_id, id);
  const p = getProgramme(g.programme_id), r = getRole(g.role_id), rule = g.rule_id ? getRule(s.rules, g.rule_id) : null;
  const input: BriefInput = {
    gap_id: id, facts: f, programme: [p.name, p.name_bn], role_title: [r.title_en, r.title_bn], rule_id: g.rule_id,
    rule_title: rule ? [rule.title, rule.title_bn] : ["", ""], rule_text: rule ? [ruleText(rule), ruleText(rule, "bn")] : ["", ""],
    priority: g.priority, status: g.status, route: g.route, decided_at: g.decided_at, first_seen: g.first_seen,
  };
  const made = s.documents.find((d) => d.gap_id === id && d.language === lang);
  // Status, route and numbers always come from the live record. Only the summary and action are written once.
  const fresh = writeBrief(input, lang);
  const brief = made ? { ...fresh, ...(made.mode === "ai" ? { summary: made.body.summary, action: made.body.action } : {}) } : null;

  async function generate(l: Lang) {
    if (!guard("brief.draft", id)) return;
    setBusy(true); setLang(l);
    const base = writeBrief(input, l);
    const res = await callAgent<{ summary: string; action: string }>(
      { agent: "brief", facts: f, language: l, rule_id: g.rule_id ?? "", action: g.rule_id ? gapAction(f, g.rule_id) : base.action, reason: g.rule_id ? gapReason(f, g.rule_id) : base.summary },
      id, `Brief in ${l === "bn" ? "Bangla" : "English"}`, () => ({ summary: base.summary, action: base.action }), !g.rule_id);
    const mode: Mode = res.mode;
    set((o) => ({ documents: [{ id: newId("D"), gap_id: id, language: l, body: { ...base, ...res.output }, mode, created_at: new Date().toISOString() }, ...o.documents.filter((d) => !(d.gap_id === id && d.language === l))] }));
    log({ action: "Brief drafted", entity_id: id, input_summary: l === "bn" ? "Bangla" : "English", output_summary: g.status === "Approved" ? "Approved brief" : "Draft brief", rule_ids: g.rule_id ? [g.rule_id] : [], mode, result: g.status === "Approved" ? "Final" : "Draft" });
    setBusy(false);
  }
  const switchTo = (l: Lang) => { if (made && !s.documents.some((d) => d.gap_id === id && d.language === l)) void generate(l); else setLang(l); };
  return (
    <>
      <div className="no-print"><PageHead title={title}>{t("One page for the semester meeting, in Bangla or English. It stays a draft until the department head approves the gap.", "সেমিস্টার সভার জন্য এক পাতার প্রস্তাব, বাংলা বা ইংরেজিতে। অনুমোদনের আগে এটি খসড়া।")}</PageHead>
        <Card>
          <div className="grid items-end gap-4 sm:grid-cols-[2fr_auto_auto]">
            <Select label={t("Gap", "ঘাটতি")} value={id} disabled={busy} onChange={(e) => setId(e.target.value)}>{s.gaps.map((x) => <option key={x.id} value={x.id}>{x.id}, {t(getSkill(x.skill_id).name_en, getSkill(x.skill_id).name_bn)}</option>)}</Select>
            <div role="group" aria-label={t("Brief language", "প্রস্তাবের ভাষা")} className="flex">
              {(["en", "bn"] as Lang[]).map((l) => <button key={l} type="button" lang={l} aria-pressed={lang === l} disabled={busy} onClick={() => switchTo(l)} className={`min-h-11 border px-4 font-medium first:rounded-l-md last:rounded-r-md ${lang === l ? "border-accent bg-accent text-white" : "border-line bg-white"}`}>{l === "en" ? "English brief" : "বাংলা প্রস্তাব"}</button>)}
            </div>
            <Button onClick={() => generate(lang)} disabled={busy || !ready}>{busy ? t("Writing…", "লেখা হচ্ছে…") : t("Generate", "তৈরি করুন")}</Button>
          </div>
        </Card>
      </div>
      {!brief ? <p className="mt-6 text-soft">{busy ? t("Writing the brief…", "প্রস্তাব লেখা হচ্ছে…") : t("No brief yet for this gap. Click Generate.", "এই ঘাটতির প্রস্তাব এখনও নেই। তৈরি করুন চাপুন।")}</p> : <>
        <article lang={lang} data-testid="brief" className="print-page mt-5 rounded-lg border border-line bg-white p-5 sm:p-8">
          <p className="mb-3 flex flex-wrap gap-2"><Badge strong={g.status === "Approved"}>{brief.status}</Badge><Badge>{lang === "bn" ? "কৃত্রিম ডেটা" : "Synthetic data"}</Badge><ModeBadge mode={made!.mode} /></p>
          <h2 className="text-2xl">{brief.title}</h2>
          <p className="mt-4 text-lg">{brief.summary}</p>
          <p className="mt-3"><strong>{lang === "bn" ? "প্রস্তাবিত কাজ:" : "Proposed action:"}</strong> {brief.action}{/[।.]$/.test(brief.action) ? "" : lang === "bn" ? "।" : "."}</p>
          <dl className="mt-5 grid border-t border-line sm:grid-cols-[14rem_1fr]">{brief.rows.map(([a, b]) => <div key={a} className="col-span-full grid gap-x-4 border-b border-line py-2.5 sm:grid-cols-subgrid"><dt className="text-soft">{a}</dt><dd>{b}</dd></div>)}</dl>
          <p className="mt-4 text-sm text-soft">{brief.note}</p>
        </article>
        <div className="no-print"><Button className="mt-4" kind="plain" onClick={() => window.print()}>{t("Print or save as PDF", "প্রিন্ট বা PDF")}</Button>
          <Why rules={g.rule_id ? [g.rule_id, "R06"] : ["R06"]} entity={id} mode={made!.mode} confidence={evidenceConfidence(f.total)} evidence={t(`${f.mentions} of ${f.total} unique postings`, `${f.total}টির ${f.mentions}টি বিজ্ঞপ্তি`)} /></div>
      </>}
    </>
  );
}
