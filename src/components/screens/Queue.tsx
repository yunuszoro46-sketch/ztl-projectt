"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { getRole, getSkill, isHighImpact } from "@/lib/calc";
import { Blocked, Button, Card, Notice, PageHead, Priority, Table, TextLink, when } from "../ui";

export function Queue() {
  const { s, t, may, set, log, guard, ask } = useStore();
  const [idea, setIdea] = useState(""), [answer, setAnswer] = useState("");
  const title = t("Approval queue", "অনুমোদন তালিকা");
  if (!may("score.view")) return <><PageHead title={title} /><Blocked /></>;
  const open = s.gaps.filter((g) => g.status === "Open").sort((a, b) => (a.priority ?? 0) - (b.priority ?? 0) || a.id.localeCompare(b.id));
  const waiting = s.requests.filter((r) => !r.done);
  function check() {
    const text = idea.trim();
    if (!text || !guard("gap.recommend", "Proposal")) return;
    if (isHighImpact(text)) {
      log({ action: "High impact proposal", entity_id: "R08", input_summary: text.slice(0, 120), output_summary: "Priority 1, decided by people", rule_ids: ["R08"], result: "Needs a person" });
      set((o) => ({ requests: [{ id: `Q-${Date.now()}`, entity_id: "R08", note: text.slice(0, 300), created_at: new Date().toISOString(), done: false }, ...o.requests] }));
      setAnswer(t("Priority 1 under R08. Only people can decide this, so no recommendation is given.", "R08 অনুযায়ী অগ্রাধিকার ১। শুধু মানুষ সিদ্ধান্ত নেবেন, তাই কোনো পরামর্শ দেওয়া হলো না।"));
    } else { ask("Proposal", text.slice(0, 300)); setAnswer(t("No rule matches, so it was sent to a person.", "কোনো নিয়ম মেলেনি, তাই মানুষের কাছে পাঠানো হয়েছে।")); }
    setIdea("");
  }
  return (
    <>
      <PageHead title={title}>{t("Nothing changes in teaching until a department head approves it here.", "বিভাগীয় প্রধান অনুমোদন না দিলে পড়ানোয় কিছু বদলায় না।")}</PageHead>
      {!may("gap.decide") && <div className="mb-5"><Notice>{t("You can read this queue. Switch role to Department head to approve or reject.", "আপনি তালিকা দেখতে পারেন। অনুমোদন দিতে ভূমিকা বদলে বিভাগীয় প্রধান করুন।")}</Notice></div>}
      <Card title={t(`${open.length} gaps waiting`, `${open.length}টি ঘাটতি অপেক্ষমাণ`)}>
        {!open.length ? <p>{t("All gaps have a decision.", "সব ঘাটতির সিদ্ধান্ত হয়েছে।")}</p> :
          <Table caption={title} head={[t("Gap", "ঘাটতি"), t("Skill", "দক্ষতা"), t("Role", "পদ"), t("Priority", "অগ্রাধিকার"), t("First seen", "প্রথম দেখা")]}>
            {open.map((g) => <tr key={g.id}><td><TextLink href={`/app/gaps/${g.id}`}>{t(`Open ${g.id}`, `${g.id} খুলুন`)}</TextLink></td><td className="font-medium">{t(getSkill(g.skill_id).name_en, getSkill(g.skill_id).name_bn)}</td><td className="min-w-40">{t(getRole(g.role_id).title_en, getRole(g.role_id).title_bn)}</td><td><Priority n={g.priority} /></td><td className="num whitespace-nowrap">{g.first_seen}</td></tr>)}
          </Table>}
      </Card>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card title={t("Questions sent to a person", "মানুষের কাছে পাঠানো প্রশ্ন")}>
          {!waiting.length ? <p className="text-soft">{t("Nothing is waiting.", "কিছু অপেক্ষমাণ নেই।")}</p> : <ul className="grid gap-3">{waiting.map((r) => <li key={r.id} className="border-b border-line pb-3 last:border-0"><p><strong>{r.entity_id}</strong> {r.note}</p><p className="text-sm text-soft">{when(r.created_at, s.lang)}</p>{may("gap.decide") && <Button kind="plain" className="mt-2" onClick={() => { if (!guard("gap.decide", r.entity_id)) return; set((o) => ({ requests: o.requests.map((x) => (x.id === r.id ? { ...x, done: true } : x)) })); log({ action: "Question answered by a person", entity_id: r.entity_id, input_summary: r.note.slice(0, 120), result: "Closed" }); }}>{t("Mark as handled", "সম্পন্ন করুন")}</Button>}</li>)}</ul>}
        </Card>
        <Card title={t("Check another proposal", "অন্য প্রস্তাব যাচাই")}>
          <label htmlFor="idea" className="mb-1 block">{t("Write one change you want to propose, such as closing a programme.", "একটি প্রস্তাব লিখুন, যেমন একটি প্রোগ্রাম বন্ধ করা।")}</label>
          <textarea id="idea" rows={3} maxLength={300} value={idea} onChange={(e) => setIdea(e.target.value)} className="w-full rounded-md border border-line p-3" />
          <Button className="mt-2" kind="plain" onClick={check} disabled={!idea.trim()}>{t("Check proposal", "প্রস্তাব যাচাই")}</Button>
          {answer && <div className="mt-3"><Notice>{answer}</Notice></div>}
        </Card>
      </div>
    </>
  );
}
