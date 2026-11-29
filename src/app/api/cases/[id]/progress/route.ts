import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { canAccessCase } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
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

    const { note } = await req.json();
    if (!note || note.trim().length < 3) {
      return NextResponse.json({ success: false, error: "Progress note is required (min 3 chars)" }, { status: 400 });
    }

    const report = await prisma.rescueReport.findUnique({ where: { caseId } });
    if (!report) {
      return NextResponse.json({ success: false, error: "Case not found" }, { status: 404 });
    }

    const userId = (session?.user as any)?.id;
    const role = (session?.user as any)?.role || "PARTNER";

    // Write StatusHistory progress entry
    const history = await prisma.statusHistory.create({
      data: {
        caseId,
        oldStatus: report.status,
        newStatus: report.status,
        updatedByUserId: userId,
        role,
        note: `Progress update: ${note}`,
      },
    });

    // Write Audit
    await logAudit("PROGRESS_UPDATE", "REPORT", caseId, userId, { note });

    return NextResponse.json({ success: true, history });
  } catch (err: any) {
    console.error("Progress update error:", err);
    return NextResponse.json({ success: false, error: "Failed to save progress update" }, { status: 500 });
  }
}
