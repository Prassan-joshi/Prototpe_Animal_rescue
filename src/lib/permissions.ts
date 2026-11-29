import { Session } from "next-auth";
import { UserRole } from "@/types";
import { prisma } from "./prisma";

export function isCoordinator(session: Session | null | undefined): boolean {
  const role = (session?.user as any)?.role;
  return role === "COORDINATOR" || role === "ADMIN";
}

export function isPartner(session: Session | null | undefined): boolean {
  const role = (session?.user as any)?.role;
  return role === "PARTNER";
}

export function isAdmin(session: Session | null | undefined): boolean {
  return (session?.user as any)?.role === "ADMIN";
}

export async function canAccessCase(
  session: Session | null | undefined,
  caseId: string
): Promise<{ allowed: boolean; reason?: string; maskReporterContact: boolean }> {
  if (!session?.user) {
    return { allowed: false, reason: "Authentication required", maskReporterContact: true };
  }

  const role = (session.user as any).role as UserRole;
  const partnerId = (session.user as any).partnerId as string | undefined;

  if (role === "ADMIN" || role === "COORDINATOR") {
    return { allowed: true, maskReporterContact: false };
  }

  if (role === "PARTNER") {
    if (!partnerId) {
      return { allowed: false, reason: "Partner organization unassigned", maskReporterContact: true };
    }

    // Check if this case is assigned to this partner
    const assignment = await prisma.assignment.findFirst({
      where: {
        caseId,
        partnerId,
      },
    });

    if (assignment) {
      // Partner can access assigned case, but reporter contact is masked unless authorized
      return { allowed: true, maskReporterContact: true };
    }

    return { allowed: false, reason: "You can only access cases assigned to your organization", maskReporterContact: true };
  }

  return { allowed: false, reason: "Insufficient permissions", maskReporterContact: true };
}
