import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { isCoordinator } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { AssignmentSchema } from "@/lib/validation";
import { logAudit } from "@/lib/audit";
import { notificationService } from "@/lib/notifications";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!isCoordinator(session)) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 403 });
    }

    const caseId = params.id.toUpperCase();
    const body = await req.json();

    const validation = AssignmentSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: "Validation failed", details: validation.error.flatten() },
        { status: 400 }
      );
    }

    const { partnerId, notes, officialUrgency } = validation.data;

    const [report, partner] = await Promise.all([
      prisma.rescueReport.findUnique({ where: { caseId } }),
      prisma.partner.findUnique({ where: { id: partnerId } }),
    ]);

    if (!report) {
      return NextResponse.json({ success: false, error: "Case not found" }, { status: 404 });
    }

    if (!partner || !partner.active) {
      return NextResponse.json({ success: false, error: "Partner organization invalid or inactive" }, { status: 400 });
    }

    // 1. Create Assignment
    const assignment = await prisma.assignment.create({
      data: {
        caseId,
        partnerId,
        acceptanceState: "PENDING",
        notes: notes || null,
      },
    });

    // 2. Update Case Status & Urgency
    const updated = await prisma.rescueReport.update({
      where: { caseId },
      data: {
        status: "ASSIGNED",
        officialUrgency: officialUrgency || report.officialUrgency || "HIGH",
      },
    });

    // 3. Write StatusHistory
    const userId = (session?.user as any)?.id;
    await prisma.statusHistory.create({
      data: {
        caseId,
        oldStatus: report.status,
        newStatus: "ASSIGNED",
        updatedByUserId: userId,
        role: "COORDINATOR",
        note: `Assigned to verified partner: ${partner.organisationName}. Notes: ${notes || "None"}`,
      },
    });

    // 4. Audit Log
    await logAudit("CASE_ASSIGNED", "ASSIGNMENT", assignment.id, userId, {
      caseId,
      partnerId,
      partnerName: partner.organisationName,
    });

    // 5. Notify Partner
    await notificationService.send({
      caseId,
      channel: "IN_APP",
      event: "ASSIGNED",
      payload: {
        caseId,
        partnerId,
        partnerName: partner.organisationName,
        category: report.category,
        location: report.locationText,
      },
    });

    return NextResponse.json({ success: true, assignment, report: updated });
  } catch (err: any) {
    console.error("Assign error:", err);
    return NextResponse.json({ success: false, error: "Failed to assign case" }, { status: 500 });
  }
}
