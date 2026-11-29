"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Check } from "lucide-react";

export default function TicketConfirmationPage() {
  const searchParams = useSearchParams();
  const ticketIdParam = searchParams.get("ticketId");

  const [ticketData, setTicketData] = useState<{
    caseId: string;
    category?: string;
    urgencyLevel?: string;
    locationText?: string;
    description?: string;
    createdAt?: string;
  } | null>(null);

  useEffect(() => {
    // Check session storage first
    const cached = sessionStorage.getItem("last_ticket");
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (parsed.caseId === ticketIdParam || !ticketIdParam) {
          setTicketData(parsed);
          return;
        }
      } catch (e) {
        // ignore
      }
    }

    if (ticketIdParam) {
      // Fallback: fetch from public track endpoint
      fetch(`/api/track/${ticketIdParam}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.ticket) {
            setTicketData({
              caseId: data.ticket.caseId,
              category: data.ticket.category,
              locationText: data.ticket.generalLocation,
              createdAt: data.ticket.createdAt,
            });
          }
        })
        .catch(() => {
          setTicketData({ caseId: ticketIdParam });
        });
    }
  }, [ticketIdParam]);

  const caseId = ticketData?.caseId || ticketIdParam || "TKT-61823";
  const category = ticketData?.category || "Animal";
  const priority = ticketData?.urgencyLevel || "Medium";
  const location = ticketData?.locationText || "Location recorded";
  const details = ticketData?.description || "Details recorded for coordinator triage.";

  const formattedDate = ticketData?.createdAt
    ? new Date(ticketData.createdAt).toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "numeric",
        hour12: true,
      })
    : new Date().toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "numeric",
        hour12: true,
      });

  return (
    <>
      <Navbar />

      <main className="flex-1 w-full max-w-[840px] mx-auto px-6 py-12 md:py-16">
        {/* Checkmark Badge */}
        <div className="w-14 h-14 rounded-full bg-success-tint flex items-center justify-center text-primary mb-6">
          <Check className="w-8 h-8 stroke-[3]" />
        </div>

        {/* Eyebrow & Headline */}
        <div className="text-primary font-bold text-[13px] uppercase tracking-[0.14em] mb-2">
          TICKET GENERATED
        </div>

        <h1 className="text-[36px] sm:text-[48px] md:text-[56px] font-[800] text-ink tracking-[-0.03em] leading-[1.08] mb-3">
          Rescue request submitted successfully
        </h1>

        <p className="text-muted text-[18px] md:text-[20px] leading-relaxed mb-8">
          Your details have been captured as a rescue request for review.
        </p>

        {/* Ticket Summary Card */}
        <div className="bg-surface-alt border border-border rounded-card p-6 sm:p-8 shadow-sm mb-6">
          <div className="flex items-center justify-between pb-5 border-b border-border">
            <span className="text-[13px] font-bold text-muted uppercase tracking-[0.1em]">
              TICKET / REQUEST ID
            </span>
            <span className="font-mono font-bold text-[22px] sm:text-[26px] text-primary-deep tracking-wide">
              {caseId}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-8 pt-6">
            <div>
              <div className="text-[12px] font-bold text-muted uppercase tracking-[0.08em] mb-1">
                ANIMAL TYPE
              </div>
              <div className="text-[17px] font-semibold text-ink capitalize">
                {category}
              </div>
            </div>

            <div>
              <div className="text-[12px] font-bold text-muted uppercase tracking-[0.08em] mb-1">
                PRIORITY
              </div>
              <div className="text-[17px] font-semibold text-ink capitalize">
                {priority.toLowerCase()}
              </div>
            </div>

            <div>
              <div className="text-[12px] font-bold text-muted uppercase tracking-[0.08em] mb-1">
                LOCATION
              </div>
              <div className="text-[17px] font-semibold text-ink">
                {location}
              </div>
            </div>

            <div>
              <div className="text-[12px] font-bold text-muted uppercase tracking-[0.08em] mb-1">
                SUBMITTED
              </div>
              <div className="text-[17px] font-semibold text-ink">
                {formattedDate}
              </div>
            </div>

            <div className="sm:col-span-2 pt-2">
              <div className="text-[12px] font-bold text-muted uppercase tracking-[0.08em] mb-1">
                SUBMITTED DETAILS
              </div>
              <div className="text-[16px] text-ink leading-relaxed">
                {details}
              </div>
            </div>
          </div>
        </div>

        {/* Disclaimer / Note */}
        <p className="text-[14px] text-muted leading-relaxed mb-8">
          Keep your ticket ID to check progress. A coordinator will review it; this does not guarantee an immediate rescue. For immediate danger, call your local animal-welfare authority.
        </p>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-4">
          <Link
            href="/"
            className="bg-surface border border-border text-ink hover:border-primary font-bold text-[16px] px-7 py-3.5 rounded-btn transition-colors"
          >
            Return to home
          </Link>

          <Link
            href={`/track?ticketId=${caseId}`}
            className="bg-primary hover:bg-primary-deep text-on-primary font-bold text-[16px] px-8 py-3.5 rounded-btn shadow-btn transition-colors"
          >
            Track this ticket
          </Link>
        </div>
      </main>

      <Footer />
    </>
  );
}
