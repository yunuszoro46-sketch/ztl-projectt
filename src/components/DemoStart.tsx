"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { roleNames } from "@/lib/permissions";
import type { Role } from "@/lib/types";
import { LinkButton, PageHead } from "./ui";

/** Sets the role, then opens the right screen. The button works if the automatic step does not. */
export function DemoStart({ role, to }: { role: Role; to: string }) {
  const { set, t, ready } = useStore();
  const router = useRouter();
  const href = `${to}?role=${role}`;
  useEffect(() => { if (!ready) return; set({ role }); router.replace(href); }, [ready, role, href, router, set]);
  return <><PageHead title={t(`Opening the demo as ${roleNames[role][0]}`, `${roleNames[role][1]} হিসেবে ডেমো খুলছে`)}>{t("Sample data is already loaded. No sign-in is needed.", "নমুনা ডেটা দেওয়া আছে। সাইন-ইন লাগবে না।")}</PageHead><LinkButton href={href}>{t("Open the demo now", "এখনই খুলুন")}</LinkButton></>;
}
