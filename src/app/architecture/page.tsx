import type { Metadata } from "next";
import { Card, PageHead, T, Table } from "@/components/ui";
import { agents, countries, countryDesign, outputChecks } from "@/lib/content";
export const metadata: Metadata = { title: "Architecture" };
/** step, fixed code, AI agent, person */
const flow: [string, string, string, string][] = [
  ["Post", "Checks length, removes instructions, flags money requests", "", "Officer pastes a post"],
  ["Skill map", "Finds up to 12 candidate skills by alias", "Requirement Reader names role, skills and levels", "Admin maps unknown skills"],
  ["Score engine", "Removes duplicates, computes weight, coverage and score", "", ""],
  ["Gap", "Applies R01 to R05, sets priority, picks 3 rules", "Curriculum Analyst explains the gap", "Officer reads the reason"],
  ["Checks", "Runs 5 checks on every AI answer", "Gets 1 retry with the error", ""],
  ["Approval", "Checks the role and blocks thin evidence", "", "Department head approves and picks a route"],
  ["Brief", "Fills numbers, rule, route and status", "Brief Writer drafts two short parts", "Officer prints and presents"],
  ["Audit log", "Records every call, failure, fallback and decision", "", "Admin reviews and exports"],
];
export default function Page() {
  return (
    <>
      <PageHead data={false} title={<T en="Architecture" bn="আর্কিটেকচার" />}><T en="Fixed code does every score and priority. AI reads mixed-language text and explains results. People decide." bn="সব স্কোর ও অগ্রাধিকার নির্দিষ্ট কোড হিসাব করে। AI মিশ্র ভাষা পড়ে ও ব্যাখ্যা করে। সিদ্ধান্ত মানুষের।" /></PageHead>
      <div className="grid gap-5">
        <Card title="From post to audit log">
          <div aria-hidden className="hidden grid-cols-[8rem_1fr_1fr_1fr] gap-3 pb-2 text-sm font-medium text-soft md:grid"><span /><span>Fixed code</span><span>AI agent, optional</span><span>Person</span></div>
          <ol>{flow.map(([a, b, c, d], i) => <li key={a}>
            <div className="grid gap-2 md:grid-cols-[8rem_1fr_1fr_1fr] md:gap-3">
              <h3 className="self-center text-accent">{a}</h3>
              <p className="rounded-md border border-line bg-page p-3"><span className="block text-sm text-soft md:sr-only">Fixed code</span>{b}</p>
              {c ? <p className="rounded-md border border-dashed border-accent p-3"><span className="block text-sm text-soft md:sr-only">AI agent</span>{c}</p> : <span className="hidden md:block" />}
              {d ? <p className="rounded-md border border-accent bg-tint p-3"><span className="block text-sm text-soft md:sr-only">Person</span>{d}</p> : <span className="hidden md:block" />}
            </div>
            {i < flow.length - 1 && <p aria-hidden className="py-1 text-xl leading-none text-accent md:pl-8">↓</p>}
          </li>)}</ol>
          <p className="mt-4">The Career Coach works beside this flow. Code computes the match and learning order from the same scores, and the agent explains each step.</p>
        </Card>
        <Card title="Agents, tools and limits"><Table caption="Agents" head={["Agent", "Input", "Tools", "Cannot"]}>{agents.map((a) => <tr key={a.name}><td className="min-w-44"><strong>{a.name}</strong><br />{a.job}</td><td className="min-w-44">{a.input}</td><td className="min-w-36">{a.tools}</td><td className="min-w-44">{a.cannot}</td></tr>)}</Table><p className="mt-3">Each agent gets 1 call plus 1 retry, a 12 second timeout, 600 output tokens and a temperature of 0.1 where supported.</p></Card>
        <Card title="Checks after every AI answer"><ol className="list-decimal pl-5">{outputChecks.map((c) => <li key={c}>{c}</li>)}</ol></Card>
        <Card title="Fallback path"><p>If an answer fails a check or times out, the server retries once and includes the error. If that fails too, the rule engine finishes the task from aliases, level phrases, rules and templates. With no AI key, the rule engine does all the work. The screen and the log always say which one was used.</p></Card>
        <Card title="Design for more countries"><p className="mb-3">{countryDesign} Data stays in each country&apos;s region.</p><Table caption="Country packs" head={["Country", "Language", "Currency", "Law", "Skills framework"]}>{countries.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={c} className={i ? "min-w-32" : "font-medium"}>{c}</td>)}</tr>)}</Table></Card>
        <Card title="Technology"><p>Next.js App Router, TypeScript, Tailwind CSS and Zod, with Vitest for rule checks. Pages are static, so they load on weak connections. Only the AI route runs on the server.</p></Card>
      </div>
    </>
  );
}
