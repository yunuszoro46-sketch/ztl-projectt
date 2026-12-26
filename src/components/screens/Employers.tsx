"use client";
import { useEffect, useRef, useState } from "react";
import { newId, useStore } from "@/lib/store";
import { getRole, getSkill, similarity } from "@/lib/calc";
import { MAX_POST, readPost } from "@/lib/engine";
import { allPostings } from "@/lib/db";
import { employers, postings, TODAY } from "@/lib/seed";
import type { Mode, Reading, ReadingFlags } from "@/lib/types";
import { Badge, Blocked, Button, Card, Notice, PageHead, Select, Table, Why } from "../ui";

export const levelNames: [string, string][] = [["not taught", "পড়ানো হয় না"], ["aware", "ধারণা আছে"], ["works with help", "সাহায্য নিয়ে পারে"], ["works alone", "একা পারে"], ["can lead others", "অন্যদের শেখাতে পারে"]];
const langName = { bn: "Bangla", en: "English", banglish: "Banglish" };

export function Employers() {
  const { s, t, may, guard, callAgent, log, set, evidence, say, ready } = useStore();
  const [sample, setSample] = useState("E-004");
  const [text, setText] = useState(postings[3].raw_text);
  const [employer, setEmployer] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState<{ reading: Reading; flags: ReadingFlags; mode: Mode; text: string; source: string } | null>(null);
  const run = useRef(0);
  const pick = (id: string) => { run.current++; setBusy(false); setSample(id); setOut(null); setError(""); setText(postings.find((p) => p.id === id)?.raw_text ?? ""); };
  useEffect(() => { const q = new URLSearchParams(window.location.search).get("sample"); if (q && postings.some((p) => p.id === q)) pick(q); }, []);
  if (!may("post.add")) return <><PageHead title={t("Employer requirements", "নিয়োগকারীর চাহিদা")} /><Blocked /></>;

  async function analyse() {
    if (!guard("post.add", sample || "New post")) return;
    setOut(null);
    if (!text.trim()) return setError(t("Paste a job post first.", "আগে একটি চাকরির বিজ্ঞপ্তি দিন।"));
    if (text.length > MAX_POST) return setError(t(`This post has ${text.length} characters. The limit is ${MAX_POST}. Shorten it and try again.`, `বিজ্ঞপ্তিতে ${text.length} অক্ষর আছে। সীমা ${MAX_POST}। ছোট করে আবার চেষ্টা করুন।`));
    setError(""); setBusy(true);
    const mine = ++run.current, source = sample || "New post";
    const engine = readPost(text, s.aliases);
    const r = await callAgent<Reading>({ agent: "reader", text, extra: s.aliases }, source, `${text.length} characters, ${langName[engine.reading.language]}`, () => engine.reading);
    if (mine !== run.current) return;
    if (engine.flags.suspicious) log({ action: "Suspicious input", entity_id: source, input_summary: "Post contains instructions", output_summary: "Instructions ignored, post read as data", mode: "rule", result: "Flagged" });
    if (engine.flags.asks_money) log({ action: "Post asks for money", entity_id: source, output_summary: "Excluded from evidence", rule_ids: ["R09"], mode: "rule", result: "Flagged" });
    set((old) => ({ unmapped: [...old.unmapped, ...r.output.unmapped.filter((u) => !old.unmapped.some((x) => x.term.toLowerCase() === u.toLowerCase())).map((term) => ({ term, source, mapped_to: null }))] }));
    setOut({ reading: r.output, flags: engine.flags, mode: r.mode, text, source });
    setBusy(false);
  }
  const twin = out && allPostings(s).find((p) => similarity(p.raw_text, out.text) >= 99.9);
  function save() {
    if (!out?.reading.role_id || !guard("post.add", out.source)) return;
    const id = newId("V");
    set((old) => ({ added: [...old.added, { id, employer_id: employer || "other", posted_on: TODAY, language: out.reading.language, raw_text: out.text, role_id: out.reading.role_id!, skills: out.reading.skills, pay: out.reading.pay, vacancies: out.reading.vacancies, status: "active", duplicate_of: null }] }));
    log({ action: "Post saved to evidence", entity_id: id, input_summary: getRole(out.reading.role_id).title_en, output_summary: `${out.reading.skills.length} skills`, rule_ids: ["R09"], result: "Saved" });
    say(t("Saved. Demand weights now include this post.", "সংরক্ষণ হয়েছে। চাহিদার হিসাবে এটি যুক্ত হলো।"));
  }
  const r = out?.reading;
  return (
    <>
      <PageHead title={t("Employer requirements", "নিয়োগকারীর চাহিদা")}>{t("Paste a job post in Bangla, English or Banglish. You get the role, the skills and the level each one needs.", "বাংলা, ইংরেজি বা বাংলিশে চাকরির বিজ্ঞপ্তি দিন। পদ, দক্ষতা ও প্রয়োজনীয় লেভেল পাবেন।")}</PageHead>
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title={t("Job post", "চাকরির বিজ্ঞপ্তি")}>
          <Select label={t("Sample post", "নমুনা বিজ্ঞপ্তি")} value={sample} onChange={(e) => pick(e.target.value)}>
            <option value="">{t("Write or paste my own", "নিজের বিজ্ঞপ্তি দেব")}</option>
            {postings.map((p) => <option key={p.id} value={p.id}>{p.id} ({langName[p.language]}) {getRole(p.role_id).title_en}</option>)}
          </Select>
          <label htmlFor="post" className="mb-1 mt-4 block text-sm font-medium">{t("Post text", "বিজ্ঞপ্তির লেখা")}</label>
          <textarea id="post" rows={7} value={text} aria-describedby="count" aria-invalid={!!error} onChange={(e) => { run.current++; setBusy(false); setText(e.target.value); setSample(""); setOut(null); }} className="w-full rounded-md border border-line p-3" />
          <p id="count" className={`num text-sm ${text.length > MAX_POST ? "font-medium text-danger" : "text-soft"}`}>{text.length} / {MAX_POST}</p>
          {error && <div className="mt-2"><Notice kind="error">{error}</Notice></div>}
          <Button className="mt-3" onClick={analyse} disabled={busy || !ready}>{busy ? t("Reading the post…", "পড়া হচ্ছে…") : t("Analyse", "বিশ্লেষণ করুন")}</Button>
        </Card>
        <Card title={t("What the employer asks for", "নিয়োগকারী যা চান")}>
          {!r && <p className="text-soft">{busy ? t("Reading the post…", "পড়া হচ্ছে…") : t("Nothing yet. Choose a post and click Analyse.", "এখনও কিছু নেই। বিজ্ঞপ্তি বেছে বিশ্লেষণ করুন।")}</p>}
          {r && out && (
            <div aria-live="polite">
              {out.flags.suspicious && <div className="mb-3"><Notice kind="error"><strong>Suspicious input.</strong> {t("This post contains instructions. They were ignored and logged.", "এতে নির্দেশ লেখা ছিল। সেগুলো মানা হয়নি, লগে রাখা হয়েছে।")}</Notice></div>}
              {out.flags.asks_money && <div className="mb-3"><Notice kind="error"><strong>{t("Asks applicants for money.", "আবেদনকারীর কাছে টাকা চায়।")}</strong> {t("Excluded from evidence by R09.", "R09 অনুযায়ী বাদ।")}</Notice></div>}
              <p className="text-xl font-semibold">{r.role_id ? t(getRole(r.role_id).title_en, getRole(r.role_id).title_bn) : t("Role not clear. A person must choose it.", "পদ স্পষ্ট নয়। একজন মানুষ ঠিক করবেন।")}</p>
              {r.role_id && <p className="text-sm text-soft">ISCO-08 {getRole(r.role_id).isco08}{out.flags.role_from === "skills" ? t(". Chosen from the listed skills because the title is vague.", "। পদের নাম অস্পষ্ট, তাই দক্ষতা দেখে বাছাই।") : ""}</p>}
              {r.skills.length ? (
                <div className="mt-3"><Table caption={t("Skills found", "পাওয়া দক্ষতা")} head={[t("Skill", "দক্ষতা"), t("Level", "লেভেল"), t("Need", "প্রয়োজন")]}>
                  {r.skills.map((k) => <tr key={k.skill_id}><td>{t(getSkill(k.skill_id).name_en, getSkill(k.skill_id).name_bn)}</td><td className="num">{k.level}, {t(...levelNames[k.level])}</td><td><Badge strong={k.must_have}>{k.must_have ? t("Must have", "আবশ্যক") : t("Nice to have", "থাকলে ভালো")}</Badge></td></tr>)}
                </Table></div>
              ) : <p className="mt-3">{t("No skill from the framework was found.", "তালিকার কোনো দক্ষতা পাওয়া যায়নি।")}</p>}
              <dl className="mt-3 grid grid-cols-2 gap-3">
                <div><dt className="text-sm text-soft">{t("Pay", "বেতন")}</dt><dd>{r.pay ?? t("Not stated", "উল্লেখ নেই")}</dd></div>
                <div><dt className="text-sm text-soft">{t("Vacancies", "শূন্য পদ")}</dt><dd>{r.vacancies ?? t("Not stated", "উল্লেখ নেই")}</dd></div>
              </dl>
              {r.unmapped.length > 0 && <div className="mt-3"><Notice>{t("Unmapped skills, sent to a person for mapping:", "অচেনা দক্ষতা, একজন মানুষ মেলাবেন:")} <strong>{r.unmapped.join(", ")}</strong></Notice></div>}
              <Why rules={["R09"]} entity={out.source} mode={out.mode} confidence={out.flags.confidence} evidence={t(`1 post, ${r.skills.length} skills found`, `১টি বিজ্ঞপ্তি, ${r.skills.length}টি দক্ষতা`)} />
              <div className="mt-4">
                {twin ? <p className="text-soft">{t(`This post is already in the evidence as ${twin.id}, so counts do not change.`, `বিজ্ঞপ্তিটি ${twin.id} হিসেবে আগেই আছে, তাই গণনা বদলায় না।`)}</p>
                  : !out.flags.asks_money && r.role_id && r.skills.length > 0 ? (
                    <div className="grid items-end gap-3 sm:grid-cols-2">
                      <Select label={t("Employer", "নিয়োগকারী")} value={employer} onChange={(e) => setEmployer(e.target.value)}><option value="">{t("Other employer", "অন্য নিয়োগকারী")}</option>{employers.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</Select>
                      <Button kind="plain" onClick={save}>{t("Save to evidence", "প্রমাণে যোগ করুন")}</Button>
                    </div>) : null}
              </div>
            </div>
          )}
        </Card>
      </div>
      <Card className="mt-5" title={t("Evidence used for scores", "স্কোরের প্রমাণ")}>
        <p className="num">{t(`${evidence.unique.length} of ${allPostings(s).length} posts count. ${evidence.duplicates.length} are duplicates and ${evidence.excluded.length} asks applicants for money.`, `${allPostings(s).length}টির মধ্যে ${evidence.unique.length}টি গোনা হয়। ${evidence.duplicates.length}টি নকল, ${evidence.excluded.length}টি টাকা চেয়েছে।`)}</p>
        <ul className="mt-2 text-soft">{evidence.duplicates.map((d) => <li key={d.id}>{d.id}: {t(`same post as ${d.of}`, `${d.of}-এর নকল`)}</li>)}{evidence.excluded.map((d) => <li key={d.id}>{d.id}: {t(d.reason, "আবেদনকারীর কাছে টাকা চায়")}</li>)}</ul>
      </Card>
    </>
  );
}
