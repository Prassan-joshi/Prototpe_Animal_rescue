import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { isPartner } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!isPartner(session)) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 403 });
    }

    const partnerId = (session?.user as any)?.partnerId;
    const { status, capacity } = await req.json();

    if (!["AVAILABLE", "BUSY", "OFFLINE"].includes(status)) {
      return NextResponse.json({ success: false, error: "Invalid availability status" }, { status: 400 });
    }

    const updated = await prisma.partner.update({
      where: { id: partnerId },
      data: {
        availabilityStatus: status,
        capacity: typeof capacity === "number" ? capacity : undefined,
        availabilityUpdated: new Date(),
      },
    });

    const userId = (session?.user as any)?.id;
    await logAudit("AVAILABILITY_CHANGED", "PARTNER", partnerId, userId, {
      status,
      capacity,
    });

    return NextResponse.json({ success: true, partner: updated });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: "Failed to update availability" }, { status: 500 });
  }
}
