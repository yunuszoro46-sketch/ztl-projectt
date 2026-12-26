import type { AuditEntry } from "./types";
const cols: (keyof AuditEntry)[] = ["id", "time", "actor_role", "action", "entity_id", "input_summary", "output_summary", "rule_ids", "mode", "result"];
/** Quotes every cell and disarms text that a spreadsheet would run as a formula. */
export const cell = (v: unknown) => { const t = Array.isArray(v) ? v.join(" ") : String(v ?? ""); return `"${(/^[=+\-@\t\r]/.test(t) ? `'${t}` : t).replace(/"/g, '""')}"`; };
export const auditCsv = (list: AuditEntry[]) => "\uFEFF" + [cols.join(","), ...list.map((e) => cols.map((c) => cell(e[c])).join(","))].join("\r\n");
