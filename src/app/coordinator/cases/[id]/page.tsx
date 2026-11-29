"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import StaffSidebar from "@/components/StaffSidebar";
import { ArrowLeft, Loader2, CheckCircle2, AlertTriangle, ShieldCheck, X } from "lucide-react";
import { OUTCOME_CATEGORIES } from "@/lib/transitions";

export default function CoordinatorCaseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const caseId = (params.id as string).toUpperCase();

  const [loading, setLoading] = useState(true);
  const [report, setReport] = useState<any>(null);
  const [partners, setPartners] = useState<any[]>([]);

  // Action form state
  const [officialUrgency, setOfficialUrgency] = useState<string>("HIGH");
  const [selectedPartnerId, setSelectedPartnerId] = useState<string>("");
  const [assignNotes, setAssignNotes] = useState<string>("");

  // Modals
  const [showReferModal, setShowReferModal] = useState(false);
  const [referAuthority, setReferAuthority] = useState("Forest Department / ResQ Wildlife Transit Centre");
  const [referReason, setReferReason] = useState("");

  const [showCloseModal, setShowCloseModal] = useState(false);
  const [outcomeCategory, setOutcomeCategory] = useState<string>("Rescued & Safe");
  const [outcomeNote, setOutcomeNote] = useState<string>("");

  const [contactRevealed, setContactRevealed] = useState(false);
  const [submittingAction, setSubmittingAction] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [caseRes, partnerRes] = await Promise.all([
        fetch(`/api/cases/${caseId}`),
        fetch("/api/directory"),
      ]);

      if (caseRes.ok) {
        const caseJson = await caseRes.json();
        setReport(caseJson.report);
        if (caseJson.report.officialUrgency) {
          setOfficialUrgency(caseJson.report.officialUrgency);
        } else if (caseJson.report.urgencyLevel) {
          setOfficialUrgency(caseJson.report.urgencyLevel);
        }
      }

      // Load partner directory for assignment dropdown
      const pRes = await fetch("/api/admin/partners");
      if (pRes.ok) {
        const pJson = await pRes.json();
        setPartners(pJson.partners || []);
        if (pJson.partners?.length > 0) {
          setSelectedPartnerId(pJson.partners[0].id);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [caseId]);

  // Handle Verify & Assign
  const handleAssign = async () => {
    if (!selectedPartnerId) {
      alert("Please select a verified partner");
      return;
    }

    setSubmittingAction(true);
    setActionMessage(null);

    try {
      const res = await fetch(`/api/cases/${caseId}/assign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          partnerId: selectedPartnerId,
          notes: assignNotes,
          officialUrgency,
        }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to assign case");

      setActionMessage("Case successfully verified and assigned!");
      fetchData();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSubmittingAction(false);
    }
  };

  // Handle Refer to Authority
  const handleRefer = async () => {
    if (!referReason.trim()) {
      alert("Please provide the referral reason");
      return;
    }

    setSubmittingAction(true);
    try {
      const res = await fetch(`/api/cases/${caseId}/refer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authority: referAuthority,
          reason: referReason,
        }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to refer case");

      setShowReferModal(false);
      setActionMessage("Case successfully referred to authorized body.");
      fetchData();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSubmittingAction(false);
    }
  };

  // Handle Close with Outcome
  const handleClose = async () => {
    if (!outcomeNote.trim() || outcomeNote.trim().length < 5) {
      alert("An outcome note of at least 5 characters is required by policy.");
      return;
    }

    setSubmittingAction(true);
    try {
      const res = await fetch(`/api/cases/${caseId}/close`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: outcomeCategory,
          authorisedNote: outcomeNote,
        }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to close case");

      setShowCloseModal(false);
      setActionMessage("Case successfully closed with outcome recorded.");
      fetchData();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSubmittingAction(false);
    }
  };

  // Handle AI suggestion decision
  const handleAiDecision = async (suggestionId: string, decision: "ACCEPTED" | "OVERRIDDEN") => {
    try {
      const res = await fetch(`/api/cases/${caseId}/ai-suggestion/decision`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ suggestionId, decision }),
      });
      if (res.ok) {
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading || !report) {
    return (
      <div className="min-h-screen flex bg-bg">
        <StaffSidebar role="Coordinator" activeItem="Cases" />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  const latestSuggestion = report.aiSuggestions?.[0];
  let suggestionParsed: any = null;
  if (latestSuggestion?.payload) {
    try {
      suggestionParsed = typeof latestSuggestion.payload === "string" ? JSON.parse(latestSuggestion.payload) : latestSuggestion.payload;
    } catch (e) {}
  }

  return (
    <div className="min-h-screen flex bg-bg text-ink">
      <StaffSidebar role="Coordinator" activeItem="Cases" />

      <main className="flex-1 p-8 max-w-6xl">
        {/* Back Link */}
        <Link
          href="/coordinator"
          className="inline-flex items-center gap-1.5 text-muted hover:text-ink font-semibold text-[14px] mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All cases</span>
        </Link>

        {/* Top Header: Title & Status Badge */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-[34px] font-[800] text-ink tracking-tight capitalize">
            {report.caseId} · {report.category}
          </h1>

          <span className="bg-primary-tint text-primary-deep font-bold text-[14px] px-4 py-1.5 rounded-full capitalize">
            {report.status.toLowerCase().replace(/_/g, " ")}
          </span>
        </div>

        {actionMessage && (
          <div className="p-4 rounded-btn bg-[#e4f0df] border border-[#b8dfab] text-[#1f5a38] text-[15px] font-semibold flex items-center gap-2 mb-6">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{actionMessage}</span>
          </div>
        )}

        {/* 2-Column Grid matching 09-coordinator-case-detail.png */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column (Span 7) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Card: Photo + Report details */}
            <div className="bg-surface border border-border rounded-card p-6 shadow-sm">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
                {/* Photo box */}
                <div className="sm:col-span-5 aspect-square rounded-[16px] bg-[#cfdad2] border border-[#b8c7bc] flex items-center justify-center overflow-hidden text-center p-2 text-[#2f4a3c] font-medium text-xs">
                  {report.photoRef ? (
                    <img
                      src={`/api/uploads/${report.photoRef}`}
                      alt="Reported animal"
                      className="w-full h-full object-cover rounded-lg"
                    />
                  ) : (
                    <span>[ Photo placeholder ]</span>
                  )}
                </div>

                {/* Report Details */}
                <div className="sm:col-span-7 space-y-2 text-[15px]">
                  <p>
                    <strong className="text-ink font-bold">Reported:</strong>{" "}
                    <span className="text-ink">{report.description}</span>
                  </p>
                  <p>
                    <strong className="text-ink font-bold">Location:</strong>{" "}
                    <span className="text-ink">{report.locationText}</span>
                  </p>
                  <p>
                    <strong className="text-ink font-bold">Reporter priority:</strong>{" "}
                    <span className="text-ink capitalize">{report.urgencyLevel?.toLowerCase()}</span>
                  </p>
                  <p>
                    <strong className="text-ink font-bold">Hints:</strong>{" "}
                    <span className="text-ink capitalize">
                      {report.urgencyHints ? JSON.parse(report.urgencyHints).join(", ") || "None selected" : "None"}
                    </span>
                  </p>
                  <div className="pt-2">
                    <p className="text-muted text-[13px]">
                      <strong className="text-ink font-bold">Contact:</strong>{" "}
                      {contactRevealed ? (
                        <span className="text-ink font-mono font-semibold ml-1">
                          {report.reporterContact || "Anonymous report"}
                        </span>
                      ) : (
                        <span className="text-muted italic">
                          hidden, visible to coordinator only
                        </span>
                      )}
                    </p>
                    {!contactRevealed && (
                      <button
                        type="button"
                        onClick={() => setContactRevealed(true)}
                        className="text-primary hover:underline text-xs font-bold mt-1"
                      >
                        Reveal citizen contact →
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Status History Card */}
            <div className="bg-surface border border-border rounded-card p-6 shadow-sm">
              <h2 className="text-[17px] font-[800] text-ink mb-4">
                Status history
              </h2>
              <div className="space-y-3">
                {report.statusHistory && report.statusHistory.length > 0 ? (
                  report.statusHistory.map((h: any) => {
                    const timeStr = new Date(h.timestamp).toLocaleDateString("en-US", {
                      day: "numeric",
                      month: "short",
                      hour: "numeric",
                      minute: "numeric",
                      hour12: false,
                    });
                    return (
                      <div key={h.id} className="text-[14px] text-ink">
                        <span className="text-muted mr-2">{timeStr}</span> ·{" "}
                        <span className="font-semibold">{h.oldStatus} → {h.newStatus}</span> ·{" "}
                        <span className="text-muted">{h.note || h.role}</span>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-muted text-sm">No history entries recorded.</p>
                )}
              </div>
            </div>

            {/* Lavender AI Suggestion Panel */}
            <div className="bg-[#f3f0fa] border border-[#d6cdea] rounded-card p-6 text-[#3b2f5c] shadow-sm">
              <div className="text-[15px] leading-relaxed mb-4">
                <strong>AI suggestion (needs your confirmation):</strong>{" "}
                {latestSuggestion ? (
                  <span>
                    {latestSuggestion.type === "REFERRAL_RECOMMENDATION"
                      ? `${suggestionParsed?.reason || "Authority referral recommended"} (Recommended action: ${suggestionParsed?.recommendedAction})`
                      : latestSuggestion.type === "DUPLICATE_DETECTION"
                      ? `Possible duplicate of case ${suggestionParsed?.targetCaseId || "existing report"} (Similarity: ${Math.round(latestSuggestion.confidence * 100)}%)`
                      : `Category: ${report.category} · Possible duplicates: none found.`}
                  </span>
                ) : (
                  <span>Category: {report.category} · Possible duplicates: none found.</span>
                )}
              </div>

              {latestSuggestion && latestSuggestion.humanDecision === "PENDING" ? (
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleAiDecision(latestSuggestion.id, "ACCEPTED")}
                    className="bg-surface border border-[#6b57a8] text-[#3b2f5c] hover:bg-[#eae3f7] font-bold text-[14px] px-5 py-2 rounded-btn transition-colors"
                  >
                    Accept
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAiDecision(latestSuggestion.id, "OVERRIDDEN")}
                    className="bg-surface border border-[#6b57a8] text-[#3b2f5c] hover:bg-[#eae3f7] font-bold text-[14px] px-5 py-2 rounded-btn transition-colors"
                  >
                    Override
                  </button>
                </div>
              ) : (
                <div className="text-xs text-[#5f4f8a] font-semibold">
                  Status: {latestSuggestion?.humanDecision || "No pending suggestions"}
                </div>
              )}
            </div>
          </div>

          {/* Right Column (Span 5): Actions */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-surface border border-border rounded-card p-6 shadow-sm space-y-5">
              <h2 className="text-[18px] font-[800] text-ink">
                Coordinator actions
              </h2>

              {/* Official Urgency */}
              <div className="space-y-1.5">
                <label className="block text-[14px] font-bold text-ink">
                  Official urgency
                </label>
                <select
                  value={officialUrgency}
                  onChange={(e) => setOfficialUrgency(e.target.value)}
                  className="w-full bg-surface border border-border-input rounded-btn px-4 py-3 text-ink text-[15px] font-semibold focus:border-primary"
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="CRITICAL">Critical</option>
                </select>
              </div>

              {/* Assign Verified Partner */}
              <div className="space-y-1.5">
                <label className="block text-[14px] font-bold text-ink">
                  Assign verified partner
                </label>
                <select
                  value={selectedPartnerId}
                  onChange={(e) => setSelectedPartnerId(e.target.value)}
                  className="w-full bg-surface border border-border-input rounded-btn px-4 py-3 text-ink text-[15px] font-semibold focus:border-primary"
                >
                  {partners.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.organisationName} ({p.serviceAreas.split(",")[0]}, {p.availabilityStatus.toLowerCase()})
                    </option>
                  ))}
                </select>
              </div>

              {/* Notes */}
              <div className="space-y-1.5">
                <label className="block text-[14px] font-bold text-ink">
                  Assignment dispatch instructions
                </label>
                <textarea
                  rows={2}
                  value={assignNotes}
                  onChange={(e) => setAssignNotes(e.target.value)}
                  placeholder="Optional field notes for partner team..."
                  className="w-full bg-surface border border-border-input rounded-btn p-3 text-ink text-[14px] focus:border-primary"
                />
              </div>

              {/* Verify and assign Button */}
              <button
                type="button"
                onClick={handleAssign}
                disabled={submittingAction}
                className="w-full bg-primary hover:bg-primary-deep text-on-primary font-bold text-[16px] py-3.5 rounded-btn shadow-btn transition-colors"
              >
                {submittingAction ? "Processing..." : "Verify and assign"}
              </button>

              {/* Action Buttons row */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReferModal(true)}
                  className="bg-surface border border-border text-ink hover:border-primary font-bold text-[14px] py-3 rounded-btn transition-colors text-center"
                >
                  Refer to authority
                </button>
                <button
                  type="button"
                  onClick={() => setShowCloseModal(true)}
                  className="bg-surface border border-border text-ink hover:border-primary font-bold text-[14px] py-3 rounded-btn transition-colors text-center"
                >
                  Close with outcome
                </button>
              </div>
            </div>

            {/* Audit / Policy Notice */}
            <div className="p-4 rounded-card bg-[#fff7e6] border border-[#e6cf9c] text-[#5b4710] text-[13px] leading-relaxed">
              Closing a case requires an outcome category and a note. Every change is saved to the audit log.
            </div>
          </div>
        </div>

        {/* ================= MODAL: REFER TO AUTHORITY ================= */}
        {showReferModal && (
          <div className="fixed inset-0 bg-ink/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-surface border border-border rounded-card p-6 max-w-lg w-full shadow-lg space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-[800] text-[20px] text-ink">Refer to Authority</h3>
                <button onClick={() => setShowReferModal(false)} className="text-muted hover:text-ink">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-ink">Authorized Authority</label>
                <select
                  value={referAuthority}
                  onChange={(e) => setReferAuthority(e.target.value)}
                  className="w-full bg-surface border border-border-input rounded-btn p-3 text-ink text-sm font-medium"
                >
                  <option value="Forest Department / ResQ Wildlife Transit Centre">Forest Department / ResQ Wildlife Transit Centre</option>
                  <option value="Municipal Corporation Veterinary Department">Municipal Corporation Veterinary Department (PMC / PCMC)</option>
                  <option value="SPCA / Police Animal Protection Desk">SPCA / Police Animal Protection Desk (Cruelty / Poisoning)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-ink">Referral Reason & Handoff Note</label>
                <textarea
                  rows={3}
                  value={referReason}
                  onChange={(e) => setReferReason(e.target.value)}
                  placeholder="Reason for handoff under Wildlife Protection Act / PCA Act..."
                  className="w-full bg-surface border border-border-input rounded-btn p-3 text-ink text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowReferModal(false)}
                  className="bg-surface border border-border text-ink font-bold px-5 py-2.5 rounded-btn text-sm"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleRefer}
                  disabled={submittingAction}
                  className="bg-primary hover:bg-primary-deep text-on-primary font-bold px-6 py-2.5 rounded-btn text-sm"
                >
                  Confirm Referral
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================= MODAL: CLOSE WITH OUTCOME ================= */}
        {showCloseModal && (
          <div className="fixed inset-0 bg-ink/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-surface border border-border rounded-card p-6 max-w-lg w-full shadow-lg space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-[800] text-[20px] text-ink">Close Case With Outcome</h3>
                <button onClick={() => setShowCloseModal(false)} className="text-muted hover:text-ink">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-ink">Outcome Category (Required)</label>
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
                <label className="block text-sm font-bold text-ink">Authorised Closure Note (Required, min 5 chars)</label>
                <textarea
                  rows={3}
                  value={outcomeNote}
                  onChange={(e) => setOutcomeNote(e.target.value)}
                  placeholder="Describe resolution details, medical care provided, or closure verification..."
                  className="w-full bg-surface border border-border-input rounded-btn p-3 text-ink text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCloseModal(false)}
                  className="bg-surface border border-border text-ink font-bold px-5 py-2.5 rounded-btn text-sm"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={submittingAction}
                  className="bg-primary hover:bg-primary-deep text-on-primary font-bold px-6 py-2.5 rounded-btn text-sm"
                >
                  Record Outcome & Close
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
