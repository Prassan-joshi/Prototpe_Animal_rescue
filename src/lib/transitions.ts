import { ReportStatus } from "@/types";

/**
 * Single source of truth for allowed status transitions.
 * Rejects invalid jumps. Closing/resolving requires an outcome note.
 */
export const ALLOWED_TRANSITIONS: Record<ReportStatus, ReportStatus[]> = {
  SUBMITTED: ["UNDER_REVIEW"],
  UNDER_REVIEW: ["VERIFIED", "REFERRED", "CLOSED"],
  VERIFIED: ["ASSIGNED", "REFERRED", "CLOSED"],
  ASSIGNED: ["IN_PROGRESS", "UNDER_REVIEW", "REFERRED", "CLOSED"],
  IN_PROGRESS: ["RESOLVED", "CLOSED", "REFERRED"],
  REFERRED: ["RESOLVED", "CLOSED", "UNDER_REVIEW"],
  RESOLVED: ["UNDER_REVIEW"], // Can reopen only to UNDER_REVIEW with coordinator note
  CLOSED: ["UNDER_REVIEW"],   // Can reopen only to UNDER_REVIEW with coordinator note
};

export function canTransition(current: ReportStatus, target: ReportStatus): boolean {
  const allowed = ALLOWED_TRANSITIONS[current] || [];
  return allowed.includes(target);
}

export const OUTCOME_CATEGORIES = [
  "Rescued & Safe",
  "Treated On Site",
  "Admitted to Partner Shelter / Clinic",
  "Referred to Wildlife Department",
  "Referred to Civic Authority",
  "Animal Not Found",
  "False Alarm",
  "Deceased / Incurable",
] as const;

export type OutcomeCategory = (typeof OUTCOME_CATEGORIES)[number];
