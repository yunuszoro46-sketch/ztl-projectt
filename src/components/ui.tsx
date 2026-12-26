"use client";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from "react";
import { createPortal } from "react-dom";
import { useStore } from "@/lib/store";
import { getRule, ruleText } from "@/lib/calc";
import { NOT_ALLOWED } from "@/lib/permissions";
import type { Mode } from "@/lib/types";

export function Button({ kind = "main", className = "", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { kind?: "main" | "plain" | "danger" }) {
  const look = { main: "bg-accent text-white border-accent hover:bg-accent-dark", plain: "bg-white text-accent border-line hover:border-accent", danger: "bg-white text-danger border-line hover:border-danger" }[kind];
  return <button type="button" {...p} className={`min-h-11 rounded-md border px-4 py-2 font-medium transition-colors disabled:opacity-60 ${look} ${className}`} />;
}
export function LinkButton({ href, kind = "main", children }: { href: string; kind?: "main" | "plain"; children: ReactNode }) {
  return <Link href={href} className={`inline-flex min-h-11 items-center rounded-md border px-4 py-2 font-medium ${kind === "main" ? "border-accent bg-accent text-white hover:bg-accent-dark" : "border-line bg-white text-accent hover:border-accent"}`}>{children}</Link>;
}
export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} className="inline-flex min-h-11 items-center font-medium text-accent underline underline-offset-4">{children}</Link>;
}
export function Card({ title, children, id, className = "" }: { title?: ReactNode; children: ReactNode; id?: string; className?: string }) {
  return <section id={id} className={`min-w-0 rounded-lg border border-line bg-white p-4 sm:p-5 ${className}`}>{title && <h2 className="mb-3 text-lg">{title}</h2>}{children}</section>;
}
export function Select({ label, className = "", children, ...p }: SelectHTMLAttributes<HTMLSelectElement> & { label: string }) {
  const id = useId();
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">{label}</label>
      <select id={id} {...p} className="min-h-11 w-full min-w-0 rounded-md border border-line bg-white px-3 py-2">{children}</select>
    </div>
  );
}
export function Badge({ children, strong }: { children: ReactNode; strong?: boolean }) {
  return <span className={`inline-block whitespace-nowrap rounded border px-2 py-0.5 text-sm font-medium ${strong ? "border-accent bg-accent text-white" : "border-line bg-page text-ink"}`}>{children}</span>;
}
export function Priority({ n }: { n: number | null }) {
  const { t } = useStore();
  return <Badge strong={n === 1}>{n ? t(`Priority ${n}`, `অগ্রাধিকার ${n}`) : t("Person decides", "মানুষ ঠিক করবেন")}</Badge>;
}
export function Status({ value }: { value: "Open" | "Approved" | "Rejected" }) {
  const { t } = useStore();
  return <Badge strong={value === "Approved"}>{t(value, { Open: "অপেক্ষমাণ", Approved: "অনুমোদিত", Rejected: "প্রত্যাখ্যাত" }[value])}</Badge>;
}
export function ModeBadge({ mode }: { mode?: Mode }) {
  const { mode: now } = useStore();
  return <Badge>{(mode ?? now) === "ai" ? "AI mode" : "Rule engine mode"}</Badge>;
}
export function Notice({ kind = "info", children }: { kind?: "info" | "error"; children: ReactNode }) {
  return <div role={kind === "error" ? "alert" : "status"} className={`rounded-md border p-3 ${kind === "error" ? "border-danger bg-white text-danger" : "border-line bg-tint"}`}>{children}</div>;
}
export function Table({ head, children, caption }: { head: ReactNode[]; children: ReactNode; caption: string }) {
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={caption}>
      <table className="w-full border-collapse text-left">
        <caption className="sr-only">{caption}</caption>
        <thead><tr className="border-b-2 border-line text-sm text-soft">{head.map((h, i) => <th key={i} scope="col" className="px-2 py-2 font-medium first:pl-0">{h}</th>)}</tr></thead>
        <tbody className="[&_td]:px-2 [&_td]:py-2.5 [&_td:first-child]:pl-0 [&_tr]:border-b [&_tr]:border-line [&_tr:last-child]:border-0">{children}</tbody>
      </table>
    </div>
  );
}
/** Page heading for data screens. It always shows the synthetic data label and the current mode. */
export function PageHead({ title, children, data = true }: { title: ReactNode; children?: ReactNode; data?: boolean }) {
  const { t } = useStore();
  return (
    <header className="mb-5">
      {data && <p className="mb-2 flex flex-wrap gap-2"><Badge>{t("Synthetic data", "কৃত্রিম ডেটা")}</Badge><ModeBadge /></p>}
      <h1 className="text-2xl sm:text-3xl">{title}</h1>
      {children && <p className="mt-2 max-w-2xl text-soft">{children}</p>}
    </header>
  );
}
export function Blocked() {
  const { t } = useStore();
  return <Notice kind="error"><strong>{t(NOT_ALLOWED, "এই ভূমিকার জন্য অনুমতি নেই")}.</strong> {t("Switch role in the header to open this screen.", "এই পাতা দেখতে ওপরে ভূমিকা বদলান।")}</Notice>;
}
export function RuleLink({ id }: { id: string }) {
  const { s, t } = useStore();
  const box = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => { if (open) box.current?.showModal(); }, [open]);
  const r = getRule(s.rules, id);
  if (!r) return <>{id}</>;
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="inline-flex min-h-11 items-center text-left font-medium text-accent underline underline-offset-4">{r.id} {t(r.title, r.title_bn)}</button>
      {open && createPortal(<dialog ref={box} onClose={() => setOpen(false)} aria-label={`${r.id} ${r.title}`} className="w-[min(34rem,calc(100vw-2rem))] rounded-lg border border-line bg-white p-5 text-ink backdrop:bg-ink/40">
        <h2 className="text-xl">{r.id} {t(r.title, r.title_bn)}</h2>
        <dl className="my-4 grid gap-3">
          <div><dt className="text-sm text-soft">{t("Condition", "শর্ত")}</dt><dd>{ruleText(r, s.lang)}</dd></div>
          <div><dt className="text-sm text-soft">{t("Action", "করণীয়")}</dt><dd>{r.action}</dd></div>
          <div><dt className="text-sm text-soft">{t("Source", "উৎস")}</dt><dd>{r.source}</dd></div>
          <div><dt className="text-sm text-soft">{t("Version", "সংস্করণ")}</dt><dd>{r.version}</dd></div>
        </dl>
        <Button onClick={() => box.current?.close()}>{t("Close", "বন্ধ করুন")}</Button>
      </dialog>, document.body)}
    </>
  );
}
export function Why({ rules, evidence, confidence, mode, entity, children }: { rules: string[]; evidence: string; confidence: number | null; mode?: Mode; entity: string; children?: ReactNode }) {
  const { t, ask } = useStore();
  return (
    <div className="mt-4 rounded-md border border-line bg-page p-4">
      <h3 className="mb-2 flex flex-wrap items-center gap-2">{t("Why this result", "এই ফলাফল কেন")} {mode && <ModeBadge mode={mode} />}</h3>
      {children}
      <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-3">
        <div><dt className="text-sm text-soft">{t("Rule", "নিয়ম")}</dt><dd className="flex flex-wrap gap-x-3">{rules.map((r) => <RuleLink key={r} id={r} />)}</dd></div>
        <div><dt className="text-sm text-soft">{t("Evidence", "প্রমাণ")}</dt><dd className="py-2">{evidence}</dd></div>
        <div><dt className="text-sm text-soft">{t("Confidence", "আস্থা")}</dt><dd className="num py-2">{confidence === null ? t("Fixed calculation", "নির্দিষ্ট হিসাব") : `${confidence.toFixed(2)}${confidence < 0.7 ? t(" (low, needs a person)", " (কম, মানুষ দেখবেন)") : ""}`}</dd></div>
      </dl>
      <p className="mt-2 text-sm text-soft">{t("Limits: synthetic data, online posts miss informal hiring, and past demand does not guarantee jobs. Rules need expert review.", "সীমাবদ্ধতা: কৃত্রিম ডেটা, অনানুষ্ঠানিক নিয়োগ বাদ পড়ে, আগের চাহিদা চাকরির নিশ্চয়তা নয়। নিয়মের বিশেষজ্ঞ পর্যালোচনা দরকার।")}</p>
      <Button kind="plain" className="no-print mt-3" onClick={() => ask(entity, t("Please review this result", "ফলাফলটি দেখুন"))}>{t("Ask a person instead", "মানুষের কাছে পাঠান")}</Button>
    </div>
  );
}
export const when = (iso: string, lang: "en" | "bn") => iso.length <= 10 ? iso : new Date(iso).toLocaleString(lang === "bn" ? "bn-BD" : "en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" });
/** Picks the language for text that is written in a server page. */
export function T({ en, bn }: { en: string; bn: string }) { const { t } = useStore(); return <>{t(en, bn)}</>; }
