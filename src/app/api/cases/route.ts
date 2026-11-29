export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { isCoordinator } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!isCoordinator(session)) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const priority = searchParams.get("priority");
    const search = searchParams.get("search");
    const duplicatesOnly = searchParams.get("duplicates") === "true";

    const where: any = {};

    if (status && status !== "ALL") {
      where.status = status;
    }

    if (priority && priority !== "ALL") {
      where.OR = [
        { officialUrgency: priority },
        { urgencyLevel: priority, officialUrgency: null },
      ];
    }

    if (search) {
      where.OR = [
        { caseId: { contains: search } },
        { locationText: { contains: search } },
        { description: { contains: search } },
      ];
    }

    if (duplicatesOnly) {
      where.possibleDuplicateOf = { not: null };
    }

    // Counts for stats cards
    const [newCount, underReviewCount, assignedCount, closedCount] = await Promise.all([
      prisma.rescueReport.count({ where: { status: "SUBMITTED" } }),
      prisma.rescueReport.count({ where: { status: "UNDER_REVIEW" } }),
      prisma.rescueReport.count({ where: { status: "ASSIGNED" } }),
      prisma.rescueReport.count({ where: { status: { in: ["RESOLVED", "CLOSED"] } } }),
    ]);

    const duplicateCount = await prisma.rescueReport.count({
      where: { possibleDuplicateOf: { not: null } },
    });

    const cases = await prisma.rescueReport.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        assignments: {
          include: { partner: true },
        },
      },
      take: 100,
    });

    return NextResponse.json({
      success: true,
      stats: {
        new: newCount,
        underReview: underReviewCount,
        assigned: assignedCount,
        closed: closedCount,
        duplicates: duplicateCount,
      },
      cases,
    });
  } catch (err: any) {
    console.error("Fetch cases error:", err);
    return NextResponse.json({ success: false, error: "Failed to load cases" }, { status: 500 });
  }
}
