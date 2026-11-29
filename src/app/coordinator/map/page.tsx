"use client";

import { useState, useEffect } from "react";
import StaffSidebar from "@/components/StaffSidebar";
import { MapPin, Navigation, Info } from "lucide-react";

export default function CoordinatorMapView() {
  const [cases, setCases] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/cases")
      .then((res) => res.json())
      .then((data) => {
        if (data.cases) setCases(data.cases);
      });
  }, []);

  return (
    <div className="min-h-screen flex bg-bg text-ink">
      <StaffSidebar role="Coordinator" activeItem="Map view" />

      <main className="flex-1 p-8 max-w-6xl">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-[32px] font-[800] text-ink tracking-tight">
            Case Location Map (Approximate)
          </h1>
          <span className="bg-primary-tint text-primary-deep text-xs font-bold px-3 py-1 rounded-full">
            Future-Scope Module J1
          </span>
        </div>

        <div className="p-4 rounded-btn bg-[#f0f4f1] border border-[#dce3de] text-[#244d3b] text-sm flex items-center gap-2 mb-6">
          <Info className="w-5 h-5 shrink-0" />
          <span>
            Privacy rule: Public locations are approximated to the nearest sector or neighborhood. Exact residence coordinates are never plotted.
          </span>
        </div>

        {/* Interactive Map Visualizer */}
        <div className="bg-surface border border-border rounded-card p-6 shadow-sm">
          <div className="w-full h-[420px] rounded-[16px] bg-[#e8eee9] border border-[#ccd6cf] relative overflow-hidden flex items-center justify-center">
            {/* Map Grid / Illustration */}
            <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#244d3b_1px,transparent_1px)] [background-size:16px_16px]" />

            <div className="text-center z-10 max-w-md p-6 bg-surface/90 backdrop-blur rounded-card border border-border shadow">
              <Navigation className="w-10 h-10 text-primary mx-auto mb-3 animate-pulse" />
              <h3 className="font-bold text-lg text-ink">Pune Active Incident Map</h3>
              <p className="text-muted text-sm mt-1 mb-4">
                {cases.length} cases currently mapped across Aundh, Baner, Pashan, and Bopodi clusters.
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {cases.slice(0, 6).map((c) => (
                  <span
                    key={c.caseId}
                    className="inline-flex items-center gap-1 bg-surface border border-border px-2.5 py-1 rounded-full text-xs font-mono font-bold text-primary-deep"
                  >
                    <MapPin className="w-3 h-3 text-[#a02a2a]" />
                    <span>{c.caseId}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
