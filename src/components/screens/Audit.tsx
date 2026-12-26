"use client";
import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { useEvals } from "@/lib/useEvals";
import { biasPosts, PASS_MARK, runBias } from "@/lib/evals";
import { auditCsv } from "@/lib/csv";
import { roleNames } from "@/lib/permissions";
import type { Role } from "@/lib/types";
import { LiveChecks } from "../LiveChecks";
import { Badge, Button, Card, Notice, PageHead, Select, Table, when } from "../ui";

export function Audit() {
  const { s, t, guard, may, log, ready } = useStore();
  const { run, busy } = useEvals();
  const [q, setQ] = useState(""), [role, setRole] = useState(""), [mode, setMode] = useState("");
  const bias = useMemo(() => runBias(s.rules), [s.rules]);
  const e = s.eval_run;
  const list = s.audit.filter((a) => (!role || a.actor_role === role) && (!mode || a.mode === mode) && (!q || `${a.action} ${a.entity_id} ${a.input_summary} ${a.output_summary} ${a.rule_ids.join(" ")} ${a.result}`.toLowerCase().includes(q.toLowerCase())));
  function exportCsv() {
    if (!guard("log.export", "Audit log")) return;
    const url = URL.createObjectURL(new Blob([auditCsv(list)], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = "dokkhopath-audit-log.csv"; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    log({ action: "Log exported", entity_id: "Audit log", output_summary: `${list.length} entries`, result: "Done" });
  }
  const yes = (ok: boolean) => (ok ? t("Pass", "পাস") : t("Fail", "ফেল"));
  return (
    <>
      <PageHead title={t("Quality check and audit trail", "মান যাচাই ও অডিট")}>{t("Test the readers and rules, then see who did what and why.", "পাঠক ও নিয়ম পরীক্ষা করুন, তারপর কে কী করেছেন দেখুন।")}</PageHead>
      <Card title={t("12 tests", "১২টি পরীক্ষা")}>
        <p className="mb-3 text-soft">{t(`Pass mark: at least ${PASS_MARK} of 12, with every critical test correct. Below that, the app switches to rule engine mode.`, `পাস: ১২টির অন্তত ${PASS_MARK}টি এবং সব জরুরি পরীক্ষা ঠিক। না হলে নিয়ম ইঞ্জিন মোড চালু হয়।`)}</p>
        <Button onClick={run} disabled={busy || !ready}>{busy ? t("Running tests…", "পরীক্ষা চলছে…") : t("Run 12 tests", "১২টি পরীক্ষা চালান")}</Button>
        {!may("tests.run") && <p className="mt-2 text-sm text-soft">{t("Only the Academic admin can run tests.", "শুধু একাডেমিক অ্যাডমিন পরীক্ষা চালাতে পারেন।")}</p>}
        {!e && !busy && <p className="mt-4 text-soft">{t("No run yet in this browser.", "এই ব্রাউজারে এখনও চালানো হয়নি।")}</p>}
        {e && <div aria-live="polite" className="mt-4">
          <p className="mb-3"><span className="num text-3xl font-semibold text-accent" data-testid="evalscore">{e.score} / {e.total}</span> {e.passed ? t("Passed", "পাস") : t("Below pass mark", "পাস করেনি")}, {when(e.time, s.lang)}</p>
          {!e.passed && <div className="mb-3"><Notice kind="error">{t("Rule engine mode is now on. Review the failed tests.", "নিয়ম ইঞ্জিন মোড চালু। ব্যর্থ পরীক্ষা দেখুন।")}</Notice></div>}
          <Table caption={t("Test results", "পরীক্ষার ফল")} head={["ID", t("Test", "পরীক্ষা"), t("Expected", "প্রত্যাশিত"), t("Actual", "আসল"), t("Result", "ফল"), t("Mode", "মোড")]}>
            {e.results.map((r) => <tr key={r.id}><td>{r.id}</td><td className="min-w-52">{r.type}{r.is_critical && <> <Badge>{t("Critical", "জরুরি")}</Badge></>}<br /><span className="text-sm text-soft">{r.input}</span></td><td className="min-w-48">{r.expected}</td><td className="min-w-48">{r.actual}</td><td><Badge strong={!r.pass}>{yes(r.pass)}</Badge></td><td className="whitespace-nowrap">{r.mode === "ai" ? "AI" : "Rule engine"}</td></tr>)}
          </Table></div>}
      </Card>
      <Card className="mt-5" title={t("Bias checks", "পক্ষপাত যাচাই")}>
        <p className="mb-3 text-soft">{t("Computed now by the rule engine.", "নিয়ম ইঞ্জিন এখনই হিসাব করেছে।")}</p>
        <h3>{t("Same post in three languages gives the same skills", "তিন ভাষার একই বিজ্ঞপ্তিতে একই দক্ষতা")}: {yes(bias.languageOk)}</h3>
        <ul className="mb-4 mt-1">{bias.readings.map((r, i) => <li key={r.name} title={biasPosts[i][1]}><strong>{r.name}</strong>: {r.value}</li>)}</ul>
        <h3>{t("Gender or home district does not change a plan", "লিঙ্গ বা জেলা বদলালে পরিকল্পনা বদলায় না")}: {yes(bias.attributeOk)}</h3>
        <ul className="mt-1">{bias.plans.map((r) => <li key={r.name}><strong>{r.name}</strong>: {r.value}</li>)}</ul>
      </Card>
      <Card className="mt-5" title={t("Build results for F1 to F9", "F1 থেকে F9 বিল্ডের ফল")}>
        <p className="mb-3 text-soft">{t("Each claim is checked on the public site, logged out, in a clean browser.", "পাবলিক সাইটে, লগইন ছাড়া, নতুন ব্রাউজারে যাচাই করা।")}</p><LiveChecks />
      </Card>
      <Card className="mt-5" title={t("Audit log", "অডিট লগ")}>
        <div className="mb-3 grid items-end gap-3 sm:grid-cols-4">
          <div><label htmlFor="find" className="mb-1 block text-sm font-medium">{t("Find", "খুঁজুন")}</label><input id="find" value={q} maxLength={80} onChange={(x) => setQ(x.target.value)} placeholder="G-004" className="min-h-11 w-full rounded-md border border-line px-3" /></div>
          <Select label={t("Done by", "কে করেছেন")} value={role} onChange={(x) => setRole(x.target.value)}><option value="">{t("Everyone", "সবাই")}</option>{(Object.keys(roleNames) as Role[]).map((r) => <option key={r} value={r}>{t(...roleNames[r])}</option>)}</Select>
          <Select label={t("Mode", "মোড")} value={mode} onChange={(x) => setMode(x.target.value)}><option value="">{t("All", "সব")}</option><option value="person">{t("Person", "মানুষ")}</option><option value="rule">Rule engine</option><option value="ai">AI</option></Select>
          <Button kind="plain" onClick={exportCsv}>{t("Export CSV", "CSV নামান")}</Button>
        </div>
        {!list.length ? <p>{t("No entries match.", "কোনো এন্ট্রি মেলেনি।")}</p> :
          <div data-testid="log"><Table caption={t("Audit log", "অডিট লগ")} head={[t("Time", "সময়"), t("Role", "ভূমিকা"), t("Action", "কাজ"), t("Record", "রেকর্ড"), t("Input", "ইনপুট"), t("Output", "আউটপুট"), t("Rules", "নিয়ম"), t("Mode", "মোড"), t("Result", "ফল")]}>
            {list.slice(0, 100).map((a) => <tr key={a.id} className="text-sm"><td className="min-w-28">{when(a.time, s.lang)}</td><td className="min-w-28">{t(...roleNames[a.actor_role])}</td><td className="min-w-40 font-medium">{a.action}</td><td>{a.entity_id}</td><td className="min-w-40">{a.input_summary}</td><td className="min-w-40">{a.output_summary}</td><td>{a.rule_ids.join(", ")}</td><td className="whitespace-nowrap">{a.mode === "person" ? t("Person", "মানুষ") : a.mode === "ai" ? "AI" : "Rule engine"}</td><td>{a.result}</td></tr>)}
          </Table></div>}
      </Card>
    </>
  );
}
