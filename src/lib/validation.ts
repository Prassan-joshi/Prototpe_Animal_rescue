import { z } from "zod";

export const ReportSubmissionSchema = z.object({
  category: z.enum([
    "dog",
    "cat",
    "cattle",
    "bird",
    "other_domestic",
    "wildlife",
    "unknown",
  ], {
    required_error: "Please select an animal type",
  }),
  description: z
    .string()
    .min(5, "Please provide a brief description of what seems to be wrong (at least 5 characters)"),
  locationText: z
    .string()
    .min(3, "Please specify the location or landmark (at least 3 characters)"),
  landmark: z.string().optional().nullable(),
  lat: z.number().optional().nullable(),
  lng: z.number().optional().nullable(),
  urgencyHints: z.array(z.string()).default([]),
  urgencyLevel: z.enum(["LOW", "MEDIUM", "HIGH"]).default("MEDIUM"),
  reporterContact: z.string().optional().nullable(),
  consentGiven: z.boolean().refine((val) => val === true, {
    message: "You must accept the terms and safety guidance to submit a report",
  }),
  idempotencyKey: z.string().optional(),
});

export type ReportSubmissionInput = z.infer<typeof ReportSubmissionSchema>;

export const StatusUpdateSchema = z.object({
  targetStatus: z.enum([
    "SUBMITTED",
    "UNDER_REVIEW",
    "VERIFIED",
    "ASSIGNED",
    "IN_PROGRESS",
    "REFERRED",
    "RESOLVED",
    "CLOSED",
  ]),
  note: z.string().min(2, "A note is required for status changes"),
  officialUrgency: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).optional(),
  outcomeCategory: z.string().optional(),
  referralDetails: z.string().optional(),
});

export const AssignmentSchema = z.object({
  partnerId: z.string().min(1, "Partner is required"),
  notes: z.string().optional(),
  officialUrgency: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).optional(),
});

export const OutcomeSchema = z.object({
  category: z.string().min(1, "Outcome category is required"),
  authorisedNote: z.string().min(5, "Authorized closure note must be at least 5 characters"),
  referralDetails: z.string().optional(),
});

export const TrackQuerySchema = z.object({
  ticketId: z.string().regex(/^TKT-\d{5,}$/i, "Ticket ID must match format TKT-XXXXX"),
});
