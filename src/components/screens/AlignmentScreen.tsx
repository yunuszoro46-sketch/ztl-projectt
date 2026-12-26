"use client";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { alignment, decideGap, gapFacts, getProgramme, getRole, getSkill, round1, taughtLevel } from "@/lib/calc";
import { evidenceConfidence } from "@/lib/engine";
import { programmes } from "@/lib/seed";
import { Blocked, Button, Card, Notice, PageHead, Select, Table, TextLink, Why } from "../ui";
import { levelNames } from "./Employers";

export function AlignmentScreen() {
  const { s, t, may, evidence } = useStore();
  const [pid, setPid] = useState("cst"), [rid, setRid] = useState("web-dev");
  const [whatIf, setWhatIf] = useState<Record<string, number>>({});
  useEffect(() => {
    const q = new URLSearchParams(window.location.search), p = programmes.find((x) => x.id === q.get("programme"));
    if (p) { setPid(p.id); setRid(p.role_ids.includes(q.get("target") ?? "") ? q.get("target")! : p.role_ids[0]); }
  }, []);
  const title = t("Skills map and alignment score", "দক্ষতার মানচিত্র ও সামঞ্জস্য স্কোর");
  if (!may("score.view")) return <><PageHead title={title} /><Blocked /></>;
  const now = alignment(evidence, pid, rid), next = alignment(evidence, pid, rid, whatIf);
  const changed = Object.entries(whatIf).some(([k, v]) => v !== taughtLevel(pid, k));
  const n = (x: number) => String(round1(x)), c = (x: number) => String(Math.round(x * 1000) / 1000);
  const min = s.rules.find((r) => r.id === "R05")!.threshold.min_postings;
  return (
    <>
      <PageHead title={title}>{t("See how far a programme covers what employers ask for. Change a taught level to test an idea before you propose it.", "নিয়োগকারীর চাহিদার কতটা পড়ানো হয় দেখুন। প্রস্তাবের আগে লেভেল বদলে পরীক্ষা করুন।")}</PageHead>
      <Card>
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label={t("Programme", "প্রোগ্রাম")} value={pid} onChange={(e) => { setPid(e.target.value); setRid(getProgramme(e.target.value).role_ids[0]); setWhatIf({}); }}>{programmes.map((p) => <option key={p.id} value={p.id}>{t(p.name, p.name_bn)}</option>)}</Select>
          <Select label={t("Job role", "পদ")} value={rid} onChange={(e) => { setRid(e.target.value); setWhatIf({}); }}>{getProgramme(pid).role_ids.map((id) => <option key={id} value={id}>{t(getRole(id).title_en, getRole(id).title_bn)}</option>)}</Select>
        </div>
        <div className="mt-5 flex flex-wrap items-end gap-x-8 gap-y-3" aria-live="polite">
          <div><p className="text-sm text-soft">{t("Alignment score", "সামঞ্জস্য স্কোর")}</p><p className="num text-5xl font-semibold text-accent" data-testid="score">{next.score.toFixed(1)}%</p></div>
          {changed && <p className="num pb-1">{t(`Today ${now.score.toFixed(1)}%. With your change ${next.score.toFixed(1)}%.`, `আজ ${now.score.toFixed(1)}%। পরিবর্তনের পর ${next.score.toFixed(1)}%।`)}</p>}
          {changed && <Button kind="plain" onClick={() => setWhatIf({})}>{t("Undo test", "পরীক্ষা বাতিল")}</Button>}
        </div>
        {now.total < min && <div className="mt-4"><Notice><strong>{t("Not enough evidence.", "প্রমাণ যথেষ্ট নয়।")}</strong> {t(`This role has ${now.total} unique postings and needs ${min}. Add more posts before acting on this score (R05).`, `এই পদের ${now.total}টি আলাদা বিজ্ঞপ্তি আছে, দরকার ${min}টি। আগে আরও বিজ্ঞপ্তি যোগ করুন (R05)।`)}</Notice></div>}
      </Card>
      <Card className="mt-5" title={t("Skill by skill", "দক্ষতা অনুযায়ী")}>
        <Table caption={t("Skill coverage", "দক্ষতার কভারেজ")} head={[t("Skill", "দক্ষতা"), t("Postings", "বিজ্ঞপ্তি"), t("Demand weight", "চাহিদা"), t("Required", "প্রয়োজন"), t("Taught level", "পড়ানো লেভেল"), t("Coverage", "কভারেজ"), t("Weighted", "ভারযুক্ত"), t("Gap", "ঘাটতি")]}>
          {next.rows.map((r) => {
            const g = s.gaps.find((x) => x.programme_id === pid && x.role_id === rid && x.skill_id === r.skill_id);
            const name = t(getSkill(r.skill_id).name_en, getSkill(r.skill_id).name_bn);
            const f = gapFacts(evidence, pid, rid, r.skill_id), d = decideGap({ ...f, taught: r.taught }, s.rules);
            return (
              <tr key={r.skill_id} className="num">
                <td className="min-w-36 font-medium">{name}</td>
                <td className="whitespace-nowrap">{r.mentions} / {r.total}</td>
                <td className="min-w-28">{n(r.weight)}%<span aria-hidden className="mt-1 block h-1.5 rounded bg-line"><span className="block h-full rounded bg-accent" style={{ width: `${r.weight}%` }} /></span></td>
                <td>{r.required}</td>
                <td><select aria-label={t(`Taught level for ${name}`, `${name} পড়ানো লেভেল`)} value={r.taught} onChange={(e) => setWhatIf({ ...whatIf, [r.skill_id]: Number(e.target.value) })} className="min-h-11 rounded-md border border-line bg-white px-2">{levelNames.map((l, i) => <option key={i} value={i}>{i}: {t(...l)}</option>)}</select></td>
                <td>{c(r.coverage)}</td><td>{n(r.weighted)}</td>
                <td className="min-w-32">{d ? <>{t(`Priority ${d.priority}`, `অগ্রাধিকার ${d.priority}`)} ({d.rule_id}){g && <><br /><TextLink href={`/app/gaps/${g.id}`}>{g.id}</TextLink></>}</> : t("No gap", "ঘাটতি নেই")}</td>
              </tr>
            );
          })}
        </Table>
      </Card>
      <Card className="mt-5" title={t("How the score is made", "স্কোর যেভাবে হয়")}>
        <ol className="num grid list-decimal gap-3 pl-5">
          <li>{t("Coverage = taught level ÷ required level, capped at 1.", "কভারেজ = পড়ানো লেভেল ÷ প্রয়োজনীয় লেভেল, সর্বোচ্চ ১।")}<br />{next.rows.map((r) => `${getSkill(r.skill_id).name_en} ${r.taught} ÷ ${r.required} = ${c(r.coverage)}`).join("; ")}</li>
          <li>{t("Multiply each demand weight by its coverage and add them up.", "প্রতিটি চাহিদাকে কভারেজ দিয়ে গুণ করে যোগ করুন।")}<br />{next.rows.map((r) => `(${n(r.weight)} × ${c(r.coverage)})`).join(" + ")} = {n(next.sumWeighted)}</li>
          <li>{t("Add up all demand weights.", "সব চাহিদা যোগ করুন।")}<br />{next.rows.map((r) => n(r.weight)).join(" + ")} = {n(next.sumWeight)}</li>
          <li>{n(next.sumWeighted)} ÷ {n(next.sumWeight)} × 100 = <strong>{next.score.toFixed(1)}%</strong></li>
        </ol>
        <Why rules={["R04", ...(now.total < min ? ["R05"] : [])]} entity={`${pid}/${rid}`} confidence={evidenceConfidence(now.total)} evidence={t(`${now.total} unique postings in the last 90 days`, `শেষ ৯০ দিনে ${now.total}টি আলাদা বিজ্ঞপ্তি`)} />
      </Card>
    </>
  );
}
