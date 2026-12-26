import type { Metadata } from "next";
import { Coach } from "@/components/screens/Coach";
export const metadata: Metadata = { title: "Career coach" };
export default function Page() { return <Coach />; }
