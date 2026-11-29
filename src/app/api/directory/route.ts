import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const partners = await prisma.partner.findMany({
      where: {
        active: true,
        verificationStatus: "Verified",
      },
      select: {
        id: true,
        organisationName: true,
        type: true,
        serviceAreas: true,
        approvedContacts: true,
        verificationStatus: true,
        lastVerifiedDate: true,
      },
    });

    return NextResponse.json({
      success: true,
      directory: partners,
    });
  } catch (err) {
    return NextResponse.json({ success: false, error: "Failed to load directory" }, { status: 500 });
  }
}
