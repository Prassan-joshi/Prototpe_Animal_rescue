export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { isPartner } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!isPartner(session)) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 403 });
    }

    const partnerId = (session?.user as any)?.partnerId;
    if (!partnerId) {
      return NextResponse.json({ success: false, error: "Partner organization unassigned" }, { status: 400 });
    }

    const { searchParams } = new URL(req.url);
    const tab = searchParams.get("tab"); // "active" (default) or "completed"

    const partner = await prisma.partner.findUnique({
      where: { id: partnerId },
    });

    const whereAssignment: any = {
      partnerId,
    };

    if (tab === "completed") {
      whereAssignment.report = {
        status: { in: ["RESOLVED", "CLOSED"] },
      };
    } else {
      whereAssignment.report = {
        status: { in: ["ASSIGNED", "IN_PROGRESS", "UNDER_REVIEW"] },
      };
    }

    const assignments = await prisma.assignment.findMany({
      where: whereAssignment,
      include: {
        report: {
          include: {
            statusHistory: {
              orderBy: { timestamp: "desc" },
            },
            outcome: true,
          },
        },
      },
      orderBy: { assignedAt: "desc" },
    });

    // Sanitized cases for partner: reporterContact is masked
    const partnerCases = assignments.map((a) => ({
      assignmentId: a.id,
      acceptanceState: a.acceptanceState,
      notes: a.notes,
      assignedAt: a.assignedAt,
      report: {
        ...a.report,
        reporterContact: "[Masked: Protected Reporter Contact]",
      },
    }));

    return NextResponse.json({
      success: true,
      partner,
      cases: partnerCases,
    });
  } catch (err: any) {
    console.error("Partner cases error:", err);
    return NextResponse.json({ success: false, error: "Failed to load partner cases" }, { status: 500 });
  }
}
