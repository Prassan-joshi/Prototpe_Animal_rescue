import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { isCoordinator } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { canTransition } from "@/lib/transitions";
import { StatusUpdateSchema } from "@/lib/validation";
import { logAudit } from "@/lib/audit";
import { notificationService } from "@/lib/notifications";
import { ReportStatus } from "@/types";

export async function PATCH(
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

    const validation = StatusUpdateSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: "Validation failed", details: validation.error.flatten() },
        { status: 400 }
      );
    }

    const { targetStatus, note, officialUrgency } = validation.data;

    const report = await prisma.rescueReport.findUnique({
      where: { caseId },
    });

    if (!report) {
      return NextResponse.json({ success: false, error: "Case not found" }, { status: 404 });
    }

    // Check transition map
    if (!canTransition(report.status as ReportStatus, targetStatus as ReportStatus)) {
      return NextResponse.json(
        {
          success: false,
          error: `Invalid status transition: Cannot transition directly from ${report.status} to ${targetStatus}`,
        },
        { status: 400 }
      );
    }

    // Update Report
    const updated = await prisma.rescueReport.update({
      where: { caseId },
      data: {
        status: targetStatus,
        officialUrgency: officialUrgency || report.officialUrgency,
      },
    });

    // Write StatusHistory
    const userId = (session?.user as any)?.id;
    const userName = session?.user?.name || "Coordinator";
    await prisma.statusHistory.create({
      data: {
        caseId,
        oldStatus: report.status,
        newStatus: targetStatus,
        updatedByUserId: userId || null,
        role: "COORDINATOR",
        note: `${note} (by ${userName})`,
      },
    });

    // Write AuditLog
    await logAudit("STATUS_CHANGED", "REPORT", caseId, userId, {
      from: report.status,
      to: targetStatus,
      note,
    });

    // Notify
    await notificationService.send({
      caseId,
      channel: "IN_APP",
      event: "STATUS_CHANGED",
      payload: { caseId, oldStatus: report.status, newStatus: targetStatus },
    });

    return NextResponse.json({ success: true, report: updated });
  } catch (err: any) {
    console.error("Status update error:", err);
    return NextResponse.json({ success: false, error: "Failed to update status" }, { status: 500 });
  }
}
