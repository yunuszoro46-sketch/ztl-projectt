import type { Metadata } from "next";
import { DemoStart } from "@/components/DemoStart";
export const metadata: Metadata = { title: "Demo as placement officer" };
export default function Page() { return <DemoStart role="officer" to="/app" />; }
