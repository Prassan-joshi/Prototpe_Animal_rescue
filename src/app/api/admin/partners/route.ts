export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { isCoordinator, isAdmin } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    // Both coordinator and admin can view partner listings for assignment and verification
    if (!isCoordinator(session) && !isAdmin(session)) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 403 });
    }

    const partners = await prisma.partner.findMany({
      orderBy: { organisationName: "asc" },
      include: {
        _count: {
          select: { assignments: true },
        },
      },
    });

    return NextResponse.json({ success: true, partners });
  } catch (err: any) {
    console.error("Fetch partners error:", err);
    return NextResponse.json({ success: false, error: "Failed to load partners" }, { status: 500 });
  }
}
