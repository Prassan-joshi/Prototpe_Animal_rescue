import { describe, it, expect } from "vitest";
import { isCoordinator, isPartner, canAccessCase } from "@/lib/permissions";
import { OutcomeSchema, AssignmentSchema } from "@/lib/validation";

describe("Phase 3: Coordinator Permissions & Triage Rules", () => {
  it("T-05: Normal citizen or unauthenticated session is denied coordinator actions", () => {
    const unauthenticated = null;
    const citizenSession = { user: { role: "CITIZEN" } } as any;
    const partnerSession = { user: { role: "PARTNER" } } as any;
    const coordinatorSession = { user: { role: "COORDINATOR" } } as any;
    const adminSession = { user: { role: "ADMIN" } } as any;

    expect(isCoordinator(unauthenticated)).toBe(false);
    expect(isCoordinator(citizenSession)).toBe(false);
    expect(isCoordinator(partnerSession)).toBe(false);
    expect(isCoordinator(coordinatorSession)).toBe(true);
    expect(isCoordinator(adminSession)).toBe(true);
  });

  it("T-06: Assignment validation requires partnerId and allows optional official urgency", () => {
    const invalidAssignment = { partnerId: "" };
    expect(AssignmentSchema.safeParse(invalidAssignment).success).toBe(false);

    const validAssignment = {
      partnerId: "partner-uuid-1234",
      officialUrgency: "HIGH" as const,
      notes: "Dispatch ambulance to location",
    };
    expect(AssignmentSchema.safeParse(validAssignment).success).toBe(true);
  });

  it("T-09: Closing without an outcome category and authorized note is blocked", () => {
    const missingOutcome = {
      category: "",
      authorisedNote: "",
    };
    const res1 = OutcomeSchema.safeParse(missingOutcome);
    expect(res1.success).toBe(false);

    const shortNote = {
      category: "Rescued & Safe",
      authorisedNote: "OK", // < 5 chars
    };
    const res2 = OutcomeSchema.safeParse(shortNote);
    expect(res2.success).toBe(false);

    const validOutcome = {
      category: "Rescued & Safe",
      authorisedNote: "Animal safely retrieved and transferred to shelter.",
    };
    const res3 = OutcomeSchema.safeParse(validOutcome);
    expect(res3.success).toBe(true);
  });
});
