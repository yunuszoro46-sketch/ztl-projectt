import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GapDetail } from "@/components/screens/GapDetail";
import { gaps } from "@/lib/seed";
type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => gaps.map((g) => ({ id: g.id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> { return { title: `Gap ${(await params).id}` }; }
export default async function Page({ params }: Props) {
  const { id } = await params;
  if (!gaps.some((g) => g.id === id)) notFound();
  return <GapDetail id={id} />;
}
