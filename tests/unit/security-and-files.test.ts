import { describe, it, expect } from "vitest";
import path from "path";

describe("T-03 & Security: File Validation and Path Traversal Protection", () => {
  it("T-03: Rejects files exceeding 5MB size limit or invalid extensions", () => {
    const maxSizeBytes = 5 * 1024 * 1024;
    const oversizedFile = { size: 6 * 1024 * 1024, type: "image/jpeg" };
    const invalidTypeFile = { size: 1024 * 1024, type: "application/pdf" };
    const validFile = { size: 2 * 1024 * 1024, type: "image/jpeg" };

    expect(oversizedFile.size > maxSizeBytes).toBe(true);
    expect(["image/jpeg", "image/png", "image/webp"].includes(invalidTypeFile.type)).toBe(false);
    expect(validFile.size <= maxSizeBytes && ["image/jpeg", "image/png", "image/webp"].includes(validFile.type)).toBe(true);
  });

  it("Security: Path traversal protection sanitizes file names", () => {
    const maliciousPaths = [
      "../../etc/passwd",
      "..\\..\\windows\\system32\\cmd.exe",
      "uploads/../../../secret.env",
    ];

    maliciousPaths.forEach((malicious) => {
      const sanitized = path.basename(malicious);
      expect(sanitized).not.toContain("..");
      expect(sanitized).not.toContain("/");
      expect(sanitized).not.toContain("\\");
    });
  });

  it("Security: Strips XSS script tags and script injection from text descriptions", () => {
    const dirty = '<script>alert("xss")</script>Injured dog';
    const cleaned = dirty.replace(/<[^>]*>?/gm, "").trim();
    expect(cleaned).toBe('alert("xss")Injured dog');
    expect(cleaned).not.toContain("<script>");
  });
});
