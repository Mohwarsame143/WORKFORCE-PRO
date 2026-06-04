"use client";

import { useEffect, useState } from "react";
import { WorkforceStore } from "@/lib/db/store";
import { MockOvertimeRequest, MockUser } from "@/lib/db/mockData";
import { Zap, Clock, Plus, Inbox, ShieldAlert, CheckCircle2 } from "lucide-react";

export default function OvertimeTrackerPage() {
  const [requests, setRequests] = useState<MockOvertimeRequest[]>([]);
  const [currentUser, setCurrentUser] = useState<MockUser | null>(null);

  // Form states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [date, setDate] = useState("");
  const [hours, setHours] = useState("1.5");
  const [reason, setReason] = useState("");

  const refreshRequests = (userId: string) => {
    const data = WorkforceStore.getOvertimeRequests(userId);
    data.sort((a, b) => b.date.localeCompare(a.date));
    setRequests(data);
  };

  useEffect(() => {
    const user = WorkforceStore.getActiveUser();
    setCurrentUser(user);
    refreshRequests(user.id);
  }, []);

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !date || !hours) return;

    WorkforceStore.addOvertimeRequest({
      user_id: currentUser.id,
      user_name: currentUser.full_name,
      date,
      hours: parseFloat(hours) || 0,
      reason,
    });

    refreshRequests(currentUser.id);
    setIsFormOpen(false);
    setDate("");
    setHours("1.5");
    setReason("");

    // Notify
    WorkforceStore.addNotification({
      user_id: currentUser.id,
      title: "Overtime Request Filed",
      message: `Your request for ${hours}h overtime on ${date} is pending approval.`,
      is_read: false,
    });
  };

  if (!currentUser) return null;

  // Auto-calculated stats based on Giovanni's seed logs
  // Giovanni Rossi has actual hours > 8 on several days
  const workLogs = WorkforceStore.getWorkHours(currentUser.id);
  const autoCalculatedOtDays = workLogs.filter(w => w.actual_hours > 8).length;
  const autoCalculatedOtHours = workLogs.reduce((acc, w) => acc + (w.actual_hours > 8 ? (w.actual_hours - 8) : 0), 0);

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-extrabold uppercase text-foreground">
            Overtime Tracker
          </h2>
          <p className="text-xs text-muted-foreground">
            Review automatically calculated shift thresholds (beyond 8h/day) and register overtime claims.
          </p>
        </div>
        <button
          onClick={() => setIsFormOpen(true)}
          className="w-full sm:w-auto px-4 py-2 rounded-lg bg-primary hover:bg-primary/95 text-primary-foreground text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md shadow-primary/10"
        >
          <Plus className="w-4 h-4" />
          <span>Claim Overtime</span>
        </button>
      </div>

      {/* Auto-calc info banner */}
      <div className="p-4 rounded-xl bg-primary/5 border border-primary/15 text-primary flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 animate-pulse" />
        <div>
          <h4 className="text-xs font-black uppercase tracking-wider">Automated Overtime Detection (CCNL Rule)</h4>
          <p className="text-[10px] text-muted-foreground mt-1 leading-relaxed">
            The platform automatically processes check-in records. Any actual work exceeding 8 hours per calendar day or 40 hours per calendar week triggers a 1.5x overtime multiplier category. Sickness or holiday hours are excluded from cumulative overtime pools.
          </p>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="premium-card p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-primary/10 border border-primary/20 text-primary">
            <Zap className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
              Auto-Detected Overtime
            </span>
            <span className="text-xl font-extrabold text-foreground mt-0.5 block">
              {autoCalculatedOtHours.toFixed(1)} Hours
            </span>
            <span className="text-[9px] text-muted-foreground font-semibold">
              Across {autoCalculatedOtDays} detected days
            </span>
          </div>
        </div>

        <div className="premium-card p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-success/10 border border-success/20 text-success">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
              Approved Claims (This Cycle)
            </span>
            <span className="text-xl font-extrabold text-success mt-0.5 block">
              {requests.filter(r => r.status === "approved").reduce((acc, r) => acc + r.hours, 0).toFixed(1)} Hours
            </span>
          </div>
        </div>

        <div className="premium-card p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-secondary border border-border-muted text-muted-foreground">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
              Overtime Base Rate Multiplier
            </span>
            <span className="text-sm font-extrabold text-foreground mt-1.5 block">
              1.5x Hourly Rate (€{(currentUser.hourly_rate * 1.5).toFixed(2)}/h)
            </span>
          </div>
        </div>
      </div>

      {/* Claim History List */}
      <div className="premium-card overflow-hidden">
        <span className="block p-5 text-[10px] font-bold text-muted-foreground uppercase tracking-widest border-b border-border-muted">
          Overtime Claims Log
        </span>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-secondary/45 text-muted-foreground border-b border-border-muted font-bold uppercase tracking-wider text-[10px]">
                <th className="p-4">Date</th>
                <th className="p-4">Hours Claimed</th>
                <th className="p-4">Overtime Pay Estimate</th>
                <th className="p-4">Reason Details</th>
                <th className="p-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-muted">
              {requests.map((r) => (
                <tr key={r.id} className="hover:bg-secondary/20 transition-all font-medium">
                  <td className="p-4 font-bold text-foreground">{r.date}</td>
                  <td className="p-4 font-bold text-primary">+{r.hours.toFixed(1)} Hours</td>
                  <td className="p-4">€{(r.hours * currentUser.hourly_rate * 1.5).toFixed(2)}</td>
                  <td className="p-4 text-muted-foreground">{r.reason}</td>
                  <td className="p-4 text-right">
                    <span className={`inline-flex px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                      r.status === "approved"
                        ? "bg-success/10 text-success"
                        : r.status === "rejected"
                        ? "bg-destructive/10 text-destructive"
                        : "bg-warning/10 text-warning"
                    }`}>
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
              {requests.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-muted-foreground">
                    <Inbox className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                    <span>No overtime claims registered yet.</span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Claim Overtime Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="premium-card max-w-md w-full p-6 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-border-muted mb-4">
              <h3 className="text-sm font-extrabold uppercase text-foreground">
                Lodge Overtime Claim
              </h3>
              <button
                onClick={() => setIsFormOpen(false)}
                className="text-xs text-muted-foreground hover:text-foreground font-bold"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleRequestSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                    Date of Overtime
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 rounded bg-secondary border border-border-muted text-xs focus:outline-none focus:border-primary/50 text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                    Overtime Hours
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    required
                    value={hours}
                    onChange={(e) => setHours(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 rounded bg-secondary border border-border-muted text-xs focus:outline-none focus:border-primary/50 text-foreground"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                  Reason for Overtime
                </label>
                <textarea
                  required
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 rounded bg-secondary border border-border-muted text-xs focus:outline-none focus:border-primary/50 text-foreground resize-none"
                  placeholder="Explain why the shift required additional working hours (e.g. assembly line machinery logs backlog)..."
                />
              </div>

              <button
                type="submit"
                className="w-full mt-4 py-3 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-extrabold text-xs uppercase tracking-wider transition-all"
              >
                Submit Overtime Claim
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
