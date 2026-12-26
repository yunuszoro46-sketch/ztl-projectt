import type { Metadata } from "next";
import { LiveChecks } from "@/components/LiveChecks";
import { RuleEngineScore } from "@/components/RuleEngineScore";
import { Slides, type Slide } from "@/components/Slides";
import { PageHead, T, TextLink } from "@/components/ui";
import { features, limits, message, metric, outputChecks, pain } from "@/lib/content";
export const metadata: Metadata = { title: "Presentation" };
const List = ({ items }: { items: string[] }) => <ul className="grid list-disc gap-2 pl-6">{items.map((x) => <li key={x}>{x}</li>)}</ul>;
const slides: Slide[] = [
  { title: "Colleges cannot see what employers ask for", tag: pain.label, body: <><p>Before each semester meeting the head asks, &quot;What should we teach differently?&quot; The officer has scattered posts and no comparable evidence.</p><List items={[`${pain.hours} hours a month go into reading posts and Excel, worth ${pain.monthly}.`, `${pain.graduates} graduates lose about ${pain.yearly} a year to ${pain.extraMonths} extra months of job search.`]} /></> },
  { title: "Three people use it", body: <List items={["The placement officer reads demand and prepares evidence, alone, on a shared laptop and an Android phone.", "The department head approves or rejects each change.", "The final-year student sees what to learn before a first job."]} /> },
  { title: "From a post to an approved change", body: <><ol className="grid list-decimal gap-2 pl-6"><li>Paste a post in Bangla, English or Banglish.</li><li>See skills, levels and the alignment score.</li><li>Get a gap recommendation that cites its rule.</li><li>The department head approves and picks a route.</li><li>Print the brief, coach students and track outcomes.</li></ol><p>{metric.text}</p></> },
  { title: "Try every feature", body: <ul className="grid gap-x-6 sm:grid-cols-2">{features.map((f) => <li key={f.id}><TextLink href={f.href}>{`${f.id}. ${f.name}`}</TextLink></li>)}</ul> },
  { title: "AI explains, code decides, people approve", body: <><p>Every AI answer passes these checks. After two failures, the rule engine finishes the job.</p><List items={outputChecks} /></> },
  { title: "Test results", body: <><RuleEngineScore /><LiveChecks /></> },
  { title: "What it cannot do yet", body: <List items={limits} /> },
  { title: "Next 90 days", body: <List items={["Weeks 1 to 2: interview 20 placement officers and test the time and cost assumptions.", "Weeks 3 to 6: run 5 free pilots with real posts, after legal review and consent.", "Weeks 7 to 12: sign 20 paying institutes and have experts review all 11 rules.", "Before real student data: add sign-in, PostgreSQL and an independent security test."]} /> },
];
export default function Page() { return <><PageHead data={false} title={<T en="Presentation" bn="উপস্থাপনা" />}><T en={message.en} bn={message.bn} /></PageHead><Slides name="DokkhoPath presentation" slides={slides} /></>; }
