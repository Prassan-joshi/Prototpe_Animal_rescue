import { prisma } from "./prisma";

export interface NotificationPayload {
  userId?: string | null;
  caseId?: string | null;
  channel: "IN_APP" | "EMAIL_STUB" | "SMS_STUB";
  event: "REPORT_RECEIVED" | "STATUS_CHANGED" | "ASSIGNED" | "DECLINED" | "OUTCOME_RECORDED";
  payload: Record<string, any>;
}

export interface NotificationService {
  send(notification: NotificationPayload): Promise<void>;
  getNotifications(userId?: string, caseId?: string): Promise<any[]>;
}

class InAppAndStubNotificationService implements NotificationService {
  async send(data: NotificationPayload): Promise<void> {
    try {
      await prisma.notification.create({
        data: {
          userId: data.userId || null,
          caseId: data.caseId || null,
          channel: data.channel,
          event: data.event,
          payload: JSON.stringify(data.payload),
          status: "SENT",
        },
      });

      // Console outbox stub for audit visibility
      console.log(
        `[NOTIFICATION OUTBOX] [${data.channel}] Event: ${data.event} Case: ${data.caseId || "N/A"} - ${JSON.stringify(
          data.payload
        )}`
      );
    } catch (err) {
      console.error("Failed to persist notification:", err);
    }
  }

  async getNotifications(userId?: string, caseId?: string): Promise<any[]> {
    return prisma.notification.findMany({
      where: {
        OR: [
          ...(userId ? [{ userId }] : []),
          ...(caseId ? [{ caseId }] : []),
        ],
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
  }
}

export const notificationService = new InAppAndStubNotificationService();
