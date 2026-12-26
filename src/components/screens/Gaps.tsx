"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { gapFacts, getProgramme, getRole, getSkill } from "@/lib/calc";
import { programmes } from "@/lib/seed";
import { Blocked, Card, PageHead, Priority, RuleLink, Select, Status, Table, TextLink } from "../ui";

export function Gaps() {
  const { s, t, may, evidence } = useStore();
  const [pid, setPid] = useState(""), [status, setStatus] = useState("");
  const title = t("Curriculum gaps", "কারিকুলামের ঘাটতি");
  if (!may("score.view")) return <><PageHead title={title} /><Blocked /></>;
  const list = s.gaps.filter((g) => (!pid || g.programme_id === pid) && (!status || g.status === status)).sort((a, b) => (a.priority ?? 9) - (b.priority ?? 9) || a.id.localeCompare(b.id));
  return (
    <>
      <PageHead title={title}>{t("Where teaching falls short of demand, most urgent first. Open a gap to see the evidence and get a recommendation.", "চাহিদার তুলনায় যেখানে পড়ানো কম, জরুরিগুলো আগে। প্রমাণ ও পরামর্শ দেখতে খুলুন।")}</PageHead>
      <Card>
        <div className="mb-4 grid gap-4 sm:grid-cols-2">
          <Select label={t("Programme", "প্রোগ্রাম")} value={pid} onChange={(e) => setPid(e.target.value)}><option value="">{t("All programmes", "সব প্রোগ্রাম")}</option>{programmes.map((p) => <option key={p.id} value={p.id}>{t(p.name, p.name_bn)}</option>)}</Select>
          <Select label={t("Status", "অবস্থা")} value={status} onChange={(e) => setStatus(e.target.value)}><option value="">{t("All", "সব")}</option><option value="Open">{t("Open", "অপেক্ষমাণ")}</option><option value="Approved">{t("Approved", "অনুমোদিত")}</option><option value="Rejected">{t("Rejected", "প্রত্যাখ্যাত")}</option></Select>
        </div>
        {!list.length ? <p>{t("No gaps match these filters.", "এই বাছাইয়ে কোনো ঘাটতি নেই।")}</p> :
          <Table caption={title} head={[t("Gap", "ঘাটতি"), t("Skill", "দক্ষতা"), t("Role", "পদ"), t("Demand", "চাহিদা"), t("Priority", "অগ্রাধিকার"), t("Rule", "নিয়ম"), t("Status", "অবস্থা")]}>
            {list.map((g) => {
              const f = gapFacts(evidence, g.programme_id, g.role_id, g.skill_id);
              return <tr key={g.id}><td><TextLink href={`/app/gaps/${g.id}`}>{g.id}</TextLink></td><td className="min-w-32 font-medium">{t(getSkill(g.skill_id).name_en, getSkill(g.skill_id).name_bn)}<br /><span className="text-sm font-normal text-soft">{getProgramme(g.programme_id).short}</span></td><td className="min-w-40">{t(getRole(g.role_id).title_en, getRole(g.role_id).title_bn)}</td><td className="num">{f.weight}%</td><td><Priority n={g.priority} /></td><td className="min-w-32">{g.rule_id ? <RuleLink id={g.rule_id} /> : "–"}</td><td><Status value={g.status} /></td></tr>;
            })}
          </Table>}
      </Card>
    </>
  );
}
