"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Search, Loader2, AlertCircle } from "lucide-react";

const LIFECYCLE_STEPS = [
  { key: "SUBMITTED", label: "Submitted" },
  { key: "UNDER_REVIEW", label: "Under review" },
  { key: "VERIFIED", label: "Verified" },
  { key: "ASSIGNED", label: "Assigned" },
  { key: "IN_PROGRESS", label: "In progress" },
  { key: "RESOLVED", label: "Resolved" },
];

export default function TrackTicketPage() {
  const searchParams = useSearchParams();
  const ticketIdFromUrl = searchParams.get("ticketId") || "";

  const [ticketIdInput, setTicketIdInput] = useState(ticketIdFromUrl || "TKT-61823");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ticketData, setTicketData] = useState<any | null>(null);

  const fetchStatus = async (id: string) => {
    if (!id.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/track/${encodeURIComponent(id.trim())}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Rescue ticket not found. Please check the ticket ID.");
      }

      setTicketData(data.ticket);
    } catch (err: any) {
      setError(err.message || "Failed to find ticket.");
      setTicketData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (ticketIdFromUrl) {
      setTicketIdInput(ticketIdFromUrl);
      fetchStatus(ticketIdFromUrl);
    } else {
      // Default demo load to match screenshot 06-track-ticket
      fetchStatus("TKT-61823");
    }
  }, [ticketIdFromUrl]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchStatus(ticketIdInput);
  };

  const getStepIndex = (status: string) => {
    const s = status?.toUpperCase();
    if (s === "SUBMITTED") return 0;
    if (s === "UNDER_REVIEW") return 1;
    if (s === "VERIFIED") return 2;
    if (s === "ASSIGNED") return 3;
    if (s === "IN_PROGRESS") return 4;
    if (s === "RESOLVED" || s === "CLOSED") return 5;
    return 0;
  };

  const currentStepIndex = ticketData ? getStepIndex(ticketData.status) : 0;

  return (
    <>
      <Navbar />

      <main className="flex-1 w-full max-w-[840px] mx-auto px-6 py-12 md:py-16">
        <h1 className="text-[36px] sm:text-[46px] md:text-[52px] font-[800] text-ink tracking-[-0.03em] leading-[1.1] mb-8">
          Track your rescue ticket
        </h1>

        {/* Ticket ID search form */}
        <form onSubmit={handleSearch} className="mb-8">
          <label htmlFor="ticket-id" className="block font-bold text-[16px] text-ink mb-2">
            Ticket ID
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              id="ticket-id"
              type="text"
              value={ticketIdInput}
              onChange={(e) => setTicketIdInput(e.target.value)}
              placeholder="e.g. TKT-61823"
              className="flex-1 bg-surface border border-border-input rounded-btn px-4 py-3.5 text-ink text-[17px] font-mono font-medium focus:border-primary transition-colors"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-primary hover:bg-primary-deep disabled:opacity-75 text-on-primary font-bold text-[16px] px-8 py-3.5 rounded-btn shadow-btn transition-colors inline-flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Checking...</span>
                </>
              ) : (
                <span>Check status</span>
              )}
            </button>
          </div>
        </form>

        {/* Error message */}
        {error && (
          <div className="p-4 rounded-btn bg-[#fff1f0] border border-[#ffccc7] text-[#a8071a] text-[15px] flex items-center gap-3 mb-8">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* Status Card matching 06-track-ticket.png */}
        {ticketData && (
          <div className="bg-surface border border-border rounded-card p-6 sm:p-8 shadow-sm space-y-6">
            {/* Header: Status and Pill */}
            <div className="flex items-start justify-between flex-wrap gap-4">
              <div>
                <div className="text-[12px] font-bold text-muted uppercase tracking-[0.1em] mb-1">
                  CURRENT STATUS
                </div>
                <div className="text-[32px] font-[800] text-ink tracking-tight capitalize">
                  {ticketData.status.toLowerCase().replace(/_/g, " ")}
                </div>
              </div>

              <div className="bg-primary-tint text-primary-deep font-semibold text-[14px] px-4 py-1.5 rounded-full capitalize">
                {ticketData.category} · {ticketData.generalLocation}
              </div>
            </div>

            {/* Step Trail */}
            <div className="flex items-center flex-wrap gap-1.5 pt-2">
              {LIFECYCLE_STEPS.map((step, idx) => {
                const isPassedOrActive = idx <= currentStepIndex;
                return (
                  <div key={step.key} className="flex items-center gap-1.5">
                    <span
                      className={`text-[13px] font-semibold px-3 py-1 rounded-full transition-colors ${
                        isPassedOrActive
                          ? "bg-primary text-white"
                          : "bg-progress-off text-muted"
                      }`}
                    >
                      {step.label}
                    </span>
                    {idx < LIFECYCLE_STEPS.length - 1 && (
                      <span className="text-muted text-xs">›</span>
                    )}
                  </div>
                );
              })}
            </div>

            <hr className="border-border" />

            {/* Allowed Timeline */}
            <div className="space-y-3 pt-1">
              {ticketData.timeline && ticketData.timeline.length > 0 ? (
                ticketData.timeline.map((entry: any, i: number) => {
                  const dateStr = new Date(entry.timestamp).toLocaleDateString("en-US", {
                    day: "numeric",
                    month: "short",
                    hour: "numeric",
                    minute: "numeric",
                    hour12: true,
                  });
                  return (
                    <div key={i} className="grid grid-cols-1 sm:grid-cols-12 gap-2 text-[15px]">
                      <div className="sm:col-span-4 text-muted font-normal">
                        {dateStr}
                      </div>
                      <div className="sm:col-span-8 text-ink font-medium">
                        {entry.message}
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-muted text-[14px]">No history logged yet.</p>
              )}
            </div>

            {/* Next-step callout panel */}
            <div className="p-4 rounded-btn bg-[#f0f4f1] text-[#244d3b] text-[14px] leading-relaxed border border-[#dce3de]">
              {ticketData.nextStepMessage}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}
