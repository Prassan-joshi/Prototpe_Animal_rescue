import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ReportSubmissionSchema } from "@/lib/validation";
import { generateUniqueTicketId } from "@/lib/id-generator";
import { aiProvider } from "@/lib/ai-provider";
import { notificationService } from "@/lib/notifications";
import { logAudit } from "@/lib/audit";
import fs from "fs";
import path from "path";
import crypto from "crypto";

let sharp: any = null;
try {
  sharp = require("sharp");
} catch (e) {
  // Fallback if platform does not have native sharp compiled
}

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") || "";
    let rawData: any = {};
    let photoFilename: string | null = null;

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const payloadString = formData.get("payload");

      if (payloadString && typeof payloadString === "string") {
        rawData = JSON.parse(payloadString);
      } else {
        // Collect fields directly from formData
        rawData = {
          category: formData.get("category"),
          description: formData.get("description"),
          locationText: formData.get("locationText"),
          landmark: formData.get("landmark") || null,
          urgencyHints: formData.get("urgencyHints") ? JSON.parse(formData.get("urgencyHints") as string) : [],
          urgencyLevel: formData.get("urgencyLevel") || "MEDIUM",
          reporterContact: formData.get("reporterContact") || null,
          consentGiven: formData.get("consentGiven") === "true",
          idempotencyKey: formData.get("idempotencyKey") || undefined,
        };
      }

      // Handle file upload
      const file = formData.get("photo") as File | null;
      if (file && file.size > 0) {
        // Validation: file size max 5MB
        if (file.size > 5 * 1024 * 1024) {
          return NextResponse.json(
            { success: false, error: "Photo exceeds maximum allowed size of 5 MB" },
            { status: 400 }
          );
        }

        const validTypes = ["image/jpeg", "image/png", "image/webp"];
        if (!validTypes.includes(file.type)) {
          return NextResponse.json(
            { success: false, error: "Invalid photo type. Only JPG, PNG, and WebP are allowed." },
            { status: 400 }
          );
        }

        const buffer = Buffer.from(await file.arrayBuffer());
        const ext = file.type === "image/png" ? ".png" : file.type === "image/webp" ? ".webp" : ".jpg";
        const randomId = crypto.randomBytes(16).toString("hex");
        photoFilename = `${randomId}${ext}`;

        const uploadsDir = path.resolve(process.cwd(), "uploads");
        if (!fs.existsSync(uploadsDir)) {
          fs.mkdirSync(uploadsDir, { recursive: true });
        }

        const targetPath = path.join(uploadsDir, photoFilename);

        // Security: Strip EXIF GPS and metadata using sharp if available
        if (sharp) {
          try {
            await sharp(buffer)
              .rotate()
              .withMetadata({ exif: {} })
              .toFile(targetPath);
          } catch (e) {
            fs.writeFileSync(targetPath, buffer);
          }
        } else {
          fs.writeFileSync(targetPath, buffer);
        }
      }
    } else {
      rawData = await req.json();
    }

    // 1. Zod Validation
    const validation = ReportSubmissionSchema.safeParse(rawData);
    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed",
          fieldErrors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = validation.data;

    // 2. Idempotency Check: if key provided and already processed, return existing ticket
    if (data.idempotencyKey) {
      const existing = await prisma.rescueReport.findUnique({
        where: { idempotencyKey: data.idempotencyKey },
      });
      if (existing) {
        return NextResponse.json({
          success: true,
          caseId: existing.caseId,
          trackingToken: "TOKEN-" + existing.caseId,
          message: "Idempotent response: report already recorded",
        });
      }
    }

    // 3. Generate unique Ticket ID
    const caseId = await generateUniqueTicketId();
    const trackingToken = "TOKEN-" + caseId;
    const trackingTokenHash = crypto
      .createHash("sha256")
      .update(trackingToken)
      .digest("hex");

    // 4. Save RescueReport
    const report = await prisma.rescueReport.create({
      data: {
        caseId,
        category: data.category,
        description: data.description,
        locationText: data.locationText,
        landmark: data.landmark || null,
        lat: data.lat || null,
        lng: data.lng || null,
        photoRef: photoFilename,
        urgencyHints: JSON.stringify(data.urgencyHints || []),
        urgencyLevel: data.urgencyLevel,
        reporterContact: data.reporterContact || null,
        trackingTokenHash,
        status: "SUBMITTED",
        idempotencyKey: data.idempotencyKey || null,
      },
    });

    // 5. Initial StatusHistory entry
    await prisma.statusHistory.create({
      data: {
        caseId,
        oldStatus: "NONE",
        newStatus: "SUBMITTED",
        role: "CITIZEN",
        note: "Rescue request submitted via public portal.",
      },
    });

    // 6. Audit Log
    await logAudit("REPORT_CREATED", "REPORT", caseId, null, {
      category: data.category,
      location: data.locationText,
      urgency: data.urgencyLevel,
    });

    // 7. Duplicate Check (Look back 48h)
    const recentCases = await prisma.rescueReport.findMany({
      where: {
        caseId: { not: caseId },
        createdAt: { gte: new Date(Date.now() - 48 * 3600 * 1000) },
        status: { in: ["SUBMITTED", "UNDER_REVIEW", "VERIFIED", "ASSIGNED", "IN_PROGRESS"] },
      },
      select: {
        caseId: true,
        category: true,
        description: true,
        locationText: true,
        createdAt: true,
      },
      take: 50,
    });

    const duplicates = await aiProvider.checkDuplicates(
      {
        category: data.category,
        description: data.description,
        locationText: data.locationText,
      },
      recentCases
    );

    if (duplicates.length > 0) {
      const topMatch = duplicates[0];
      await prisma.rescueReport.update({
        where: { caseId },
        data: { possibleDuplicateOf: topMatch.caseId },
      });

      await prisma.aiSuggestion.create({
        data: {
          caseId,
          type: "DUPLICATE_DETECTION",
          payload: JSON.stringify(topMatch),
          confidence: topMatch.similarity,
          provider: aiProvider.name,
          humanDecision: "PENDING",
        },
      });
    }

    // 8. Advisory AI Analysis (Emergency referral / dangerous conditions)
    const suggestions = await aiProvider.analyzeCase({
      category: data.category,
      description: data.description,
      locationText: data.locationText,
      urgencyHints: data.urgencyHints,
    });

    for (const sugg of suggestions) {
      await prisma.aiSuggestion.create({
        data: {
          caseId,
          type: sugg.type,
          payload: JSON.stringify(sugg.payload),
          confidence: sugg.confidence,
          provider: sugg.provider,
          humanDecision: "PENDING",
        },
      });
    }

    // 9. Dispatch Notification
    await notificationService.send({
      caseId,
      channel: "IN_APP",
      event: "REPORT_RECEIVED",
      payload: {
        caseId,
        category: data.category,
        locationText: data.locationText,
        urgencyLevel: data.urgencyLevel,
      },
    });

    return NextResponse.json({
      success: true,
      caseId,
      trackingToken,
      ticket: {
        caseId,
        category: data.category,
        urgencyLevel: data.urgencyLevel,
        locationText: data.locationText,
        description: data.description,
        createdAt: report.createdAt,
      },
    });
  } catch (err: any) {
    console.error("Report submission error:", err);
    return NextResponse.json(
      {
        success: false,
        error: "An unexpected error occurred while saving your report. Please retry.",
      },
      { status: 500 }
    );
  }
}
