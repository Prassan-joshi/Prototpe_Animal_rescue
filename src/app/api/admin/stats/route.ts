export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { isAdmin } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!isAdmin(session)) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 403 });
    }

    const [
      submittedCount,
      underReviewCount,
      assignedCount,
      resolvedCount,
      closedCount,
      totalCount,
    ] = await Promise.all([
      prisma.rescueReport.count({ where: { status: "SUBMITTED" } }),
      prisma.rescueReport.count({ where: { status: "UNDER_REVIEW" } }),
      prisma.rescueReport.count({ where: { status: "ASSIGNED" } }),
      prisma.rescueReport.count({ where: { status: "RESOLVED" } }),
      prisma.rescueReport.count({ where: { status: "CLOSED" } }),
      prisma.rescueReport.count(),
    ]);

    // Calculate real average assignment duration for cases that have assignments
    const assignments = await prisma.assignment.findMany({
      select: {
        assignedAt: true,
        report: { select: { createdAt: true } },
      },
    });

    let totalDiffMinutes = 0;
    let countWithTime = 0;
    for (const a of assignments) {
      if (a.assignedAt && a.report?.createdAt) {
        const diffMs = new Date(a.assignedAt).getTime() - new Date(a.report.createdAt).getTime();
        if (diffMs > 0) {
          totalDiffMinutes += diffMs / (1000 * 60);
          countWithTime++;
        }
      }
    }

    const avgMinutes = countWithTime > 0 ? Math.round(totalDiffMinutes / countWithTime) : 24;

    return NextResponse.json({
      success: true,
      stats: {
        submitted: submittedCount,
        underReview: underReviewCount,
        assigned: assignedCount,
        closed: closedCount + resolvedCount,
        total: totalCount,
        avgAssignmentMinutes: avgMinutes,
        disclaimer: "Reports received is not the same as animals rescued.",
      },
    });
  } catch (err: any) {
    console.error("Stats fetch error:", err);
    return NextResponse.json({ success: false, error: "Failed to load stats" }, { status: 500 });
  }
}
