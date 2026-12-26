"use client";
import { useStore } from "@/lib/store";
import { alignment, getRole, getSkill, medianDaysToAction } from "@/lib/calc";
import { metric } from "@/lib/content";
import { programmes } from "@/lib/seed";
import { Card, LinkButton, PageHead, Priority, TextLink } from "../ui";

export function Home() {
  const { s, t, evidence, may, set } = useStore();
  if (!may("score.view")) return <><PageHead title={t("Your career plan", "আপনার ক্যারিয়ার পরিকল্পনা")}>{t("See how your skills match a job, and what to learn first.", "আপনার দক্ষতা কোন কাজের সঙ্গে মেলে, আগে কী শিখবেন দেখুন।")}</PageHead><LinkButton href="/app/coach">{t("Open the coach", "পরামর্শ খুলুন")}</LinkButton></>;
  const open = s.gaps.filter((g) => g.status === "Open").sort((a, b) => (a.priority ?? 0) - (b.priority ?? 0) || a.first_seen.localeCompare(b.first_seen));
  const med = medianDaysToAction(s.gaps);
  return (
    <>
      <PageHead title={t("What should we teach differently?", "আমরা কী নতুনভাবে পড়াব?")}>{t("Read a new post, or act on the most urgent gaps below.", "নতুন বিজ্ঞপ্তি পড়ুন, অথবা নিচের জরুরি ঘাটতিগুলো দেখুন।")}</PageHead>
      <div className="mb-6 flex flex-wrap gap-3"><LinkButton href="/app/employers?sample=E-004">{t("Read a job post", "বিজ্ঞপ্তি পড়ুন")}</LinkButton><LinkButton kind="plain" href="/app/queue">{t("Approval queue", "অনুমোদন তালিকা")}</LinkButton>{s.tour < 0 && <button type="button" onClick={() => set({ tour: 0 })} className="min-h-11 px-2 font-medium text-accent underline underline-offset-4">{t("Start the tour", "পরিচিতি শুরু")}</button>}</div>
      <div className="grid gap-5 lg:grid-cols-[3fr_2fr]">
        <Card title={t("Most urgent gaps", "সবচেয়ে জরুরি ঘাটতি")}>
          {!open.length && <p>{t("All gaps have a decision.", "সব ঘাটতির সিদ্ধান্ত হয়েছে।")}</p>}
          <ul>{open.slice(0, 5).map((g) => <li key={g.id} className="flex flex-wrap items-center gap-x-3 border-b border-line py-2 last:border-0"><TextLink href={`/app/gaps/${g.id}`}>{g.id}</TextLink><span className="font-medium">{t(getSkill(g.skill_id).name_en, getSkill(g.skill_id).name_bn)}</span><span className="mr-auto text-sm text-soft">{t(getRole(g.role_id).title_en, getRole(g.role_id).title_bn)}</span><Priority n={g.priority} /></li>)}</ul>
        </Card>
        <div className="grid content-start gap-5">
          <Card title={t("Days to an approved action", "অনুমোদিত কাজ পর্যন্ত দিন")}><p className="num text-4xl font-semibold text-accent">{med ? med.median : "–"}</p><p className="mt-1 text-soft">{t(`Median of ${med?.count ?? 0} approved gaps. Target: ${metric.to} days, from ${metric.from}.`, `${med?.count ?? 0}টি অনুমোদিত ঘাটতির মধ্যমা। লক্ষ্য ${metric.from} থেকে ${metric.to} দিন।`)}</p></Card>
          <Card title={t("Alignment by programme", "প্রোগ্রাম অনুযায়ী সামঞ্জস্য")}><ul className="num">{programmes.map((p) => <li key={p.id} className="flex items-center justify-between gap-3 border-b border-line last:border-0"><TextLink href={`/app/alignment?programme=${p.id}`}>{t(p.short, p.name_bn)}</TextLink><span className="text-right text-sm text-soft">{t(getRole(p.role_ids[0]).title_en, getRole(p.role_ids[0]).title_bn)}</span><strong>{alignment(evidence, p.id, p.role_ids[0]).score.toFixed(1)}%</strong></li>)}</ul></Card>
        </div>
      </div>
    </>
  );
}
