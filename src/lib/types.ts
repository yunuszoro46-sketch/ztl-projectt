export type Lang = "en" | "bn";
export type Role = "student" | "officer" | "head" | "admin";
export type Mode = "ai" | "rule";
export type Level = 0 | 1 | 2 | 3 | 4;
export type PostLanguage = "bn" | "en" | "banglish";
export type Priority = 1 | 2 | 3 | 4;

export interface Employer { id: string; name: string; sector: string; area: string }
export interface PostingSkill { skill_id: string; level: number; must_have: boolean }
export interface Posting {
  id: string; employer_id: string; posted_on: string; language: PostLanguage; raw_text: string;
  role_id: string; skills: PostingSkill[]; pay: string | null; vacancies: number | null;
  status: "active"; duplicate_of: string | null;
}
export interface JobRole {
  id: string; title_en: string; title_bn: string; isco08: string;
  aliases: string[]; required: { skill_id: string; level: number }[];
}
export interface Skill { id: string; name_en: string; name_bn: string; aliases: string[]; prerequisite_id: string | null }
export interface Programme { id: string; name: string; name_bn: string; short: string; students: number; role_ids: string[] }
export interface Course { id: string; programme_id: string; name: string; semester: number }
export interface CourseSkill { course_id: string; skill_id: string; taught_level: number }
export interface TeacherSkill { programme_id: string; skill_id: string; level: number }
export interface PostingHistory { role_id: string; window: string; postings: number; mentions: Record<string, number> }

export type GapStatus = "Open" | "Approved" | "Rejected";
export type RouteId = "lab" | "short" | "proposal";
export interface Gap {
  id: string; programme_id: string; role_id: string; skill_id: string;
  priority: Priority | null; rule_id: string | null;
  status: GapStatus; first_seen: string; decided_at: string | null; route: RouteId | null;
}
export interface Student { id: string; alias: string; programme_id: string; skills: Record<string, number>; target_role_id: string }
export interface Graduate {
  id: string; alias: string; programme_id: string; cohort: number; responded: boolean;
  status: "employed" | "further_study" | "seeking" | "unknown"; in_field: boolean; days_to_job: number | null;
}
export interface Rule {
  id: string; title: string; title_bn: string; condition: string; condition_bn: string;
  threshold: Record<string, number>; action: string; priority: Priority | null;
  source: string; version: number; decision_types: ("reading" | "gap" | "coaching" | "outcome" | "score")[];
}
export interface Approval { id: string; gap_id: string; role: Role; decision: "Approved" | "Rejected"; reason: string; route: RouteId | null; created_at: string }
export interface DocumentRecord { id: string; gap_id: string; language: Lang; body: Brief; mode: Mode; created_at: string }
export interface AuditEntry {
  id: string; time: string; actor_role: Role; action: string; entity_id: string;
  input_summary: string; output_summary: string; rule_ids: string[]; mode: Mode | "person"; result: string;
}
export interface GapFacts {
  gap_id: string | null; skill_id: string; skill_name: string; skill_name_bn: string;
  mentions: number; total: number; weight: number; required: number; taught: number; coverage: number;
  prior_mentions: number; prior_total: number; teacher_level: number;
}
export interface Recommendation { priority: Priority; action: string; reason: string; rule_id: string; confidence: number; needs_human: boolean }
export interface Reading {
  role_id: string | null; skills: PostingSkill[]; pay: string | null; vacancies: number | null;
  unmapped: string[]; language: PostLanguage;
}
export interface ReadingFlags { suspicious: boolean; asks_money: boolean; role_from: "title" | "skills" | "none"; confidence: number }
export interface CoachStep { skill_id: string; from: number; to: number; reason: string }
export interface CoachPlan { match: number; steps: CoachStep[]; second_path: string; rule_id: string }
export interface CoachFacts {
  role_id: string; match: number; evidence: number;
  steps: { skill_id: string; name: string; from: number; to: number; weight: number; gain: number; unlocks: string[]; after: string | null }[];
  second_path: string; second_match: number;
}
export interface Brief { title: string; summary: string; action: string; rows: [string, string][]; status: string; note: string }
