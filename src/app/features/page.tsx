import type { Metadata } from "next";
import { Badge, Card, LinkButton, PageHead, T } from "@/components/ui";
import { features, painLinks } from "@/lib/content";
export const metadata: Metadata = { title: "Features" };
export default function Page() {
  return (
    <>
      <PageHead title={<T en="Features you can check" bn="যাচাই করা যায় এমন ফিচার" />}><T en="Each claim has a number, a status and a link that opens the right screen with the sample ready and the role set." bn="প্রতিটি দাবির নম্বর, অবস্থা ও লিংক আছে। লিংকে নমুনা ও ভূমিকা আগে থেকেই ঠিক করা।" /></PageHead>
      <ol className="grid gap-4">{features.map((f) => (
        <li key={f.id} id={f.id}><Card title={`${f.id}. ${f.name}`}>
          <dl className="grid gap-x-4 gap-y-2 sm:grid-cols-[4rem_1fr]">
            <dt className="text-soft">Where</dt><dd>{f.where}</dd><dt className="text-soft">Do</dt><dd>{f.act}</dd><dt className="text-soft">See</dt><dd>{f.see}</dd><dt className="text-soft">Status</dt><dd><Badge strong={f.status === "Built"}>{f.status}</Badge></dd>
          </dl>
          {f.status === "Built" && <div className="mt-4"><LinkButton kind="plain" href={f.href}>Open {f.id}</LinkButton></div>}
        </Card></li>))}</ol>
      <Card className="mt-5" title="How this answers the problem"><ul className="grid gap-1">{painLinks.map(([a, b]) => <li key={a}><strong>{a}</strong> {b}</li>)}</ul></Card>
    </>
  );
}
