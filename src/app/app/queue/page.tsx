import type { Metadata } from "next";
import { Queue } from "@/components/screens/Queue";
export const metadata: Metadata = { title: "Approval queue" };
export default function Page() { return <Queue />; }
