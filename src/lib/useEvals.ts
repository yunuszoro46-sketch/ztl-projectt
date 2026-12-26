"use client";
import { useCallback, useState } from "react";
import { useStore } from "./store";
import { retrieveRules } from "./calc";
import { coachPlan, readPost, recommend } from "./engine";
import { engineAgents, runEvals, seedCoachFacts, seedGapFacts, type Agents, type EvalRun } from "./evals";
import type { CoachPlan, Reading, Recommendation } from "./types";

/** Runs the 12 tests in the current mode, stores the result, and drops to rule engine mode when they fail. */
export function useEvals() {
  const { s, mode, callAgent, set, log, guard } = useStore();
  const [busy, setBusy] = useState(false);
  const run = useCallback(async (): Promise<EvalRun | null> => {
    if (!guard("tests.run", "12 tests")) return null;
    setBusy(true);
    const live: Agents = {
      async read(text) { const e = readPost(text); const r = await callAgent<Reading>({ agent: "reader", text, extra: {} }, "Test", "Quality test: post reading", () => e.reading); return { reading: r.output, suspicious: e.flags.suspicious, mode: r.mode }; },
      async analyse(id, rules) { const f = seedGapFacts(id, rules), rec = recommend(f, rules); if (!rec) return { rec, mode: "rule" }; const r = await callAgent<Recommendation>({ agent: "analyst", facts: f, rules }, id, "Quality test: gap decision", () => rec); return { rec: r.output, mode: r.mode }; },
      async coach(own, rules) { const f = seedCoachFacts(own, rules); const r = await callAgent<CoachPlan>({ agent: "coach", facts: f, rules }, "Test", "Quality test: coaching plan", () => coachPlan(f)); return { plan: r.output, mode: r.mode }; },
    };
    const result = await runEvals(mode === "ai" ? live : engineAgents, s.rules);
    set({ eval_run: result, warned: !result.passed, ...(result.passed ? {} : { ai_on: false }) });
    log({ action: "Ran 12 tests", entity_id: "Quality check", input_summary: "12 fixed cases", output_summary: `${result.score} of ${result.total} passed`, rule_ids: retrieveRules("gap", s.rules).map((r) => r.id), mode, result: result.passed ? "Passed" : "Below pass mark" });
    setBusy(false);
    return result;
  }, [s.rules, mode, callAgent, set, log, guard]);
  return { run, busy };
}
