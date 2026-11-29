"use client";

import { Suspense, useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import StaffSidebar from "@/components/StaffSidebar";
import { Loader2 } from "lucide-react";

function CoordinatorContent() {
  const searchParams = useSearchParams();
  const duplicatesFilter = searchParams.get("duplicates") === "true";

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [priorityFilter, setPriorityFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const fetchCases = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      if (priorityFilter !== "ALL") params.set("priority", priorityFilter);
      if (searchQuery) params.set("search", searchQuery);
      if (duplicatesFilter) params.set("duplicates", "true");

      const res = await fetch(`/api/cases?${params.toString()}`);
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCases();
  }, [statusFilter, priorityFilter, duplicatesFilter]);

  const stats = data?.stats || { new: 0, underReview: 0, assigned: 0, closed: 0, duplicates: 0 };
  const cases = data?.cases || [];

  return (
    <div className="min-h-screen flex bg-bg text-ink">
      <StaffSidebar role="Coordinator" activeItem={duplicatesFilter ? "Duplicates" : "Cases"} duplicateCount={stats.duplicates} />

      <main className="flex-1 p-8 max-w-6xl overflow-x-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-[32px] font-[800] text-ink tracking-tight">
            Incoming cases
          </h1>
          <span className="text-[14px] text-muted">
            Page 1 of 1
          </span>
        </div>

        {/* 4 Stat Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-surface border border-border rounded-card p-5 shadow-sm">
            <div className="text-[12px] font-bold text-muted uppercase tracking-[0.1em] mb-1">
              NEW
            </div>
            <div className="text-[36px] font-[800] text-ink leading-tight">
              {stats.new}
            </div>
          </div>

          <div className="bg-surface border border-border rounded-card p-5 shadow-sm">
            <div className="text-[12px] font-bold text-muted uppercase tracking-[0.1em] mb-1">
              UNDER REVIEW
            </div>
            <div className="text-[36px] font-[800] text-ink leading-tight">
              {stats.underReview}
            </div>
          </div>

          <div className="bg-surface border border-border rounded-card p-5 shadow-sm">
            <div className="text-[12px] font-bold text-muted uppercase tracking-[0.1em] mb-1">
              ASSIGNED
            </div>
            <div className="text-[36px] font-[800] text-ink leading-tight">
              {stats.assigned}
            </div>
          </div>

          <div className="bg-surface border border-border rounded-card p-5 shadow-sm">
            <div className="text-[12px] font-bold text-muted uppercase tracking-[0.1em] mb-1">
              CLOSED
            </div>
            <div className="text-[36px] font-[800] text-ink leading-tight">
              {stats.closed}
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-surface border border-border rounded-card p-3 mb-6 flex flex-col sm:flex-row gap-3 shadow-sm">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-surface border border-border-input rounded-btn px-3 py-2 text-[14px] font-medium text-ink focus:border-primary"
          >
            <option value="ALL">Status: All</option>
            <option value="SUBMITTED">Submitted</option>
            <option value="UNDER_REVIEW">Under review</option>
            <option value="VERIFIED">Verified</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="IN_PROGRESS">In progress</option>
            <option value="REFERRED">Referred</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CLOSED">Closed</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="bg-surface border border-border-input rounded-btn px-3 py-2 text-[14px] font-medium text-ink focus:border-primary"
          >
            <option value="ALL">Priority: All</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="CRITICAL">Critical</option>
          </select>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchCases();
            }}
            className="flex-1"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ticket or area..."
              className="w-full bg-surface border border-border-input rounded-btn px-4 py-2 text-[14px] text-ink focus:border-primary"
            />
          </form>
        </div>

        {/* Table */}
        <div className="bg-surface border border-border rounded-card overflow-hidden shadow-sm">
          {loading ? (
            <div className="p-12 flex justify-center text-muted">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : cases.length === 0 ? (
            <div className="p-12 text-center text-muted text-[15px]">
              No matching rescue cases found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#f0f3ef] border-b border-border text-[12px] font-bold text-muted uppercase tracking-[0.08em]">
                    <th className="py-3.5 px-5">TICKET</th>
                    <th className="py-3.5 px-4">ANIMAL</th>
                    <th className="py-3.5 px-4">LOCATION</th>
                    <th className="py-3.5 px-4">PRIORITY</th>
                    <th className="py-3.5 px-4">STATUS</th>
                    <th className="py-3.5 px-5">FLAGS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-[14px]">
                  {cases.map((c: any) => {
                    const priority = c.officialUrgency || c.urgencyLevel || "MEDIUM";
                    const isHigh = priority === "HIGH" || priority === "CRITICAL";
                    const isMed = priority === "MEDIUM";

                    const isWildlife = c.category === "wildlife";
                    const isDuplicate = !!c.possibleDuplicateOf;

                    return (
                      <tr key={c.id} className="hover:bg-[#fafbf9] transition-colors">
                        <td className="py-4 px-5 font-mono font-bold">
                          <Link
                            href={`/coordinator/cases/${c.caseId}`}
                            className="text-primary-deep hover:underline"
                          >
                            {c.caseId}
                          </Link>
                        </td>
                        <td className="py-4 px-4 capitalize font-medium text-ink">
                          {c.category}
                        </td>
                        <td className="py-4 px-4 text-ink max-w-[240px] truncate" title={c.locationText}>
                          {c.locationText}
                        </td>
                        <td className="py-4 px-4 font-bold">
                          <span
                            className={
                              isHigh
                                ? "text-[#a02a2a]"
                                : isMed
                                ? "text-[#8a5a00]"
                                : "text-[#2f6b4a]"
                            }
                          >
                            {priority.charAt(0) + priority.slice(1).toLowerCase()}
                          </span>
                        </td>
                        <td className="py-4 px-4 capitalize text-ink">
                          {c.status.toLowerCase().replace(/_/g, " ")}
                        </td>
                        <td className="py-4 px-5">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {isDuplicate && (
                              <span className="bg-[#fdecc8] text-[#5b4710] font-bold text-[11px] px-2.5 py-0.5 rounded-full">
                                Possible duplicate
                              </span>
                            )}
                            {isWildlife && (
                              <span className="bg-[#eaf1ed] text-[#1f5a38] font-bold text-[11px] px-2.5 py-0.5 rounded-full">
                                Wildlife: refer
                              </span>
                            )}
                            {c.urgencyHints && c.urgencyHints.includes("heavy_bleeding") && (
                              <span className="text-muted text-xs">Bleeding</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default function CoordinatorDashboard() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-bg"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>}>
      <CoordinatorContent />
    </Suspense>
  );
}
