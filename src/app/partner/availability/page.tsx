"use client";

import { useState, useEffect } from "react";
import StaffSidebar from "@/components/StaffSidebar";
import { CheckCircle2, Clock } from "lucide-react";

export default function PartnerAvailabilityPage() {
  const [status, setStatus] = useState<"AVAILABLE" | "BUSY" | "OFFLINE">("AVAILABLE");
  const [capacity, setCapacity] = useState<number>(5);
  const [savedMessage, setSavedMessage] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string>("");

  useEffect(() => {
    fetch("/api/partner/cases")
      .then((res) => res.json())
      .then((data) => {
        if (data.partner) {
          setStatus(data.partner.availabilityStatus || "AVAILABLE");
          setCapacity(data.partner.capacity || 5);
          if (data.partner.availabilityUpdated) {
            setLastUpdated(new Date(data.partner.availabilityUpdated).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
          }
        }
      });
  }, []);

  const handleSave = async () => {
    const res = await fetch("/api/partner/availability", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, capacity }),
    });

    if (res.ok) {
      setSavedMessage(true);
      setLastUpdated(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
      setTimeout(() => setSavedMessage(false), 3000);
    }
  };

  return (
    <div className="min-h-screen flex bg-bg text-ink">
      <StaffSidebar role="Partner" activeItem="My availability" />

      <main className="flex-1 p-8 max-w-3xl">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-[32px] font-[800] text-ink tracking-tight">
            Live Dispatch Availability
          </h1>
          <span className="bg-primary-tint text-primary-deep text-xs font-bold px-3 py-1 rounded-full">
            Future-Scope Module J2
          </span>
        </div>
        <p className="text-muted text-sm mb-8">
          Update your organization&apos;s active field ambulance status and capacity in real time.
        </p>

        {savedMessage && (
          <div className="p-4 rounded-btn bg-[#e4f0df] text-[#1f5a38] text-sm font-bold flex items-center gap-2 mb-6">
            <CheckCircle2 className="w-5 h-5" />
            <span>Availability settings updated and broadcast to coordinators.</span>
          </div>
        )}

        <div className="bg-surface border border-border rounded-card p-6 space-y-6 shadow-sm">
          <div className="space-y-2">
            <label className="block text-sm font-bold text-ink">
              Current Duty Status
            </label>
            <div className="grid grid-cols-3 gap-3">
              {(["AVAILABLE", "BUSY", "OFFLINE"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatus(s)}
                  className={`py-3.5 px-4 rounded-btn border text-sm font-bold capitalize transition-all ${
                    status === s
                      ? s === "AVAILABLE"
                        ? "bg-[#e4f0df] border-[#244d3b] text-[#1f5a38]"
                        : s === "BUSY"
                        ? "bg-[#fdecc8] border-[#8a5a00] text-[#5b4710]"
                        : "bg-[#f5f5f5] border-[#a02a2a] text-[#a02a2a]"
                      : "bg-surface border-border-input text-ink"
                  }`}
                >
                  {s.toLowerCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-bold text-ink">
              Simultaneous Active Case Capacity
            </label>
            <input
              type="number"
              min={1}
              max={20}
              value={capacity}
              onChange={(e) => setCapacity(parseInt(e.target.value) || 1)}
              className="w-full bg-surface border border-border-input rounded-btn px-4 py-3 text-ink text-sm font-medium focus:border-primary"
            />
            <p className="text-xs text-muted">
              Hint used by coordinators to avoid overwhelming your team.
            </p>
          </div>

          {lastUpdated && (
            <div className="flex items-center gap-1.5 text-xs text-muted">
              <Clock className="w-4 h-4" />
              <span>Last updated today at {lastUpdated}</span>
            </div>
          )}

          <div className="pt-2">
            <button
              type="button"
              onClick={handleSave}
              className="bg-primary hover:bg-primary-deep text-on-primary font-bold text-sm px-6 py-3 rounded-btn shadow-btn transition-colors"
            >
              Save Availability Status
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
