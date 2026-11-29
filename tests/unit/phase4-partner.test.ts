import { describe, it, expect } from "vitest";
import { canAccessCase } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

describe("Phase 4: Partner Access Control & Verification", () => {
  it("T-07: Partner is blocked on unassigned cases", async () => {
    // Partner 1 (Karma Foundation)
    const partnerUser = await prisma.user.findFirst({
      where: { email: "karma@animalrescue.local" },
      include: { partner: true },
    });

    expect(partnerUser).toBeDefined();

    const partnerSession = {
      user: {
        id: partnerUser?.id,
        role: "PARTNER",
        partnerId: partnerUser?.partnerId,
      },
    } as any;

    // Case TKT-82103 is assigned to Hope For Paws, NOT Karma Foundation
    const access = await canAccessCase(partnerSession, "TKT-82103");
    expect(access.allowed).toBe(false);
    expect(access.reason).toContain("assigned to your organization");
  });

  it("Partner can access cases assigned to their organization, with masked reporter contact", async () => {
    const partnerUser = await prisma.user.findFirst({
      where: { email: "karma@animalrescue.local" },
      include: { partner: true },
    });

    const partnerSession = {
      user: {
        id: partnerUser?.id,
        role: "PARTNER",
        partnerId: partnerUser?.partnerId,
      },
    } as any;

    // Case TKT-61823 is assigned to Karma Foundation
    const access = await canAccessCase(partnerSession, "TKT-61823");
    expect(access.allowed).toBe(true);
    expect(access.maskReporterContact).toBe(true);
  });
});
