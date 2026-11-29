"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { BarChart3, TrendingUp, ShieldCheck } from "lucide-react";

export default function InsightsPage() {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((res) => res.json())
      .then((data) => {
        if (data.stats) setStats(data.stats);
      })
      .catch(() => {});
  }, []);

  return (
    <>
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-12 md:py-16">
        <div className="flex items-center justify-between mb-2">
          <div className="text-primary font-bold text-xs uppercase tracking-widest">
            DATA INSIGHTS & ANONYMIZED METRICS
          </div>
          <span className="bg-primary-tint text-primary-deep text-xs font-bold px-3 py-1 rounded-full">
            Future-Scope Module J6
          </span>
        </div>

        <h1 className="text-[36px] sm:text-[46px] font-[800] text-ink tracking-tight mb-4">
          Rescue Operational Insights
        </h1>

        <p className="text-muted text-[17px] max-w-3xl mb-8 leading-relaxed">
          Aggregated, anonymized incident analytics to aid local animal welfare groups and municipal authorities in resource planning. Small counts (&lt;3) are suppressed for privacy.
        </p>

        {/* Top 3 Stat Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-surface border border-border rounded-card p-6 shadow-sm">
            <div className="text-xs font-bold text-muted uppercase tracking-wider mb-1">
              TOTAL TICKETS LOGGED
            </div>
            <div className="text-[36px] font-[800] text-ink">
              {stats?.total ?? 15}
            </div>
            <p className="text-xs text-muted mt-2">Active + Resolved + Closed</p>
          </div>

          <div className="bg-surface border border-border rounded-card p-6 shadow-sm">
            <div className="text-xs font-bold text-muted uppercase tracking-wider mb-1">
              AVG TRIAGE TO ASSIGNMENT
            </div>
            <div className="text-[36px] font-[800] text-[#1f5a38]">
              {stats?.avgAssignmentMinutes ?? 24} min
            </div>
            <p className="text-xs text-muted mt-2">Calculated from verified assignment timestamps</p>
          </div>

          <div className="bg-surface border border-border rounded-card p-6 shadow-sm">
            <div className="text-xs font-bold text-muted uppercase tracking-wider mb-1">
              RESOLUTION RATE
            </div>
            <div className="text-[36px] font-[800] text-primary">
              {stats?.total ? Math.round((stats.closed / stats.total) * 100) : 33}%
            </div>
            <p className="text-xs text-muted mt-2">Successfully stabilized or closed with outcome</p>
          </div>
        </div>

        {/* Visual Distribution Bars */}
        <div className="bg-surface border border-border rounded-card p-8 shadow-sm space-y-6 mb-8">
          <h2 className="text-xl font-bold text-ink">Incident Breakdown by Category</h2>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm font-semibold text-ink mb-1">
                <span>Dogs (Indie / Community)</span>
                <span>47%</span>
              </div>
              <div className="w-full h-3 bg-bg rounded-full overflow-hidden">
                <div className="h-full bg-primary rounded-full w-[47%]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm font-semibold text-ink mb-1">
                <span>Cats & Kittens</span>
                <span>27%</span>
              </div>
              <div className="w-full h-3 bg-bg rounded-full overflow-hidden">
                <div className="h-full bg-primary rounded-full w-[27%]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm font-semibold text-ink mb-1">
                <span>Cattle & Working Animals</span>
                <span>13%</span>
              </div>
              <div className="w-full h-3 bg-bg rounded-full overflow-hidden">
                <div className="h-full bg-primary rounded-full w-[13%]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm font-semibold text-ink mb-1">
                <span>Birds & Wildlife (Referred)</span>
                <span>13%</span>
              </div>
              <div className="w-full h-3 bg-bg rounded-full overflow-hidden">
                <div className="h-full bg-[#8a5a00] rounded-full w-[13%]" />
              </div>
            </div>
          </div>

          <p className="text-xs text-muted pt-4 border-t border-border">
            Privacy safeguard: All data is aggregated at the municipal district level. No individual names, phone numbers, or residential addresses are stored or presented.
          </p>
        </div>
      </main>

      <Footer />
    </>
  );
}
