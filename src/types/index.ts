export type UserRole = "CITIZEN" | "COORDINATOR" | "PARTNER" | "ADMIN";

export type ReportStatus =
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "VERIFIED"
  | "ASSIGNED"
  | "IN_PROGRESS"
  | "REFERRED"
  | "RESOLVED"
  | "CLOSED";

export type UrgencyLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export type AnimalCategory =
  | "dog"
  | "cat"
  | "cattle"
  | "bird"
  | "other_domestic"
  | "wildlife"
  | "unknown";

export interface UrgencyHintOption {
  id: string;
  label: string;
  description?: string;
}

export const URGENCY_HINTS: UrgencyHintOption[] = [
  { id: "heavy_bleeding", label: "Heavy bleeding" },
  { id: "cannot_move", label: "Cannot move / immobile" },
  { id: "trapped", label: "Trapped or stuck" },
  { id: "traffic_danger", label: "Immediate traffic danger" },
  { id: "suspected_poisoning", label: "Suspected poisoning" },
  { id: "aggressive_animal", label: "Aggressive or distress danger" },
];

export interface RescueReportData {
  id: string;
  caseId: string;
  category: AnimalCategory;
  description: string;
  locationText: string;
  landmark?: string | null;
  lat?: number | null;
  lng?: number | null;
  photoRef?: string | null;
  urgencyHints: string[];
  urgencyLevel: UrgencyLevel;
  officialUrgency?: UrgencyLevel | null;
  status: ReportStatus;
  possibleDuplicateOf?: string | null;
  createdAt: string | Date;
  updatedAt: string | Date;
}
