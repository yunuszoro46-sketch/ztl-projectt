import type { Metadata } from "next";
import { Outcomes } from "@/components/screens/Outcomes";
export const metadata: Metadata = { title: "Graduate outcomes" };
export default function Page() { return <Outcomes />; }
