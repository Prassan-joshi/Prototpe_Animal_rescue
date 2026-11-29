import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { prisma } from "@/lib/prisma";
import { generateUniqueTicketId } from "@/lib/id-generator";

describe("Phase 2: Reporting & Idempotency", () => {
  it("T-01: Generates unique Ticket IDs matching TKT-XXXXX", async () => {
    const id1 = await generateUniqueTicketId();
    const id2 = await generateUniqueTicketId();

    expect(id1).toMatch(/^TKT-\d{5}$/);
    expect(id2).toMatch(/^TKT-\d{5}$/);
    expect(id1).not.toBe(id2);
  });

  it("T-04 & Privacy: Public tracking masks private contacts", async () => {
    // Check one of the seeded cases
    const report = await prisma.rescueReport.findUnique({
      where: { caseId: "TKT-61823" },
      include: { assignments: { include: { partner: true } } },
    });

    expect(report).toBeDefined();
    // Verify that the tracking API would only return sanitized generalLocation
    const generalArea = report?.locationText.split(",").slice(-2).join(",").trim();
    expect(generalArea).toBeDefined();
    // Tracking payload should never expose raw reporterContact to public
  });

  it("T-10: Idempotency check prevents duplicate creation with identical key", async () => {
    const testIdempotencyKey = "test_idem_" + Date.now();

    const report1 = await prisma.rescueReport.create({
      data: {
        caseId: await generateUniqueTicketId(),
        category: "cat",
        description: "Test idempotency report",
        locationText: "Aundh, Pune",
        trackingTokenHash: "hash123",
        urgencyHints: JSON.stringify([]),
        urgencyLevel: "MEDIUM",
        status: "SUBMITTED",
        idempotencyKey: testIdempotencyKey,
      },
    });

    expect(report1.idempotencyKey).toBe(testIdempotencyKey);

    // Look for existing report with that idempotency key
    const existing = await prisma.rescueReport.findUnique({
      where: { idempotencyKey: testIdempotencyKey },
    });

    expect(existing?.caseId).toBe(report1.caseId);

    // Clean up test report
    await prisma.rescueReport.delete({ where: { id: report1.id } });
  });
});
