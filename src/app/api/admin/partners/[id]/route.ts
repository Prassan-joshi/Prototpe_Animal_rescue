import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { isAdmin } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!isAdmin(session)) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 403 });
    }

    const partnerId = params.id;
    const { action } = await req.json(); // "APPROVE", "REJECT", "DEACTIVATE", "UPDATE_AVAILABILITY"

    const partner = await prisma.partner.findUnique({ where: { id: partnerId } });
    if (!partner) {
      return NextResponse.json({ success: false, error: "Partner not found" }, { status: 404 });
    }

    let updatedData: any = {};
    if (action === "APPROVE") {
      updatedData = {
        verificationStatus: "Verified",
        active: true,
        lastVerifiedDate: new Date(),
      };
    } else if (action === "REJECT") {
      updatedData = {
        verificationStatus: "Rejected",
        active: false,
      };
    } else if (action === "DEACTIVATE") {
      updatedData = {
        active: false,
        verificationStatus: "Outdated",
      };
    } else if (action === "REACTIVATE") {
      updatedData = {
        active: true,
        verificationStatus: "Verified",
        lastVerifiedDate: new Date(),
      };
    }

    const updated = await prisma.partner.update({
      where: { id: partnerId },
      data: updatedData,
    });

    const userId = (session?.user as any)?.id;
    await logAudit("PARTNER_STATUS_MODIFIED", "PARTNER", partnerId, userId, {
      action,
      organisationName: partner.organisationName,
    });

    return NextResponse.json({ success: true, partner: updated });
  } catch (err: any) {
    console.error("Partner update error:", err);
    return NextResponse.json({ success: false, error: "Failed to update partner verification" }, { status: 500 });
  }
}
