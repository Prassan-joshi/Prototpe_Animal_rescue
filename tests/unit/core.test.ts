import { describe, it, expect } from "vitest";
import { canTransition, ALLOWED_TRANSITIONS } from "@/lib/transitions";
import { ReportSubmissionSchema, StatusUpdateSchema } from "@/lib/validation";
import { OfflineRuleBasedAiProvider } from "@/lib/ai-provider";

describe("T-01 & State Machine: Status Transitions", () => {
  it("allows valid transitions through the lifecycle", () => {
    expect(canTransition("SUBMITTED", "UNDER_REVIEW")).toBe(true);
    expect(canTransition("UNDER_REVIEW", "VERIFIED")).toBe(true);
    expect(canTransition("VERIFIED", "ASSIGNED")).toBe(true);
    expect(canTransition("ASSIGNED", "IN_PROGRESS")).toBe(true);
    expect(canTransition("IN_PROGRESS", "RESOLVED")).toBe(true);
    expect(canTransition("IN_PROGRESS", "CLOSED")).toBe(true);
  });

  it("rejects invalid jumps across the lifecycle", () => {
    // SUBMITTED cannot jump directly to RESOLVED or IN_PROGRESS
    expect(canTransition("SUBMITTED", "RESOLVED")).toBe(false);
    expect(canTransition("SUBMITTED", "IN_PROGRESS")).toBe(false);
    expect(canTransition("SUBMITTED", "ASSIGNED")).toBe(false);

    // VERIFIED cannot jump directly to RESOLVED
    expect(canTransition("VERIFIED", "RESOLVED")).toBe(false);

    // CLOSED can only be reopened to UNDER_REVIEW
    expect(canTransition("CLOSED", "ASSIGNED")).toBe(false);
    expect(canTransition("CLOSED", "IN_PROGRESS")).toBe(false);
    expect(canTransition("CLOSED", "UNDER_REVIEW")).toBe(true);
  });
});

describe("T-02: Zod Validation for Report Submissions", () => {
  it("rejects report missing location or description", () => {
    const invalidInput = {
      category: "dog",
      description: "",
      locationText: "",
      consentGiven: true,
    };
    const result = ReportSubmissionSchema.safeParse(invalidInput);
    expect(result.success).toBe(false);
    if (!result.success) {
      const fieldErrors = result.error.flatten().fieldErrors;
      expect(fieldErrors.description).toBeDefined();
      expect(fieldErrors.locationText).toBeDefined();
    }
  });

  it("rejects report when consent is not given", () => {
    const withoutConsent = {
      category: "dog",
      description: "Injured dog on roadside",
      locationText: "Aundh near circle",
      consentGiven: false,
    };
    const result = ReportSubmissionSchema.safeParse(withoutConsent);
    expect(result.success).toBe(false);
  });

  it("accepts valid submission and defaults urgency to MEDIUM", () => {
    const valid = {
      category: "cat",
      description: "Kitten stuck inside storm drain",
      locationText: "Opposite Westend Mall, Aundh",
      urgencyHints: ["trapped"],
      consentGiven: true,
    };
    const result = ReportSubmissionSchema.safeParse(valid);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.urgencyLevel).toBe("MEDIUM");
      expect(result.data.category).toBe("cat");
    }
  });
});

describe("T-08: AI Advisory Stub & Duplicate Flagging", () => {
  const provider = new OfflineRuleBasedAiProvider();

  it("detects and flags potential duplicates based on location overlap and category", async () => {
    const existing = [
      {
        caseId: "TKT-61823",
        category: "dog",
        description: "Stray indie dog limping with open wound near tea stall",
        locationText: "Opposite Medipoint Hospital, Aundh, Pune",
        createdAt: new Date(),
      },
    ];

    const newReport = {
      category: "dog",
      description: "Brown dog bleeding by tea stall near Medipoint",
      locationText: "Medipoint Hospital vicinity, Aundh, Pune",
    };

    const duplicates = await provider.checkDuplicates(newReport, existing);
    expect(duplicates.length).toBeGreaterThan(0);
    expect(duplicates[0].caseId).toBe("TKT-61823");
    expect(duplicates[0].similarity).toBeGreaterThanOrEqual(0.4);
  });

  it("recommends authority referral for wildlife species", async () => {
    const analysis = await provider.analyzeCase({
      category: "wildlife",
      description: "Trapped owl on a branch",
      locationText: "Pashan lake",
      urgencyHints: ["trapped"],
    });

    expect(analysis.some((a) => a.type === "REFERRAL_RECOMMENDATION")).toBe(true);
    const rec = analysis.find((a) => a.type === "REFERRAL_RECOMMENDATION");
    expect(rec?.payload.recommendedAction).toBe("REFER_TO_AUTHORITY");
  });
});
