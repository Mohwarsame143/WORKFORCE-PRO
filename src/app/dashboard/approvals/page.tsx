"use client";

import { useEffect, useState } from "react";
import { WorkforceStore } from "@/lib/db/store";
import { Check, X, ShieldAlert, Clock, Inbox, Filter } from "lucide-react";

export default function ApprovalsPage() {
  const [approvals, setApprovals] = useState<any[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [filterType, setFilterType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("pending");

  const refreshApprovals = () => {
    const user = WorkforceStore.getActiveUser();
    setCurrentUser(user);

    const allApps = WorkforceStore.getApprovals();
    
    // Sort chronological: recent first
    allApps.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    setApprovals(allApps);
  };

  useEffect(() => {
    refreshApprovals();
  }, []);

  const handleAction = (id: string, status: 'approved' | 'rejected') => {
    WorkforceStore.updateApprovalStatus(id, status);
    refreshApprovals();
  };

  if (!currentUser) return null;

  const isManager = currentUser.role === "manager" || currentUser.role === "admin";

  // Filter list
  const filteredApps = approvals.filter(app => {
    // If not manager, only see personal approvals
    const matchesUser = isManager ? true : app.requester_id === currentUser.id;
    const matchesType = filterType === "all" || app.type === filterType;
    const matchesStatus = filterStatus === "all" || app.status === filterStatus;
    return matchesUser && matchesType && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-extrabold uppercase text-foreground">
            Approvals Queue Manager
          </h2>
          <p className="text-xs text-muted-foreground">
            {isManager
              ? "Approve or reject shifts swaps, holiday request dates, overtime logs, and expense reports."
              : "Monitor authorization progress for your submitted work requests."}
          </p>
        </div>
      </div>

      {/* Role access check */}
      {!isManager && (
        <div className="p-4 rounded-xl bg-primary/5 border border-primary/10 text-primary flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider">Worker View Active</h4>
            <p className="text-[10px] text-muted-foreground mt-0.5 leading-relaxed">
              This list filters exclusively to requests you have lodged. Switch simulator profiles at the header to test manager approval panels.
            </p>
          </div>
        </div>
      )}

      {/* Filter toolbar */}
      <div className="flex flex-wrap gap-3 p-4 rounded-xl bg-card border border-border-muted">
        <div>
          <label className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest mb-1">
            Request Type
          </label>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="block px-3 py-1.5 rounded bg-secondary border border-border-muted text-xs text-foreground focus:outline-none focus:border-primary/50"
          >
            <option value="all">All Request Types</option>
            <option value="holiday">Holiday/Sickness</option>
            <option value="shift_swap">Shift Swap</option>
            <option value="overtime">Overtime Claim</option>
            <option value="expense">Expense Claim</option>
          </select>
        </div>

        <div>
          <label className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest mb-1">
            Status Scope
          </label>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="block px-3 py-1.5 rounded bg-secondary border border-border-muted text-xs text-foreground focus:outline-none focus:border-primary/50"
          >
            <option value="pending">Pending Review</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="all">All Statuses</option>
          </select>
        </div>
      </div>

      {/* Approvals list table */}
      <div className="premium-card overflow-hidden">
        <span className="block p-5 text-[10px] font-bold text-muted-foreground uppercase tracking-widest border-b border-border-muted bg-secondary/15">
          Authorization Queue ({filteredApps.length} entries)
        </span>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-secondary/40 text-muted-foreground border-b border-border-muted font-bold uppercase tracking-wider text-[10px]">
                <th className="p-4">Timestamp</th>
                <th className="p-4">Crew Member</th>
                <th className="p-4">Category</th>
                <th className="p-4">Description Note</th>
                <th className="p-4 text-center">Status</th>
                {isManager && <th className="p-4 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-border-muted">
              {filteredApps.map((app) => (
                <tr key={app.id} className="hover:bg-secondary/20 transition-all font-medium">
                  <td className="p-4 text-muted-foreground">
                    {new Date(app.created_at).toLocaleDateString("it-IT", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                  </td>
                  <td className="p-4 font-bold text-foreground">{app.requester_name}</td>
                  <td className="p-4 uppercase text-primary font-bold text-[10px]">{app.type.replace("_", " ")}</td>
                  <td className="p-4 text-muted-foreground">{app.note}</td>
                  <td className="p-4 text-center">
                    <span className={`inline-flex px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                      app.status === "approved"
                        ? "bg-success/10 text-success"
                        : app.status === "rejected"
                        ? "bg-destructive/10 text-destructive"
                        : "bg-warning/10 text-warning"
                    }`}>
                      {app.status}
                    </span>
                  </td>
                  {isManager && (
                    <td className="p-4 text-right">
                      {app.status === "pending" ? (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleAction(app.id, "approved")}
                            className="p-1 rounded bg-success/15 hover:bg-success text-success hover:text-primary-foreground transition-all border border-success/25"
                            title="Approve request"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleAction(app.id, "rejected")}
                            className="p-1 rounded bg-destructive/15 hover:bg-destructive text-destructive hover:text-primary-foreground transition-all border border-destructive/25"
                            title="Reject request"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-[10px] text-muted-foreground">Logged</span>
                      )}
                    </td>
                  )}
                </tr>
              ))}
              {filteredApps.length === 0 && (
                <tr>
                  <td colSpan={isManager ? 6 : 5} className="p-8 text-center text-muted-foreground">
                    <Inbox className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                    <span>No authorization records in queue.</span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
