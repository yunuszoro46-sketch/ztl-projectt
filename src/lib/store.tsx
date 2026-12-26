"use client";
import { createContext, Suspense, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import type { AuditEntry, Mode, Role } from "./types";
import type { CleanEvidence } from "./calc";
import type { AgentRequest } from "./schemas";
import { can, NOT_ALLOWED, type Action } from "./permissions";
import { deleteState, evidenceOf, initialState, loadState, saveState, type DemoState } from "./db";

type LogInput = Partial<Omit<AuditEntry, "id" | "time" | "actor_role">> & { action: string; entity_id: string };
interface Store {
  s: DemoState; ready: boolean; evidence: CleanEvidence; mode: Mode; aiAvailable: boolean;
  t: (en: string, bn: string) => string;
  set: (change: Partial<DemoState> | ((s: DemoState) => Partial<DemoState>)) => void;
  log: (e: LogInput) => void;
  may: (a: Action) => boolean;
  guard: (a: Action, entity: string) => boolean;
  notice: string; say: (m: string) => void;
  reset: () => void;
  ask: (entity: string, note: string) => void;
  callAgent: <T>(req: AgentRequest, entity: string, summary: string, fallback: () => T, forceRule?: boolean) => Promise<{ output: T; mode: Mode; failed: string[] }>;
}
const Ctx = createContext<Store | null>(null);
export const useStore = () => { const c = useContext(Ctx); if (!c) throw new Error("Store is missing"); return c; };

const uid = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
export const newId = uid;

const ROLES: Role[] = ["student", "officer", "head", "admin"];
function RoleFromUrl({ apply }: { apply: (r: Role) => void }) {
  const wanted = useSearchParams().get("role");
  useEffect(() => { if (wanted && ROLES.includes(wanted as Role)) apply(wanted as Role); }, [wanted, apply]);
  return null;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<DemoState>(initialState);
  const [ready, setReady] = useState(false);
  const [aiAvailable, setAi] = useState(false);
  const [notice, setNotice] = useState("");
  const live = useRef(s);
  useEffect(() => { live.current = s; }, [s]);

  useEffect(() => {
    setS((now) => { const saved = loadState(); const q = new URLSearchParams(window.location.search).get("role") as Role; return ROLES.includes(q) ? { ...saved, role: q } : now.role !== "officer" ? { ...saved, role: now.role } : saved; });
    setReady(true);
    fetch("/api/agent").then((r) => r.json()).then((d: { available?: boolean }) => setAi(d.available === true)).catch(() => setAi(false));
  }, []);
  useEffect(() => { if (ready) saveState(s); }, [s, ready]);
  useEffect(() => { document.documentElement.lang = s.lang; }, [s.lang]);
  useEffect(() => { if (!notice) return; const id = setTimeout(() => setNotice(""), 6000); return () => clearTimeout(id); }, [notice]);

  const set = useCallback<Store["set"]>((change) => setS((old) => ({ ...old, ...(typeof change === "function" ? change(old) : change) })), []);
  const log = useCallback((e: LogInput) => setS((old) => ({
    ...old,
    audit: [{ input_summary: "", output_summary: "", rule_ids: [], mode: "person" as const, result: "Done", ...e, id: uid("L"), time: new Date().toISOString(), actor_role: old.role }, ...old.audit].slice(0, 500),
  })), []);
  const applyRole = useCallback((role: Role) => set({ role }), [set]);
  const t = useCallback((en: string, bn: string) => (s.lang === "bn" ? bn : en), [s.lang]);
  const may = useCallback((a: Action) => can(s.role, a), [s.role]);
  const guard = useCallback((a: Action, entity: string) => {
    if (can(live.current.role, a)) return true;
    setNotice(t(NOT_ALLOWED, "এই ভূমিকার জন্য অনুমতি নেই"));
    log({ action: "Blocked action", entity_id: entity, input_summary: a, output_summary: NOT_ALLOWED, result: "Blocked" });
    return false;
  }, [log, t]);
  const mode: Mode = s.ai_on && aiAvailable ? "ai" : "rule";
  const evidence = useMemo(() => evidenceOf({ added: s.added, rules: s.rules }), [s.added, s.rules]);

  const callAgent = useCallback<Store["callAgent"]>(async (req, entity, summary, fallback, forceRule) => {
    const name = { reader: "Requirement Reader", analyst: "Curriculum Analyst", coach: "Career Coach", brief: "Brief Writer" }[req.agent];
    let failed: string[] = [];
    if (mode === "ai" && !forceRule) {
      try {
        const res = await fetch("/api/agent", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(req), signal: AbortSignal.timeout(30000) });
        const data = (await res.json()) as { ok: boolean; output?: unknown; failed?: string[] };
        failed = data.failed ?? [];
        failed.forEach((f) => log({ action: `${name}: check failed`, entity_id: entity, input_summary: summary, output_summary: f, mode: "ai", result: "Failed check" }));
        if (data.ok) {
          log({ action: `${name}: AI call`, entity_id: entity, input_summary: summary, output_summary: "Passed all checks", mode: "ai", result: "Done" });
          return { output: data.output as Awaited<ReturnType<typeof fallback>>, mode: "ai", failed };
        }
      } catch { failed = ["AI service could not be reached"]; }
      log({ action: `${name}: fallback`, entity_id: entity, input_summary: summary, output_summary: failed.at(-1) ?? "", mode: "rule", result: "Rule engine used" });
    } else log({ action: `${name}: rule engine`, entity_id: entity, input_summary: summary, output_summary: "Computed by fixed rules", mode: "rule", result: "Done" });
    return { output: fallback(), mode: "rule", failed };
  }, [mode, log]);

  const ask = useCallback((entity: string, note: string) => {
    set((old) => ({ requests: [{ id: uid("Q"), entity_id: entity, note, created_at: new Date().toISOString(), done: false }, ...old.requests] }));
    log({ action: "Sent to a person", entity_id: entity, input_summary: note, output_summary: "Waiting in the approval queue", result: "Waiting" });
    setNotice(t("Sent to a person. It is waiting in the approval queue.", "একজন মানুষের কাছে পাঠানো হয়েছে। অনুমোদন তালিকায় আছে।"));
  }, [set, log, t]);
  const reset = useCallback(() => {
    deleteState();
    setS((old) => ({ ...initialState(), role: old.role, lang: old.lang }));
    setNotice(t("Demo data is back to the start.", "ডেমো ডেটা শুরুর অবস্থায় ফিরেছে।"));
  }, [t]);

  return (
    <Ctx.Provider value={{ s, ready, evidence, mode, aiAvailable, t, set, log, may, guard, notice, say: setNotice, reset, ask, callAgent }}>
      <Suspense fallback={null}><RoleFromUrl apply={applyRole} /></Suspense>
      {children}
    </Ctx.Provider>
  );
}
