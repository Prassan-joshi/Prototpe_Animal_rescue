import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { isCoordinator } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";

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
    const { suggestionId, decision } = await req.json(); // decision: "ACCEPTED" | "OVERRIDDEN"

    if (!["ACCEPTED", "OVERRIDDEN"].includes(decision)) {
      return NextResponse.json({ success: false, error: "Decision must be ACCEPTED or OVERRIDDEN" }, { status: 400 });
    }

    const userId = (session?.user as any)?.id;

    const suggestion = await prisma.aiSuggestion.update({
      where: { id: suggestionId },
      data: {
        humanDecision: decision,
        decidedBy: userId,
      },
    });

    // Write audit log of human triage decision
    await logAudit("AI_SUGGESTION_DECISION", "REPORT", caseId, userId, {
      suggestionId,
      type: suggestion.type,
      decision,
    });

    return NextResponse.json({ success: true, suggestion });
  } catch (err: any) {
    console.error("AI decision error:", err);
    return NextResponse.json({ success: false, error: "Failed to record AI suggestion decision" }, { status: 500 });
  }
}
