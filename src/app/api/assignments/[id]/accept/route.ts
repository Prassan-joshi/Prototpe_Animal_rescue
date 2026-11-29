import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { isPartner } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { notificationService } from "@/lib/notifications";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!isPartner(session)) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 403 });
    }

    const assignmentId = params.id;
    const partnerId = (session?.user as any)?.partnerId;

    const assignment = await prisma.assignment.findUnique({
      where: { id: assignmentId },
      include: { report: true, partner: true },
    });

    if (!assignment || assignment.partnerId !== partnerId) {
      return NextResponse.json({ success: false, error: "Assignment not found or unauthorized" }, { status: 404 });
    }

    // Update assignment to ACCEPTED
    await prisma.assignment.update({
      where: { id: assignmentId },
      data: { acceptanceState: "ACCEPTED" },
    });

    // Update report to IN_PROGRESS
    const updatedReport = await prisma.rescueReport.update({
      where: { caseId: assignment.caseId },
      data: { status: "IN_PROGRESS" },
    });

    const userId = (session?.user as any)?.id;

    // Record StatusHistory
    await prisma.statusHistory.create({
      data: {
        caseId: assignment.caseId,
        oldStatus: assignment.report.status,
        newStatus: "IN_PROGRESS",
        updatedByUserId: userId,
        role: "PARTNER",
        note: `Assignment accepted by ${assignment.partner.organisationName}. Team dispatched.`,
      },
    });

    // Audit log
    await logAudit("ASSIGNMENT_ACCEPTED", "ASSIGNMENT", assignmentId, userId, {
      caseId: assignment.caseId,
      partnerId,
    });

    // Notification
    await notificationService.send({
      caseId: assignment.caseId,
      channel: "IN_APP",
      event: "STATUS_CHANGED",
      payload: { caseId: assignment.caseId, newStatus: "IN_PROGRESS", partnerId },
    });

    return NextResponse.json({ success: true, report: updatedReport });
  } catch (err: any) {
    console.error("Accept assignment error:", err);
    return NextResponse.json({ success: false, error: "Failed to accept assignment" }, { status: 500 });
  }
}
