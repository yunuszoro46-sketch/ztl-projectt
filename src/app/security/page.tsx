import type { Metadata } from "next";
import { Card, PageHead, T, Table } from "@/components/ui";
import { limits } from "@/lib/content";
import { roleNames, table, type Action } from "@/lib/permissions";
import type { Role } from "@/lib/types";
export const metadata: Metadata = { title: "Security and responsible AI" };
const actions: [Action, string][] = [
  ["coach.use", "Use the coach, own plan"], ["coach.others", "Use the coach with students"], ["post.add", "Add posts"], ["score.view", "View scores, gaps and outcomes"], ["gap.recommend", "Request a recommendation"],
  ["brief.draft", "Draft a brief"], ["gap.decide", "Approve or reject a gap"], ["rule.edit", "Edit rules"], ["skill.map", "Map unmapped skills"], ["ai.switch", "Switch AI mode"], ["tests.run", "Run the 12 tests"], ["log.export", "Export the log"],
];
const roles = Object.keys(roleNames) as Role[];
const compare = [
  ["Sign-in", "None. Roles can be switched for open access.", "Institute sign-in with a second factor for head and admin"], ["Permissions", "One function checks every action in the browser", "The same function on the server, with row-level access per institute"],
  ["Storage", "Each visitor's own browser", "PostgreSQL, encrypted at rest"], ["AI call limit", "20 an hour per visitor, counted in server memory", "20 an hour per account, counted in a shared store"],
  ["Audit log", "Editable by the visitor who owns the browser", "Append-only, kept for 5 years"], ["Testing", "Automated checks in the repository", "Independent security test before launch"],
];
export default function Page() {
  return (
    <>
      <PageHead data={false} title={<T en="Security and responsible AI" bn="নিরাপত্তা ও দায়িত্বশীল AI" />}><T en="Who can do what, how input and AI answers are checked, and what production still needs." bn="কে কী করতে পারেন, ইনপুট ও AI উত্তর কীভাবে যাচাই হয়, আর প্রোডাকশনে কী বাকি।" /></PageHead>
      <div className="grid gap-5">
        <Card title="Roles and permissions"><Table caption="Role permissions" head={["Action", ...roles.map((r) => roleNames[r][0])]}>{actions.map(([a, name]) => <tr key={a}><td className="min-w-48">{name}</td>{roles.map((r) => <td key={r}>{table[r].includes(a) ? <strong>Yes</strong> : <span className="text-soft">No</span>}</td>)}</tr>)}</Table><p className="mt-3">Roles in this demo can be switched so anyone can try them. Production needs sign-in, row-level access enforced on the server, encryption at rest and an independent security test.</p></Card>
        <Card title="Input, secrets and limits"><ul className="grid list-disc gap-2 pl-5">
          <li><strong>Input validation.</strong> Posts are limited to 2,000 characters. Fields accept listed values only. All text is escaped when shown, and exported cells cannot run as formulas.</li>
          <li><strong>Secrets.</strong> AI settings live in server environment variables only. They are never sent to the browser or stored in the repository.</li>
          <li><strong>Limits.</strong> 20 AI calls per visitor per hour. Each AI task has 1 call plus 1 retry, a 12 second timeout and 600 output tokens.</li>
          <li><strong>Injected instructions.</strong> Post text is data. Sentences that try to give instructions are removed before reading, flagged &quot;Suspicious input&quot; and logged.</li>
          <li><strong>Less data sent.</strong> The model gets the post text or gap numbers, the candidate skills, 3 rules and the output format. It never gets student names or other records.</li>
        </ul></Card>
        <Card title="Demo compared with production"><Table caption="Demo compared with production" head={["Area", "This demo", "Production"]}>{compare.map((r) => <tr key={r[0]}><td className="min-w-28 font-medium">{r[0]}</td><td className="min-w-48">{r[1]}</td><td className="min-w-48">{r[2]}</td></tr>)}</Table></Card>
        <Card title="People stay responsible"><p>A person must approve every curriculum action, rule change, high impact matter and final brief. No agent can skip this. The app does not make hiring decisions, rank students for employers or close programmes. The coach never uses gender, religion, home district, age or disability.</p></Card>
        <Card title="Consent and location"><p>The app asks in Bangla before storing student data, states the purpose and allows withdrawal. For students under 18 it also asks a guardian. Employers never see a student&apos;s data without consent.</p><p className="mt-3">Primary storage is planned in Bangladesh or an approved region under the Personal Data Protection Ordinance 2025 as amended in 2026, with legal review before real data is used.</p></Card>
        <Card title="Known limits"><ul className="list-disc pl-5">{limits.map((x) => <li key={x}>{x}</li>)}</ul></Card>
      </div>
    </>
  );
}
