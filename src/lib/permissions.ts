import type { Role } from "./types";

export type Action =
  | "coach.use" | "coach.save" | "post.add" | "score.view" | "gap.recommend" | "brief.draft" | "coach.others"
  | "gap.decide" | "rule.edit" | "ai.switch" | "tests.run" | "log.export" | "skill.map";

const student: Action[] = ["coach.use", "coach.save"];
const officer: Action[] = [...student, "coach.others", "post.add", "score.view", "gap.recommend", "brief.draft"];
const head: Action[] = [...officer, "gap.decide"];
const admin: Action[] = [...head, "rule.edit", "ai.switch", "tests.run", "log.export", "skill.map"];
export const table: Record<Role, Action[]> = { student, officer, head, admin };

export const NOT_ALLOWED = "Not allowed for this role";
/** The one permission check. Every action in the app calls it. */
export function can(role: Role, action: Action): boolean {
  return table[role]?.includes(action) ?? false;
}
export const roleNames: Record<Role, [string, string]> = {
  student: ["Student", "শিক্ষার্থী"],
  officer: ["Placement officer", "প্লেসমেন্ট অফিসার"],
  head: ["Department head", "বিভাগীয় প্রধান"],
  admin: ["Academic admin", "একাডেমিক অ্যাডমিন"],
};
