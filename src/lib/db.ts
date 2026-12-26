import type { Approval, AuditEntry, CoachPlan, DocumentRecord, Gap, Lang, Posting, Role, Rule } from "./types";
import type { EvalRun } from "./evals";
import { cleanPostings } from "./calc";
import { defaultRules, gaps, postings } from "./seed";

/* The single data access module. Pages never touch storage directly.
   To move to PostgreSQL, keep these function names and replace the bodies with queries. */

export interface UnmappedSkill { term: string; source: string; mapped_to: string | null }
export interface HumanRequest { id: string; entity_id: string; note: string; created_at: string; done: boolean }
export interface SavedPlan { student_id: string; plan: CoachPlan; consent_at: string }
export interface DemoState {
  role: Role; lang: Lang; ai_on: boolean; tour: number; warned: boolean;
  rules: Rule[]; gaps: Gap[]; added: Posting[]; aliases: Record<string, string[]>;
  unmapped: UnmappedSkill[]; approvals: Approval[]; documents: DocumentRecord[]; audit: AuditEntry[];
  plans: SavedPlan[]; requests: HumanRequest[]; reviewed: string[]; eval_run: EvalRun | null;
}
const KEY = "dokkhopath.v1";

const seedAudit: AuditEntry[] = gaps.filter((g) => g.decided_at).map((g, i) => ({
  id: `L-S${i + 1}`, time: `${g.decided_at}T10:30:00.000Z`, actor_role: "head" as const, action: "Gap approved", entity_id: g.id,
  input_summary: `Priority ${g.priority}`, output_summary: g.route === "lab" ? "Route: Extra lab or project" : "Route: Short course outside the syllabus",
  rule_ids: [g.rule_id!, "R06"], mode: "person" as const, result: "Approved",
})).sort((a, b) => b.time.localeCompare(a.time));

export const initialState = (): DemoState => ({
  role: "officer", lang: "en", ai_on: true, tour: 0, warned: false,
  rules: defaultRules.map((r) => ({ ...r, threshold: { ...r.threshold } })), gaps: gaps.map((g) => ({ ...g })), added: [], aliases: {},
  unmapped: [{ term: "Figma", source: "E-011", mapped_to: null }], approvals: [], documents: [], audit: seedAudit,
  plans: [], requests: [], reviewed: [], eval_run: null,
});
export function loadState(): DemoState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return initialState();
    const saved = JSON.parse(raw) as Partial<DemoState>;
    return Array.isArray(saved.rules) && Array.isArray(saved.gaps) ? { ...initialState(), ...saved } : initialState();
  } catch { return initialState(); }
}
export function saveState(s: DemoState): boolean {
  try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch { return false; }
}
export function deleteState() { try { localStorage.removeItem(KEY); } catch { /* storage is blocked, so nothing was stored */ } }

export const allPostings = (s: Pick<DemoState, "added">) => [...postings, ...s.added];
export const evidenceOf = (s: Pick<DemoState, "added" | "rules">) => cleanPostings(allPostings(s), s.rules);
