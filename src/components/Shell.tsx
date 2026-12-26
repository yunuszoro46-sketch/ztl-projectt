"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { useStore } from "@/lib/store";
import { roleNames } from "@/lib/permissions";
import type { Role } from "@/lib/types";
import { Button, Notice } from "./ui";
import { aboutLinks, tourSteps } from "@/lib/content";

const menu: [string, string, string][] = [
  ["/app/employers", "Employers", "নিয়োগকারী"], ["/app/alignment", "Alignment", "সামঞ্জস্য"], ["/app/gaps", "Gaps", "ঘাটতি"],
  ["/app/coach", "Coach", "পরামর্শ"], ["/app/outcomes", "Outcomes", "ফলাফল"], ["/admin", "Admin", "অ্যাডমিন"],
];
const gapPages: [string, string, string][] = [["/app/gaps", "All gaps", "সব ঘাটতি"], ["/app/queue", "Approval queue", "অনুমোদন তালিকা"], ["/app/documents", "Briefs", "সংক্ষিপ্ত প্রস্তাব"]];

function Tour() {
  const { s, set, t, ready } = useStore();
  const path = usePathname();
  if (!ready || s.tour < 0 || !path.startsWith("/app")) return null;
  const step = tourSteps[s.tour];
  if (!step) return null;
  return (
    <aside aria-label={t("Guided tour", "পরিচিতি")} className="no-print mb-6 rounded-lg border border-accent bg-tint p-4">
      <p className="text-sm font-medium">{t(`Tour, step ${s.tour + 1} of 5`, `পরিচিতি, ধাপ ${s.tour + 1}/৫`)}</p>
      <p className="mt-1">{t(step.en, step.bn)}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link href={step.href} className="inline-flex min-h-11 items-center rounded-md border border-line bg-white px-4 font-medium text-accent">{t("Open this screen", "এই পাতা খুলুন")}</Link>
        <Button onClick={() => set({ tour: s.tour >= 4 ? -1 : s.tour + 1 })}>{s.tour >= 4 ? t("Finish", "শেষ") : t("Next", "পরেরটি")}</Button>
        <Button kind="plain" onClick={() => set({ tour: -1 })}>{t("Skip tour", "বাদ দিন")}</Button>
      </div>
    </aside>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const { s, set, t, reset, notice } = useStore();
  const path = usePathname();
  const drop = useRef<HTMLDetailsElement>(null), burger = useRef<HTMLDetailsElement>(null);
  useEffect(() => { [drop, burger].forEach((r) => r.current?.removeAttribute("open")); }, [path]);
  const on = (href: string) => href === "/app/gaps" ? gapPages.some(([h]) => path.startsWith(h)) : path.startsWith(href);
  const item = (href: string, label: string) => (
    <Link key={href} href={href} aria-current={on(href) ? "page" : undefined} className={`flex min-h-11 items-center rounded-md px-3 font-medium ${on(href) ? "bg-tint text-accent" : "hover:bg-page"}`}>{label}</Link>
  );
  const about = aboutLinks.map(([href, en, bn]) => <Link key={href} href={href} className="flex min-h-11 items-center rounded px-3 hover:bg-page">{t(en, bn)}</Link>);
  const inGaps = gapPages.some(([h]) => path.startsWith(h));
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">{t("Skip to content", "মূল অংশে যান")}</a>
      <header className="no-print border-b border-line bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2">
          <Link href="/" className="mr-auto flex min-h-11 items-center text-xl font-semibold text-accent">DokkhoPath</Link>
          <label className="flex items-center gap-2 text-sm">
            <span className="sr-only sm:not-sr-only">{t("Role", "ভূমিকা")}</span>
            <select aria-label={t("Role", "ভূমিকা")} value={s.role} onChange={(e) => set({ role: e.target.value as Role })} className="min-h-11 rounded-md border border-line bg-white px-2 text-base">
              {(Object.keys(roleNames) as Role[]).map((r) => <option key={r} value={r}>{t(...roleNames[r])}</option>)}
            </select>
          </label>
          <Button kind="plain" className="px-3" lang={s.lang === "en" ? "bn" : "en"} onClick={() => set({ lang: s.lang === "en" ? "bn" : "en" })}>{s.lang === "en" ? "বাংলা" : "English"}</Button>
          <Button kind="plain" className="px-3" onClick={reset}>{t("Reset demo", "ডেমো রিসেট")}</Button>
          <details ref={burger} className="grow open:w-full lg:hidden">
            <summary className="flex min-h-11 items-center rounded-md border border-line px-3 font-medium">{t("Menu", "মেনু")}</summary>
            <nav aria-label={t("Main menu", "মূল মেনু")} className="grid grid-cols-2 gap-1 py-2">
              {menu.map(([h, en, bn]) => item(h, t(en, bn)))}
              <p className="col-span-2 mt-2 border-t border-line px-3 pt-3 text-sm text-soft">{t("About", "পরিচিতি")}</p>{about}
            </nav>
          </details>
          <nav aria-label={t("Main menu", "মূল মেনু")} className="-ml-3 hidden w-full items-center gap-1 lg:flex">
            {menu.map(([h, en, bn]) => item(h, t(en, bn)))}
            <details ref={drop} className="relative">
              <summary className="flex min-h-11 items-center rounded-md px-3 font-medium hover:bg-page">{t("About", "পরিচিতি")} ▾</summary>
              <div className="absolute right-0 z-20 grid w-64 rounded-lg border border-line bg-white p-2 shadow-lg">{about}</div>
            </details>
          </nav>
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-6xl px-4 py-6 sm:py-8">
        <Tour />
        {inGaps && <nav aria-label={t("Gap screens", "ঘাটতির পাতা")} className="no-print mb-5 flex flex-wrap gap-1 border-b border-line">
          {gapPages.map(([h, en, bn]) => <Link key={h} href={h} aria-current={path.startsWith(h) ? "page" : undefined} className={`flex min-h-11 items-center border-b-2 px-3 font-medium ${path.startsWith(h) ? "border-accent text-accent" : "border-transparent"}`}>{t(en, bn)}</Link>)}
        </nav>}
        {children}
      </main>
      <div aria-live="polite" className="no-print fixed inset-x-4 bottom-4 z-40 mx-auto max-w-md">{notice && <Notice>{notice}</Notice>}</div>
      <footer className="no-print border-t border-line bg-white"><p className="mx-auto max-w-6xl px-4 py-5 text-sm text-soft">{t("DokkhoPath demo. All employers, students and graduates are synthetic. It does not replace a career counsellor.", "DokkhoPath ডেমো। সব নিয়োগকারী, শিক্ষার্থী ও গ্র্যাজুয়েট কৃত্রিম। এটি ক্যারিয়ার কাউন্সেলরের বিকল্প নয়।")}</p></footer>
    </>
  );
}
