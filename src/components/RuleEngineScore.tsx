"use client";
import { useEffect, useState } from "react";
import { engineAgents, runEvals, type EvalRun } from "@/lib/evals";
import { defaultRules } from "@/lib/seed";
/** Runs the 12 tests now, in this browser, with the default rules. */
export function RuleEngineScore() {
  const [r, setR] = useState<EvalRun | null>(null);
  useEffect(() => { let on = true; runEvals(engineAgents, defaultRules).then((x) => { if (on) setR(x); }); return () => { on = false; }; }, []);
  return <p>{r ? <><strong className="num text-3xl text-accent">{r.score} of {r.total}</strong> product tests pass, run just now in your browser in rule engine mode. Critical tests: {r.criticalOk ? "all correct" : "not all correct"}.</> : "Running the 12 product tests…"}</p>;
}
