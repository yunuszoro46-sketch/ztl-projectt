"use client";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { alignment, daysBetween, getProgramme, getRole, getSkill, medianDaysToAction, outcomes } from "@/lib/calc";
import { metric } from "@/lib/content";
import { programmes } from "@/lib/seed";
import { Blocked, Card, Notice, PageHead, Select, Table, TextLink, Why } from "../ui";

export function Outcomes() {
  const { s, t, may, evidence } = useStore();
  const [pid, setPid] = useState("cst"), [cohort, setCohort] = useState(2025);
  useEffect(() => { const q = new URLSearchParams(window.location.search); const p = q.get("programme"), c = Number(q.get("cohort")); if (programmes.some((x) => x.id === p)) setPid(p!); if (c === 2024 || c === 2025) setCohort(c); }, []);
  const title = t("Graduate outcomes", "গ্র্যাজুয়েটদের ফলাফল");
  if (!may("score.view")) return <><PageHead title={title} /><Blocked /></>;
  const o = outcomes(pid, cohort, s.rules), p = getProgramme(pid), med = medianDaysToAction(s.gaps);
  const done = s.gaps.filter((g) => g.status === "Approved" && g.decided_at);
  return (
    <>
      <PageHead title={title}>{t("Tracer results beside the alignment score, so you can see whether changes worked.", "ট্রেসার জরিপের ফল ও সামঞ্জস্য স্কোর পাশাপাশি, যাতে পরিবর্তনের প্রভাব দেখা যায়।")}</PageHead>
      <Card>
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label={t("Programme", "প্রোগ্রাম")} value={pid} onChange={(e) => setPid(e.target.value)}>{programmes.map((x) => <option key={x.id} value={x.id}>{t(x.short, x.name_bn)}</option>)}</Select>
          <Select label={t("Cohort", "ব্যাচ")} value={cohort} onChange={(e) => setCohort(Number(e.target.value))}><option>2025</option><option>2024</option></Select>
        </div>
        {o.hidden ? <div className="mt-5"><Notice>{t(`This group has fewer than ${o.min_group} people, so its results are hidden (R11).`, `এই গ্রুপে ${o.min_group} জনের কম, তাই ফল লুকানো (R11)।`)}</Notice></div> : <>
          <dl className="num mt-6 grid gap-6 sm:grid-cols-3" aria-live="polite">
            <div><dt className="text-soft">{t("Placement rate", "নিয়োগ হার")}</dt><dd className="text-4xl font-semibold text-accent">{o.placement === null ? "–" : `${o.placement.toFixed(1)}%`}</dd><dd className="mt-1 text-sm">{o.inField} ÷ ({o.responded} − {o.study}) = {o.inField} ÷ {o.base}</dd></div>
            <div><dt className="text-soft">{t("Response rate", "উত্তরের হার")}</dt><dd className="text-4xl font-semibold text-accent">{o.response.toFixed(1)}%</dd><dd className="mt-1 text-sm">{o.responded} ÷ {o.graduates}</dd></div>
            <div><dt className="text-soft">{t("Alignment score", "সামঞ্জস্য স্কোর")}</dt><dd className="text-4xl font-semibold text-accent">{alignment(evidence, pid, p.role_ids[0]).score.toFixed(1)}%</dd><dd className="mt-1 text-sm">{t(getRole(p.role_ids[0]).title_en, getRole(p.role_ids[0]).title_bn)}</dd></div>
          </dl>
          <p className="mt-5">{t(`Placement counts work in the field within ${o.days} days. The alignment score is today's figure, so read the two together as a signal, not as cause and effect.`, `${o.days} দিনের মধ্যে নিজ ক্ষেত্রে কাজ পেলে গোনা হয়। সামঞ্জস্য স্কোর আজকের, তাই দুটি একসঙ্গে ইঙ্গিত দেয়, কারণ প্রমাণ করে না।`)}</p>
          <Why rules={["R11", "R04"]} entity={`${pid}/${cohort}`} confidence={null} evidence={t(`${o.responded} survey answers from ${o.graduates} graduates`, `${o.graduates} জনের মধ্যে ${o.responded} জনের উত্তর`)} />
        </>}
      </Card>
      <Card className="mt-5" title={t("From first evidence to approved action", "প্রথম প্রমাণ থেকে অনুমোদন")}>
        <p><span className="num text-4xl font-semibold text-accent">{med?.median ?? "–"}</span> {t(`days, median of ${med?.count ?? 0} approved gaps`, `দিন, ${med?.count ?? 0}টি অনুমোদিত ঘাটতির মধ্যমা`)}</p>
        <p className="mt-1 text-soft">{t(`Goal: ${metric.from} days down to ${metric.to} in year 1. The ${metric.from} day starting point is an assumption to validate in the pilot.`, `লক্ষ্য: প্রথম বছরে ${metric.from} থেকে ${metric.to} দিন। ${metric.from} দিন একটি অনুমান, পাইলটে যাচাই হবে।`)}</p>
        <div className="mt-3"><Table caption={t("Approved gaps", "অনুমোদিত ঘাটতি")} head={[t("Gap", "ঘাটতি"), t("Skill", "দক্ষতা"), t("First evidence", "প্রথম প্রমাণ"), t("Approved", "অনুমোদন"), t("Days", "দিন")]}>
          {done.map((g) => <tr key={g.id} className="num"><td><TextLink href={`/app/gaps/${g.id}`}>{g.id}</TextLink></td><td>{t(getSkill(g.skill_id).name_en, getSkill(g.skill_id).name_bn)}</td><td className="whitespace-nowrap">{g.first_seen}</td><td className="whitespace-nowrap">{g.decided_at}</td><td>{daysBetween(g.first_seen, g.decided_at!)}</td></tr>)}
        </Table></div>
      </Card>
    </>
  );
}
