import type { Metadata } from "next";
import { DemoStart } from "@/components/DemoStart";
export const metadata: Metadata = { title: "Demo as academic admin" };
export default function Page() { return <DemoStart role="admin" to="/admin" />; }
