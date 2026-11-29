import { prisma } from "./prisma";

export async function logAudit(
  action: string,
  entityType: "REPORT" | "ASSIGNMENT" | "USER" | "PARTNER",
  entityId: string,
  actorId?: string | null,
  metadata?: Record<string, any>
) {
  try {
    await prisma.auditLog.create({
      data: {
        action,
        entityType,
        entityId,
        actorId: actorId || null,
        metadata: metadata ? JSON.stringify(metadata) : null,
      },
    });
  } catch (err) {
    console.error("Failed to write audit log:", err);
  }
}
