"use client";

import { useState, useEffect } from "react";
import StaffSidebar from "@/components/StaffSidebar";
import { Loader2, CheckCircle2, AlertTriangle, X } from "lucide-react";
import { OUTCOME_CATEGORIES } from "@/lib/transitions";

export default function PartnerDashboard() {
  const [loading, setLoading] = useState(true);
  const [partner, setPartner] = useState<any>(null);
  const [cases, setCases] = useState<any[]>([]);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  // Decline Modal state
  const [declineAssignmentId, setDeclineAssignmentId] = useState<string | null>(null);
  const [declineReason, setDeclineReason] = useState("");

  // Outcome Modal state
  const [outcomeCaseId, setOutcomeCaseId] = useState<string | null>(null);
  const [outcomeCategory, setOutcomeCategory] = useState<string>("Rescued & Safe");
  const [outcomeNote, setOutcomeNote] = useState<string>("");

  // Progress update inputs state
  const [progressNotes, setProgressNotes] = useState<Record<string, string>>({});
  const [savingProgress, setSavingProgress] = useState<string | null>(null);

  const fetchCases = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/partner/cases");
      if (res.ok) {
        const json = await res.json();
        setPartner(json.partner);
        setCases(json.cases || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCases();
  }, []);

  const handleAccept = async (assignmentId: string) => {
    try {
      const res = await fetch(`/api/assignments/${assignmentId}/accept`, {
        method: "POST",
      });
      if (res.ok) {
        setActionMessage("Assignment accepted. Status changed to In Progress.");
        fetchCases();
      } else {
        const err = await res.json();
        alert(err.error || "Failed to accept assignment");
      }
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleDecline = async () => {
    if (!declineAssignmentId || !declineReason.trim()) {
      alert("Please enter a reason for declining.");
      return;
    }

    try {
      const res = await fetch(`/api/assignments/${declineAssignmentId}/decline`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: declineReason }),
      });

      if (res.ok) {
        setDeclineAssignmentId(null);
        setDeclineReason("");
        setActionMessage("Assignment declined and reverted to coordinator triage.");
        fetchCases();
      } else {
        const err = await res.json();
        alert(err.error || "Failed to decline assignment");
      }
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleSaveProgress = async (caseId: string) => {
    const note = progressNotes[caseId];
    if (!note || note.trim().length < 3) {
      alert("Please write a progress update (at least 3 characters)");
      return;
    }

    setSavingProgress(caseId);
    try {
      const res = await fetch(`/api/cases/${caseId}/progress`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note }),
      });

      if (res.ok) {
        setProgressNotes((prev) => ({ ...prev, [caseId]: "" }));
        setActionMessage("Progress update saved successfully.");
        fetchCases();
      }
    } catch (e: any) {
      alert(e.message);
    } finally {
      setSavingProgress(null);
    }
  };

  const handleRecordOutcome = async () => {
    if (!outcomeCaseId || !outcomeNote.trim() || outcomeNote.trim().length < 5) {
      alert("An outcome note of at least 5 characters is required by policy.");
      return;
    }

    try {
      const res = await fetch(`/api/cases/${outcomeCaseId}/close`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: outcomeCategory,
          authorisedNote: outcomeNote,
        }),
      });

      if (res.ok) {
        setOutcomeCaseId(null);
        setOutcomeNote("");
        setActionMessage("Outcome recorded successfully. Case resolved.");
        fetchCases();
      } else {
        const err = await res.json();
        alert(err.error || "Failed to record outcome");
      }
    } catch (e: any) {
      alert(e.message);
    }
  };

  return (
    <div className="min-h-screen flex bg-bg text-ink">
      <StaffSidebar role="Partner" activeItem="My assigned cases" />

      <main className="flex-1 p-8 max-w-5xl">
        {/* Top Header matching 10-partner-dashboard.png */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-[32px] font-[800] text-ink tracking-tight">
            My assigned cases
          </h1>

          <div className="flex items-center gap-2 text-[14px]">
            <span className="text-muted">Availability:</span>
            <span className="bg-[#e4f0df] text-[#1f5a38] font-bold text-xs px-3 py-1 rounded-full capitalize">
              {partner?.availabilityStatus?.toLowerCase() || "Available"}
            </span>
          </div>
        </div>

        {actionMessage && (
          <div className="p-4 rounded-btn bg-[#e4f0df] border border-[#b8dfab] text-[#1f5a38] text-[15px] font-semibold flex items-center gap-2 mb-6">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{actionMessage}</span>
          </div>
        )}

        {loading ? (
          <div className="p-12 flex justify-center text-muted">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </div>
        ) : cases.length === 0 ? (
          <div className="bg-surface border border-border rounded-card p-12 text-center text-muted">
            No active assigned cases at this time.
          </div>
        ) : (
          <div className="space-y-6">
            {cases.map((item) => {
              const rep = item.report;
              const isPending = item.acceptanceState === "PENDING";
              const isAssigned = rep.status === "ASSIGNED" || rep.status === "IN_PROGRESS";

              return (
                <div
                  key={item.assignmentId}
                  className="bg-surface border border-border rounded-card p-6 shadow-sm space-y-4"
                >
                  {/* Card Header: Ticket and Status */}
                  <div className="flex items-start justify-between flex-wrap gap-3">
                    <h2 className="text-[20px] font-[800] text-ink">
                      {rep.caseId} · <span className="capitalize">{rep.category}</span>,{" "}
                      <span className="font-normal text-muted text-[17px]">{rep.description.slice(0, 40)}</span>
                    </h2>

                    {isPending ? (
                      <span className="bg-[#fdecc8] text-[#5b4710] font-bold text-xs px-3 py-1 rounded-full">
                        Awaiting your response
                      </span>
                    ) : (
                      <span className="bg-primary-tint text-primary-deep font-bold text-xs px-3 py-1 rounded-full capitalize">
                        {rep.status.toLowerCase().replace(/_/g, " ")}
                      </span>
                    )}
                  </div>

                  {/* Location & Urgency */}
                  <div className="text-[14px] text-muted space-y-1">
                    <p>
                      <strong className="text-ink">Location:</strong> {rep.locationText} ·{" "}
                      <strong className="text-ink">Urgency set by coordinator:</strong>{" "}
                      <span className="capitalize">{rep.officialUrgency?.toLowerCase() || rep.urgencyLevel?.toLowerCase()}</span>
                    </p>
                    <p className="italic text-xs">
                      Reporter contact is masked. Ask the coordinator if you need it.
                    </p>
                  </div>

                  {/* Actions depending on state */}
                  {isPending ? (
                    <div className="flex items-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => handleAccept(item.assignmentId)}
                        className="bg-primary hover:bg-primary-deep text-on-primary font-bold text-[15px] px-6 py-2.5 rounded-btn shadow-btn transition-colors"
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeclineAssignmentId(item.assignmentId)}
                        className="bg-surface border border-border text-ink hover:border-muted font-bold text-[15px] px-6 py-2.5 rounded-btn transition-colors"
                      >
                        Decline (reason required)
                      </button>
                    </div>
                  ) : (
                    <div className="pt-2 space-y-3">
                      <label className="block text-xs font-bold text-ink uppercase tracking-wider">
                        Add a progress update
                      </label>
                      <input
                        type="text"
                        value={progressNotes[rep.caseId] || ""}
                        onChange={(e) =>
                          setProgressNotes((prev) => ({
                            ...prev,
                            [rep.caseId]: e.target.value,
                          }))
                        }
                        placeholder="Reached the site, animal being moved to shelter..."
                        className="w-full bg-surface border border-border-input rounded-btn px-4 py-2.5 text-ink text-[14px] focus:border-primary"
                      />

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleSaveProgress(rep.caseId)}
                          disabled={savingProgress === rep.caseId}
                          className="bg-primary hover:bg-primary-deep text-on-primary font-bold text-[14px] px-5 py-2.5 rounded-btn shadow-btn transition-colors"
                        >
                          {savingProgress === rep.caseId ? "Saving..." : "Save update"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setOutcomeCaseId(rep.caseId)}
                          className="bg-surface border border-border text-ink hover:border-muted font-bold text-[14px] px-5 py-2.5 rounded-btn transition-colors"
                        >
                          Record outcome
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <p className="text-[13px] text-muted mt-8">
          You only see cases assigned to you.
        </p>

        {/* Modal: Decline Assignment */}
        {declineAssignmentId && (
          <div className="fixed inset-0 bg-ink/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-surface border border-border rounded-card p-6 max-w-md w-full shadow-lg space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-[800] text-[18px] text-ink">Decline Assignment</h3>
                <button onClick={() => setDeclineAssignmentId(null)} className="text-muted hover:text-ink">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-xs text-muted">
                Declining will automatically return the ticket to the triage queue for coordinator reassignment.
              </p>

              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-ink">Reason (Required)</label>
                <textarea
                  rows={3}
                  value={declineReason}
                  onChange={(e) => setDeclineReason(e.target.value)}
                  placeholder="e.g. Ambulance currently dispatched on critical trauma; shelter at maximum capacity..."
                  className="w-full bg-surface border border-border-input rounded-btn p-3 text-ink text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setDeclineAssignmentId(null)}
                  className="bg-surface border border-border text-ink font-bold px-4 py-2 rounded-btn text-sm"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDecline}
                  className="bg-[#a02a2a] hover:bg-[#802020] text-white font-bold px-5 py-2 rounded-btn text-sm"
                >
                  Confirm Decline
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal: Record Outcome */}
        {outcomeCaseId && (
          <div className="fixed inset-0 bg-ink/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-surface border border-border rounded-card p-6 max-w-lg w-full shadow-lg space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-[800] text-[18px] text-ink">Record Case Outcome</h3>
                <button onClick={() => setOutcomeCaseId(null)} className="text-muted hover:text-ink">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-ink">Outcome Category</label>
                <select
                  value={outcomeCategory}
                  onChange={(e) => setOutcomeCategory(e.target.value)}
                  className="w-full bg-surface border border-border-input rounded-btn p-3 text-ink text-sm font-semibold"
                >
                  {OUTCOME_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-ink">Authorized Closure Note (min 5 chars)</label>
                <textarea
                  rows={3}
                  value={outcomeNote}
                  onChange={(e) => setOutcomeNote(e.target.value)}
                  placeholder="Summarize treatment, transport, or handoff details..."
                  className="w-full bg-surface border border-border-input rounded-btn p-3 text-ink text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setOutcomeCaseId(null)}
                  className="bg-surface border border-border text-ink font-bold px-4 py-2 rounded-btn text-sm"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleRecordOutcome}
                  className="bg-primary hover:bg-primary-deep text-on-primary font-bold px-5 py-2 rounded-btn text-sm"
                >
                  Save Outcome
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
