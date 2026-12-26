"use client";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useStore } from "@/lib/store";
import { Badge, Button } from "./ui";
export interface Slide { title: string; body: ReactNode; tag?: string }
export function Slides({ name, slides }: { name: string; slides: Slide[] }) {
  const { t } = useStore();
  const [i, setI] = useState(0);
  const go = useCallback((n: number) => setI(Math.min(slides.length - 1, Math.max(0, n))), [slides.length]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input,select,textarea,[role=region]")) return;
      if (e.key === "ArrowRight") setI((n) => Math.min(slides.length - 1, n + 1));
      if (e.key === "ArrowLeft") setI((n) => Math.max(0, n - 1));
    };
    window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key);
  }, [slides.length]);
  return (
    <section aria-roledescription="carousel" aria-label={name}>
      {slides.map((s, n) => (
        <article key={s.title} hidden={n !== i} className="min-h-[26rem] rounded-lg border border-line bg-white p-5 sm:p-10 print:mb-4 print:block print:min-h-0 print:break-inside-avoid">
          <p className="mb-2 flex flex-wrap items-center gap-2 text-sm text-soft">{n + 1} / {slides.length}{s.tag && <Badge>{s.tag}</Badge>}</p>
          <h2 className="mb-5 text-3xl">{s.title}</h2>
          <div className="grid max-w-4xl gap-4 text-lg">{s.body}</div>
        </article>))}
      <nav aria-label={t("Slide controls", "স্লাইড নিয়ন্ত্রণ")} className="no-print mt-4 flex flex-wrap items-center gap-2">
        <Button kind="plain" disabled={i === 0} onClick={() => go(i - 1)}>{t("Previous", "আগেরটি")}</Button>
        <Button disabled={i === slides.length - 1} onClick={() => go(i + 1)}>{t("Next", "পরেরটি")}</Button>
        <label className="ml-2 flex items-center gap-2"><span className="sr-only">{t("Go to slide", "স্লাইডে যান")}</span><select value={i} onChange={(e) => go(Number(e.target.value))} className="min-h-11 max-w-60 rounded-md border border-line bg-white px-2">{slides.map((s, n) => <option key={s.title} value={n}>{n + 1}. {s.title}</option>)}</select></label>
      </nav>
      <p aria-live="polite" className="sr-only">{t(`Slide ${i + 1} of ${slides.length}`, `স্লাইড ${i + 1}/${slides.length}`)}: {slides[i].title}</p>
    </section>
  );
}
