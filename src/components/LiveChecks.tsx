"use client";
import { useStore } from "@/lib/store";
import { features } from "@/lib/content";
import checks from "@/lib/liveChecks.json";
import { Table, when } from "./ui";
const results = checks.results as Record<string, { pass: boolean; actual: string; time: string }>;
export function LiveChecks() {
  const { t, s } = useStore();
  return <Table caption={t("Checks on the public site", "পাবলিক সাইটে যাচাই")} head={[t("Claim", "দাবি"), t("Result", "ফল"), t("What the site showed", "সাইটে যা দেখা গেছে"), t("Checked", "যাচাইয়ের সময়")]}>
    {features.map((f) => { const r = results[f.id]; return <tr key={f.id}><td className="min-w-40"><strong>{f.id}</strong> {f.name}</td><td className="font-medium">{r ? (r.pass ? t("Pass", "পাস") : t("Fail", "ফেল")) : t("Not checked", "যাচাই হয়নি")}</td><td className="min-w-52">{r?.actual ?? "–"}</td><td className="min-w-28">{r ? when(r.time, s.lang) : "–"}</td></tr>; })}
  </Table>;
}
