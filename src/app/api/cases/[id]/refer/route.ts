import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { isCoordinator } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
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
    const { authority, reason, contactDetails } = await req.json();

    if (!authority || !reason) {
      return NextResponse.json({ success: false, error: "Authority and referral reason are required" }, { status: 400 });
    }

    const report = await prisma.rescueReport.findUnique({ where: { caseId } });
    if (!report) {
      return NextResponse.json({ success: false, error: "Case not found" }, { status: 404 });
    }

    // Update status to REFERRED
    const updated = await prisma.rescueReport.update({
      where: { caseId },
      data: { status: "REFERRED" },
    });

    const userId = (session?.user as any)?.id;

    // Record StatusHistory
    await prisma.statusHistory.create({
      data: {
        caseId,
        oldStatus: report.status,
        newStatus: "REFERRED",
        updatedByUserId: userId,
        role: "COORDINATOR",
        note: `Referred to: ${authority}. Reason: ${reason}. Contact: ${contactDetails || "Standard line"}`,
      },
    });

    // Record Audit
    await logAudit("CASE_REFERRED", "REPORT", caseId, userId, {
      authority,
      reason,
      contactDetails,
    });

    // Notify
    await notificationService.send({
      caseId,
      channel: "IN_APP",
      event: "STATUS_CHANGED",
      payload: { caseId, newStatus: "REFERRED", authority },
    });

    return NextResponse.json({ success: true, report: updated });
  } catch (err: any) {
    console.error("Refer error:", err);
    return NextResponse.json({ success: false, error: "Failed to refer case" }, { status: 500 });
  }
}
