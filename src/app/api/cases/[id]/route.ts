import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { canAccessCase, isCoordinator } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    const caseId = params.id.toUpperCase();

    const access = await canAccessCase(session, caseId);
    if (!access.allowed) {
      return NextResponse.json({ success: false, error: access.reason || "Unauthorized" }, { status: 403 });
    }

    const report = await prisma.rescueReport.findUnique({
      where: { caseId },
      include: {
        statusHistory: {
          orderBy: { timestamp: "desc" },
        },
        assignments: {
          include: { partner: true },
          orderBy: { assignedAt: "desc" },
        },
        outcome: true,
        aiSuggestions: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!report) {
      return NextResponse.json({ success: false, error: "Case not found" }, { status: 404 });
    }

    // Mask reporter contact if partner without elevated clearance
    const sanitizedReport = {
      ...report,
      reporterContact: access.maskReporterContact ? "[Protected Reporter Contact]" : report.reporterContact,
    };

    return NextResponse.json({
      success: true,
      report: sanitizedReport,
    });
  } catch (err) {
    console.error("Get case error:", err);
    return NextResponse.json({ success: false, error: "Internal error" }, { status: 500 });
  }
}
