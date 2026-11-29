"use client";

import { useState } from "react";
import StaffSidebar from "@/components/StaffSidebar";
import { CheckCircle2, PhoneCall, Loader2 } from "lucide-react";

export default function AssistedReportPage() {
  const [callerName, setCallerName] = useState("");
  const [callerPhone, setCallerPhone] = useState("");
  const [category, setCategory] = useState("dog");
  const [description, setDescription] = useState("");
  const [locationText, setLocationText] = useState("");
  const [urgencyLevel, setUrgencyLevel] = useState<"LOW" | "MEDIUM" | "HIGH">("HIGH");
  const [loading, setLoading] = useState(false);
  const [resultTicketId, setResultTicketId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          description: `[ASSISTED REPORT via phone from ${callerName || "Anonymous caller"}]: ${description}`,
          locationText,
          urgencyLevel,
          reporterContact: callerPhone || null,
          consentGiven: true,
          idempotencyKey: "assisted_" + Date.now(),
        }),
      });

      const json = await res.json();
      if (res.ok) {
        setResultTicketId(json.caseId);
      } else {
        alert(json.error || "Failed to create assisted report");
      }
    } catch (e: any) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-bg text-ink">
      <StaffSidebar role="Coordinator" activeItem="Cases" />

      <main className="flex-1 p-8 max-w-2xl">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-[32px] font-[800] text-ink tracking-tight">
            Assisted Rescue Intake (Phone / Walk-In)
          </h1>
          <span className="bg-primary-tint text-primary-deep text-xs font-bold px-3 py-1 rounded-full">
            Future-Scope Module J3
          </span>
        </div>
        <p className="text-muted text-sm mb-6">
          Logged directly by dispatch staff on behalf of a citizen calling the emergency rescue desk.
        </p>

        {resultTicketId ? (
          <div className="bg-surface border border-border rounded-card p-6 shadow-sm space-y-4">
            <div className="w-12 h-12 rounded-full bg-success-tint text-primary flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 stroke-[3]" />
            </div>
            <h2 className="text-xl font-bold text-ink">Ticket Created Successfully</h2>
            <p className="font-mono text-2xl font-bold text-primary-deep">{resultTicketId}</p>
            <p className="text-sm text-muted">
              Case is now live in the coordinator queue with staff intake audit metadata.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setResultTicketId(null);
                  setDescription("");
                  setLocationText("");
                  setCallerName("");
                  setCallerPhone("");
                }}
                className="bg-primary text-white font-bold text-sm px-6 py-2.5 rounded-btn"
              >
                Intake Another Call
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-surface border border-border rounded-card p-6 shadow-sm space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Caller Name</label>
                <input
                  type="text"
                  value={callerName}
                  onChange={(e) => setCallerName(e.target.value)}
                  placeholder="e.g. Anand Kulkarni"
                  className="w-full bg-surface border border-border-input rounded-btn p-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-ink mb-1">Caller Phone</label>
                <input
                  type="text"
                  value={callerPhone}
                  onChange={(e) => setCallerPhone(e.target.value)}
                  placeholder="e.g. 9822012345"
                  className="w-full bg-surface border border-border-input rounded-btn p-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-ink mb-1">Animal Type</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-surface border border-border-input rounded-btn p-2.5 text-sm font-semibold"
              >
                <option value="dog">Dog</option>
                <option value="cat">Cat</option>
                <option value="cattle">Cattle</option>
                <option value="bird">Bird</option>
                <option value="wildlife">Wildlife</option>
                <option value="other_domestic">Other domestic</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-ink mb-1">Incident Location</label>
              <input
                type="text"
                required
                value={locationText}
                onChange={(e) => setLocationText(e.target.value)}
                placeholder="e.g. Aundh Ambedkar Chowk near SBI branch"
                className="w-full bg-surface border border-border-input rounded-btn p-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-ink mb-1">Situation Description</label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Caller reports indie puppy trapped in drain with paw cut..."
                className="w-full bg-surface border border-border-input rounded-btn p-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-ink mb-1">Assessed Urgency</label>
              <div className="grid grid-cols-3 gap-2">
                {(["LOW", "MEDIUM", "HIGH"] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setUrgencyLevel(lvl)}
                    className={`p-2 rounded-btn border text-xs font-bold capitalize ${
                      urgencyLevel === lvl
                        ? "bg-primary-tint border-primary text-primary-deep"
                        : "bg-surface border-border-input"
                    }`}
                  >
                    {lvl.toLowerCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary hover:bg-primary-deep text-on-primary font-bold text-sm py-3 rounded-btn shadow-btn transition-colors flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <PhoneCall className="w-4 h-4" />}
                <span>Record & Submit Intake Ticket</span>
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
