import type { Metadata } from "next";
import { Employers } from "@/components/screens/Employers";
export const metadata: Metadata = { title: "Employer requirements" };
export default function Page() { return <Employers />; }
