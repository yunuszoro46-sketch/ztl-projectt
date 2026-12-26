import type { Metadata } from "next";
import { AlignmentScreen } from "@/components/screens/AlignmentScreen";
export const metadata: Metadata = { title: "Alignment score" };
export default function Page() { return <AlignmentScreen />; }
