import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const listings = await prisma.fosterListing.findMany({
      where: { status: "APPROVED" },
      include: {
        partner: {
          select: { organisationName: true, serviceAreas: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, listings });
  } catch (err) {
    return NextResponse.json({ success: false, error: "Failed to load listings" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { listingId, applicantName, contact, message } = await req.json();

    if (!listingId || !applicantName || !contact || !message) {
      return NextResponse.json({ success: false, error: "All fields are required" }, { status: 400 });
    }

    const inquiry = await prisma.fosterInquiry.create({
      data: {
        listingId,
        applicantName,
        contact,
        message,
        status: "NEW",
      },
    });

    return NextResponse.json({ success: true, inquiry });
  } catch (err) {
    return NextResponse.json({ success: false, error: "Failed to submit adoption inquiry" }, { status: 500 });
  }
}
