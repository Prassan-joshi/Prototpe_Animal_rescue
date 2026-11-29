import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { canAccessCase, isCoordinator } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { OutcomeSchema } from "@/lib/validation";
import { logAudit } from "@/lib/audit";
import { notificationService } from "@/lib/notifications";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    const caseId = params.id.toUpperCase();

    const access = await canAccessCase(session, caseId);
    if (!access.allowed) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 403 });
    }

    const body = await req.json();
    const validation = OutcomeSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: "Validation failed: closure requires an outcome category and authorized note", details: validation.error.flatten() },
        { status: 400 }
      );
    }

    const { category, authorisedNote, referralDetails } = validation.data;

    const report = await prisma.rescueReport.findUnique({ where: { caseId } });
    if (!report) {
      return NextResponse.json({ success: false, error: "Case not found" }, { status: 404 });
    }

    const isResolvedOutcome = category === "Rescued & Safe" || category === "Treated On Site" || category === "Admitted to Partner Shelter / Clinic";
    const targetStatus = isResolvedOutcome ? "RESOLVED" : "CLOSED";

    // 1. Create or Update Outcome record
    const outcome = await prisma.outcome.upsert({
      where: { caseId },
      create: {
        caseId,
        category,
        authorisedNote,
        referralDetails: referralDetails || null,
        closedAt: new Date(),
      },
      update: {
        category,
        authorisedNote,
        referralDetails: referralDetails || null,
        closedAt: new Date(),
      },
    });

    // 2. Update Report Status
    const updated = await prisma.rescueReport.update({
      where: { caseId },
      data: { status: targetStatus },
    });

    // 3. Write StatusHistory
    const userId = (session?.user as any)?.id;
    const role = (session?.user as any)?.role || "STAFF";
    await prisma.statusHistory.create({
      data: {
        caseId,
        oldStatus: report.status,
        newStatus: targetStatus,
        updatedByUserId: userId,
        role,
        note: `Case closed with outcome: "${category}". Note: ${authorisedNote}`,
      },
    });

    // 4. Audit Log
    await logAudit("CASE_CLOSED", "REPORT", caseId, userId, {
      outcomeCategory: category,
      targetStatus,
      authorisedNote,
    });

    // 5. Notification
    await notificationService.send({
      caseId,
      channel: "IN_APP",
      event: "OUTCOME_RECORDED",
      payload: { caseId, category, targetStatus },
    });

    return NextResponse.json({ success: true, outcome, report: updated });
  } catch (err: any) {
    console.error("Close case error:", err);
    return NextResponse.json({ success: false, error: "Failed to record closure outcome" }, { status: 500 });
  }
}
