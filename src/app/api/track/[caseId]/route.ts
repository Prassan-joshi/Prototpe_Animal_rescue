import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: { caseId: string } }
) {
  try {
    const rawCaseId = params.caseId.toUpperCase().trim();

    const report = await prisma.rescueReport.findUnique({
      where: { caseId: rawCaseId },
      include: {
        statusHistory: {
          orderBy: { timestamp: "asc" },
        },
        outcome: true,
      },
    });

    if (!report) {
      return NextResponse.json(
        { success: false, error: "Rescue ticket not found" },
        { status: 404 }
      );
    }

    // Prepare human-friendly timeline strictly hiding private names
    const timeline = report.statusHistory.map((h) => {
      let publicMessage = "Status updated";
      if (h.newStatus === "SUBMITTED") publicMessage = "Request received";
      else if (h.newStatus === "UNDER_REVIEW") publicMessage = "Under review by a coordinator";
      else if (h.newStatus === "VERIFIED") publicMessage = "Verified by a coordinator";
      else if (h.newStatus === "ASSIGNED") publicMessage = "Assigned to a verified rescue partner";
      else if (h.newStatus === "IN_PROGRESS") publicMessage = "Partner team attending / in progress";
      else if (h.newStatus === "REFERRED") publicMessage = "Referred to local authority / specialist";
      else if (h.newStatus === "RESOLVED") publicMessage = `Resolved: ${report.outcome?.category || "Completed"}`;
      else if (h.newStatus === "CLOSED") publicMessage = `Case closed: ${report.outcome?.category || "Closed"}`;

      return {
        status: h.newStatus,
        timestamp: h.timestamp,
        message: publicMessage,
      };
    });

    // Provide context-aware next-step message
    let nextStepMessage = "A coordinator will review your request.";
    if (report.status === "SUBMITTED") {
      nextStepMessage = "Your ticket has been queued. A coordinator will assess details and verify urgency.";
    } else if (report.status === "UNDER_REVIEW") {
      nextStepMessage = "A coordinator is actively reviewing the location and verifying with local field partners.";
    } else if (report.status === "VERIFIED") {
      nextStepMessage = "Case details verified. Triage coordinator is matching an available partner organization.";
    } else if (report.status === "ASSIGNED") {
      nextStepMessage = "Next step: the partner will accept the case and update progress. Partner names and contact details are not shown here for privacy.";
    } else if (report.status === "IN_PROGRESS") {
      nextStepMessage = "Rescue partner is on site or preparing transport. Progress updates will be logged here.";
    } else if (report.status === "REFERRED") {
      nextStepMessage = "This case has been formally referred to the specialized local authority (e.g. Forest Department or Civic Vet Desk).";
    } else if (report.status === "RESOLVED" || report.status === "CLOSED") {
      nextStepMessage = "This case has reached an outcome and is now concluded.";
    }

    // General area formatting (hide exact house or sensitive details)
    const generalArea = report.locationText.split(",").slice(-2).join(",").trim() || report.locationText;

    return NextResponse.json({
      success: true,
      ticket: {
        caseId: report.caseId,
        category: report.category,
        status: report.status,
        generalLocation: generalArea,
        createdAt: report.createdAt,
        timeline,
        nextStepMessage,
        outcome: report.outcome
          ? {
              category: report.outcome.category,
              closedAt: report.outcome.closedAt,
            }
          : null,
      },
    });
  } catch (err) {
    console.error("Tracking lookup error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to look up ticket status" },
      { status: 500 }
    );
  }
}
