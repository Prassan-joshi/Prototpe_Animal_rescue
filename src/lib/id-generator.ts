import { prisma } from "./prisma";

/**
 * Generates a unique Ticket ID in the required format TKT-XXXXX (e.g. TKT-61823).
 * Checks the database to ensure no collision occurs.
 */
export async function generateUniqueTicketId(): Promise<string> {
  let isUnique = false;
  let ticketId = "";

  while (!isUnique) {
    const randomDigits = Math.floor(10000 + Math.random() * 90000); // 5-digit number
    ticketId = `TKT-${randomDigits}`;

    const existing = await prisma.rescueReport.findUnique({
      where: { caseId: ticketId },
      select: { id: true },
    });

    if (!existing) {
      isUnique = true;
    }
  }

  return ticketId;
}
