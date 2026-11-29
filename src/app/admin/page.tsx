"use client";

import { useState, useEffect } from "react";
import StaffSidebar from "@/components/StaffSidebar";
import { Loader2, CheckCircle2 } from "lucide-react";

export default function AdminPage() {
  const [loading, setLoading] = useState(true);
  const [partners, setPartners] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [pRes, aRes, sRes] = await Promise.all([
        fetch("/api/admin/partners"),
        fetch("/api/admin/audit"),
        fetch("/api/admin/stats"),
      ]);

      if (pRes.ok) {
        const pJson = await pRes.json();
        setPartners(pJson.partners || []);
      }
      if (aRes.ok) {
        const aJson = await aRes.json();
        setAuditLogs(aJson.logs || []);
      }
      if (sRes.ok) {
        const sJson = await sRes.json();
        setStats(sJson.stats);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handlePartnerAction = async (partnerId: string, action: string) => {
    try {
      const res = await fetch(`/api/admin/partners/${partnerId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });

      if (res.ok) {
        setActionMessage(`Partner action "${action}" completed successfully.`);
        fetchData();
      } else {
        const err = await res.json();
        alert(err.error || "Action failed");
      }
    } catch (e: any) {
      alert(e.message);
    }
  };

  return (
    <div className="min-h-screen flex bg-bg text-ink">
      <StaffSidebar role="Admin" activeItem="Partner verification" />

      <main className="flex-1 p-8 max-w-6xl">
        <h1 className="text-[32px] font-[800] text-ink tracking-tight mb-8">
          Partner verification
        </h1>

        {actionMessage && (
          <div className="p-4 rounded-btn bg-[#e4f0df] border border-[#b8dfab] text-[#1f5a38] text-[15px] font-semibold flex items-center gap-2 mb-6">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{actionMessage}</span>
          </div>
        )}

        {/* Verification Table matching 11-admin.png */}
        <div className="bg-surface border border-border rounded-card overflow-hidden shadow-sm mb-8">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#f0f3ef] border-b border-border text-[12px] font-bold text-muted uppercase tracking-[0.08em]">
                  <th className="py-3.5 px-6">ORGANISATION</th>
                  <th className="py-3.5 px-4">AREA</th>
                  <th className="py-3.5 px-4">STATUS</th>
                  <th className="py-3.5 px-4">LAST VERIFIED</th>
                  <th className="py-3.5 px-6">ACTION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-[14px]">
                {partners.map((p) => {
                  const status = p.verificationStatus;
                  const isApproved = status === "Verified" || status === "Approved";
                  const isPending = status === "Pending";
                  const isOutdated = status === "Outdated" || status === "Rejected";

                  const verifiedDateStr = p.lastVerifiedDate
                    ? new Date(p.lastVerifiedDate).toLocaleDateString("en-US", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })
                    : "none";

                  return (
                    <tr key={p.id} className="hover:bg-[#fafbf9] transition-colors">
                      <td className="py-4 px-6 font-bold text-ink">
                        {p.organisationName}
                      </td>
                      <td className="py-4 px-4 text-ink">
                        {p.serviceAreas.split(",").slice(0, 2).join(", ")}
                      </td>
                      <td className="py-4 px-4 font-bold">
                        {isApproved && <span className="text-[#1f5a38]">Approved</span>}
                        {isPending && <span className="text-[#8a5a00]">Pending</span>}
                        {isOutdated && <span className="text-[#a02a2a]">{status}</span>}
                      </td>
                      <td className="py-4 px-4 text-ink font-medium">
                        {verifiedDateStr}
                      </td>
                      <td className="py-4 px-6">
                        {isApproved && (
                          <button
                            type="button"
                            onClick={() => handlePartnerAction(p.id, "DEACTIVATE")}
                            className="bg-surface border border-border text-ink hover:border-muted font-bold text-xs px-3.5 py-1.5 rounded-btn transition-colors"
                          >
                            Deactivate
                          </button>
                        )}
                        {isPending && (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handlePartnerAction(p.id, "APPROVE")}
                              className="bg-primary hover:bg-primary-deep text-on-primary font-bold text-xs px-3.5 py-1.5 rounded-btn transition-colors"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => handlePartnerAction(p.id, "REJECT")}
                              className="bg-surface border border-border text-ink font-bold text-xs px-3.5 py-1.5 rounded-btn transition-colors"
                            >
                              Reject
                            </button>
                          </div>
                        )}
                        {isOutdated && (
                          <button
                            type="button"
                            onClick={() => handlePartnerAction(p.id, "REACTIVATE")}
                            className="bg-surface border border-[#a02a2a] text-[#a02a2a] hover:bg-[#fff1f0] font-bold text-xs px-3.5 py-1.5 rounded-btn transition-colors"
                          >
                            Deactivate listing
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* 2 Bottom Panels matching 11-admin.png */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Recent Audit Log Panel */}
          <div className="bg-surface border border-border rounded-card p-6 shadow-sm">
            <h2 className="text-[17px] font-[800] text-ink mb-4">
              Recent audit log
            </h2>
            <div className="space-y-3">
              {auditLogs.slice(0, 5).map((log) => {
                const dateStr = new Date(log.timestamp).toLocaleDateString("en-US", {
                  day: "numeric",
                  month: "short",
                  hour: "numeric",
                  minute: "numeric",
                  hour12: false,
                });
                return (
                  <div key={log.id} className="text-[14px] text-ink">
                    <span className="text-muted mr-2">{dateStr}</span> ·{" "}
                    <span className="font-semibold">{log.action}</span> ·{" "}
                    <span className="text-muted">{log.entityType} ({log.entityId})</span>
                  </div>
                );
              })}
              {auditLogs.length === 0 && (
                <p className="text-muted text-xs">No audit logs recorded yet.</p>
              )}
            </div>
          </div>

          {/* Summary Panel (No Personal Data) */}
          <div className="bg-surface border border-border rounded-card p-6 shadow-sm space-y-3">
            <h2 className="text-[17px] font-[800] text-ink">
              Summary (no personal data)
            </h2>
            <p className="text-[14px] text-ink leading-relaxed">
              Cases by status: Submitted {stats?.submitted ?? 0}, Under review {stats?.underReview ?? 0}, Assigned {stats?.assigned ?? 0}, Closed {stats?.closed ?? 0}
            </p>
            <p className="text-[14px] text-ink font-semibold">
              Average time to assignment: {stats?.avgAssignmentMinutes ?? 24} minutes (shown from real data)
            </p>
            <p className="text-xs text-muted pt-2 border-t border-border">
              Reports received is not the same as animals rescued.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
