import type { Metadata, Viewport } from "next";
import { Hind_Siliguri } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { Shell } from "@/components/Shell";

const hind = Hind_Siliguri({ subsets: ["latin", "bengali"], weight: ["400", "500", "600"], variable: "--font-hind", display: "swap" });
export const metadata: Metadata = {
  metadataBase: new URL("https://ztl-projectt.vercel.app"),
  title: { default: "DokkhoPath: teach what employers ask for", template: "%s | DokkhoPath" },
  description: "DokkhoPath helps placement officers at Dhaka polytechnic institutes turn employer requirements into approved curriculum action.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0b5d66" };
export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en" className={hind.variable}><body className="font-sans"><StoreProvider><Shell>{children}</Shell></StoreProvider></body></html>;
}
