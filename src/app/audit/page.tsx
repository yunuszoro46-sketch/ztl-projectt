import type { Metadata } from "next";
import { Audit } from "@/components/screens/Audit";
export const metadata: Metadata = { title: "Quality check and audit trail" };
export default function Page() { return <Audit />; }
