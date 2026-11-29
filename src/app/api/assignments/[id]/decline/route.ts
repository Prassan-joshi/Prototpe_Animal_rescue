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
    const { reason } = await req.json();

    if (!reason || reason.trim().length < 3) {
      return NextResponse.json(
        { success: false, error: "A valid decline reason is required (at least 3 characters)" },
        { status: 400 }
      );
    }

    const assignment = await prisma.assignment.findUnique({
      where: { id: assignmentId },
      include: { report: true, partner: true },
    });

    if (!assignment || assignment.partnerId !== partnerId) {
      return NextResponse.json({ success: false, error: "Assignment not found or unauthorized" }, { status: 404 });
    }

    // 1. Mark assignment as DECLINED
    await prisma.assignment.update({
      where: { id: assignmentId },
      data: {
        acceptanceState: "DECLINED",
        declineReason: reason,
      },
    });

    // 2. Revert report status back to UNDER_REVIEW so coordinator can reassign
    const updatedReport = await prisma.rescueReport.update({
      where: { caseId: assignment.caseId },
      data: { status: "UNDER_REVIEW" },
    });

    const userId = (session?.user as any)?.id;

    // 3. Write StatusHistory
    await prisma.statusHistory.create({
      data: {
        caseId: assignment.caseId,
        oldStatus: assignment.report.status,
        newStatus: "UNDER_REVIEW",
        updatedByUserId: userId,
        role: "PARTNER",
        note: `Assignment declined by ${assignment.partner.organisationName}. Reason: "${reason}". Reverted for coordinator triage.`,
      },
    });

    // 4. Audit Log
    await logAudit("ASSIGNMENT_DECLINED", "ASSIGNMENT", assignmentId, userId, {
      caseId: assignment.caseId,
      partnerId,
      reason,
    });

    // 5. Notify coordinator
    await notificationService.send({
      caseId: assignment.caseId,
      channel: "IN_APP",
      event: "DECLINED",
      payload: {
        caseId: assignment.caseId,
        partnerId,
        partnerName: assignment.partner.organisationName,
        reason,
      },
    });

    return NextResponse.json({ success: true, report: updatedReport });
  } catch (err: any) {
    console.error("Decline assignment error:", err);
    return NextResponse.json({ success: false, error: "Failed to decline assignment" }, { status: 500 });
  }
}
