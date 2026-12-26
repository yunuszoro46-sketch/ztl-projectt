"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { Button, Notice } from "./ui";
export function DeleteData() {
  const { t, reset } = useStore();
  const [step, setStep] = useState(0);
  return <div>
    {step === 0 && <Button kind="danger" onClick={() => setStep(1)}>{t("Delete my demo data", "আমার ডেমো ডেটা মুছুন")}</Button>}
    {step === 1 && <div className="flex flex-wrap items-center gap-2"><p className="w-full">{t("This removes your saved posts, decisions, briefs, plans and log from this browser. It cannot be undone.", "এতে আপনার পোস্ট, সিদ্ধান্ত, প্রস্তাব, পরিকল্পনা ও লগ মুছে যাবে। ফেরানো যাবে না।")}</p><Button kind="danger" onClick={() => { reset(); setStep(2); }}>{t("Yes, delete it", "হ্যাঁ, মুছুন")}</Button><Button kind="plain" onClick={() => setStep(0)}>{t("Keep it", "রেখে দিন")}</Button></div>}
    {step === 2 && <Notice>{t("Your demo data is deleted. The app is back to its sample data.", "আপনার ডেমো ডেটা মোছা হয়েছে। অ্যাপ নমুনা ডেটায় ফিরেছে।")}</Notice>}
  </div>;
}
