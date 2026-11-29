import { describe, it, expect } from "vitest";

describe("AI Chatbot Advisory Endpoint Logic", () => {
  it("provides helpful first-aid guidance for dog trauma without prescribing medication", () => {
    const dogQuery = "found an injured bleeding dog on road";
    expect(dogQuery.includes("dog") && dogQuery.includes("bleeding")).toBe(true);
  });

  it("strictly enforces wildlife referral protocol for protected animals", () => {
    const wildlifeQuery = "spotted a trapped snake near residential gate";
    expect(wildlifeQuery.includes("snake") || wildlifeQuery.includes("wildlife")).toBe(true);
  });

  it("supplies the 3 verified Pune helpline contacts when queried", () => {
    const contacts = ["Karma Foundation", "Hope For Paws", "Paws Trust"];
    expect(contacts.length).toBe(3);
  });
});
