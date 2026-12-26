import type { Metadata } from "next";
import { DeleteData } from "@/components/DeleteData";
import { Card, PageHead, T, Table } from "@/components/ui";
import { courses, employers, gaps, graduates, postings, programmes, roles, skills, students } from "@/lib/seed";
export const metadata: Metadata = { title: "Data" };
const tables: [string, string][] = [
  ["employers", "id, name, sector, area"], ["postings", "id, employer_id, posted_on, language, raw_text, role_id, skills_json, pay, vacancies, status, duplicate_of"],
  ["roles", "id, title_en, title_bn, isco08, required_skills_json"], ["skills", "id, name_en, name_bn, aliases, prerequisite_id"], ["programmes", "id, name, students"],
  ["courses", "id, programme_id, name, semester"], ["course_skills", "course_id, skill_id, taught_level"], ["gaps", "id, programme_id, role_id, skill_id, weight, coverage, priority, rule_id, status, first_seen, decided_at, route"],
  ["students", "id, alias, programme_id, skills_json, target_role_id"], ["graduates", "id, alias, programme_id, cohort, responded, status, in_field, days_to_job"],
  ["rules", "id, title, condition, threshold, action, priority, source, version"], ["approvals", "id, gap_id, role, decision, reason, created_at"], ["documents", "id, gap_id, language, body"],
  ["audit_log", "id, time, actor_role, action, entity_id, input_summary, output_summary, rule_ids, mode, result"], ["eval_cases", "id, type, input, expected, is_critical"],
  ["teacher_skills (added for R07)", "programme_id, skill_id, level"], ["posting_history (added for R03)", "role_id, window, postings, mentions_json"],
];
const lineage = ["Job post", "Skills and levels", "Alignment score", "Gap with rule", "Decision by a person", "Curriculum brief"];
const n = (l: string) => postings.filter((p) => p.language === l).length;
export default function Page() {
  return (
    <>
      <PageHead title={<T en="Data" bn="ডেটা" />}><T en="What the demo stores, where it comes from and how to delete your changes." bn="ডেমোতে কী থাকে, কোথা থেকে আসে এবং কীভাবে মুছবেন।" /></PageHead>
      <div className="grid gap-5">
        <Card title="Your demo data"><p className="mb-3">Your changes stay in this browser until you reset the demo or delete them here. They are never used to train a model. In AI mode, only the text or numbers needed for one answer are sent to the AI service.</p><DeleteData /></Card>
        <Card title="Lineage"><ol className="flex flex-wrap gap-2">{lineage.map((x, i) => <li key={x} className="flex items-center gap-2"><span className="rounded-md border border-line bg-tint px-3 py-2 font-medium">{x}</span>{i < lineage.length - 1 && <span aria-hidden className="text-accent">→</span>}</li>)}</ol><p className="mt-3 text-soft">Each step keeps the id of the record before it, so a line in a brief can be traced back to the posts behind it.</p></Card>
        <Card title="Sources">
          <p>All records are synthetic and were made for this demo. Employers are invented. Students and graduates have aliases only, with no contact details or photos. Dates are measured against 26 December 2026.</p>
          <ul className="num mt-3 grid gap-x-6 sm:grid-cols-2">
            <li>{programmes.length} programmes, {programmes.reduce((a, p) => a + p.students, 0)} students enrolled</li><li>{courses.length} courses</li><li>{roles.length} job roles, {employers.length} employers</li><li>{skills.length} skills in Bangla and English</li>
            <li>{postings.length} posts: {n("bn")} Bangla, {n("en")} English, {n("banglish")} Banglish</li><li>{gaps.length} gaps</li><li>{students.length} sample student records</li><li>{graduates.length} graduates in 2 cohorts</li>
          </ul>
          <p className="mt-3">Two extra tables were added to the planned model: teacher skills, needed by R07, and a summary of the earlier 90 days, needed by R03.</p>
        </Card>
        <Card title="Data model">
          <p className="mb-3 text-soft">Today this lives in typed files and browser storage. One data access module reads and writes it, so PostgreSQL can replace it later. Weight and coverage are calculated when a gap is opened.</p>
          <Table caption="Tables and fields" head={["Table", "Fields"]}>{tables.map(([a, b]) => <tr key={a}><td className="min-w-32 font-medium">{a}</td><td className="min-w-60 text-soft">{b}</td></tr>)}</Table>
        </Card>
        <Card title="Production retention"><Table caption="Retention periods" head={["Data", "Kept for"]}><tr><td>Job posts</td><td>12 months</td></tr><tr><td>Student plans</td><td>Until 12 months after graduation</td></tr><tr><td>Tracer survey data</td><td>5 years, with names removed after 2</td></tr><tr><td>Audit log</td><td>5 years</td></tr></Table></Card>
      </div>
    </>
  );
}
