"use client";

import { useEffect, useState } from "react";
import { WorkforceStore } from "@/lib/db/store";
import { MockDeduction } from "@/lib/db/mockData";
import { TrendingDown, ShieldAlert, ArrowLeft, Heart, Inbox, HelpCircle } from "lucide-react";
import Link from "next/link";

export default function DeductHoursPage() {
  const [deductions, setDeductions] = useState<MockDeduction[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Dispute form states
  const [isDisputeOpen, setIsDisputeOpen] = useState(false);
  const [selectedDeductId, setSelectedDeductId] = useState<string | null>(null);
  const [disputeNote, setDisputeNote] = useState("");

  const refreshDeductions = (userId: string) => {
    const data = WorkforceStore.getDeductions(userId);
    data.sort((a, b) => b.date.localeCompare(a.date));
    setDeductions(data);
  };

  useEffect(() => {
    const user = WorkforceStore.getActiveUser();
    setCurrentUser(user);
    refreshDeductions(user.id);
  }, []);

  const handleDisputeOpen = (id: string) => {
    setSelectedDeductId(id);
    const existing = deductions.find(d => d.id === id);
    setDisputeNote(existing?.dispute_note || "");
    setIsDisputeOpen(true);
  };

  const handleDisputeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !selectedDeductId) return;

    WorkforceStore.disputeDeduction(selectedDeductId, disputeNote);
    refreshDeductions(currentUser.id);
    setIsDisputeOpen(false);
    setSelectedDeductId(null);
    setDisputeNote("");

    // Create notification for worker
    WorkforceStore.addNotification({
      user_id: currentUser.id,
      title: "Deduction Dispute Logged",
      message: `Your dispute for the check-in deduction has been sent to HR audit.`,
      is_read: false,
    });
  };

  // Calculations
  const totalDeductions = deductions.reduce((acc, d) => acc + (d.amount || 0), 0);
  const disputedCount = deductions.filter(d => d.dispute_status === "pending").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/dashboard/worker" className="p-2 rounded-lg bg-secondary hover:bg-secondary/80 border border-border-muted text-muted-foreground hover:text-foreground transition-all">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h2 className="text-base font-extrabold uppercase text-foreground">Deducted Hours & Penalties</h2>
          <p className="text-xs text-muted-foreground">Monitor equipment damage adjustments, late fees, unpaid break logs, and lodge union disputes.</p>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="premium-card p-5 flex items-center gap-4 bg-red-500/5">
          <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive">
            <TrendingDown className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
              Accumulated Penalties
            </span>
            <span className="text-xl font-extrabold text-foreground mt-0.5 block">
              €{totalDeductions.toFixed(2)}
            </span>
          </div>
        </div>

        <div className="premium-card p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-primary/10 border border-primary/20 text-primary">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
              Active Disputes In-Review
            </span>
            <span className="text-xl font-extrabold text-primary mt-0.5 block">
              {disputedCount} Actions
            </span>
          </div>
        </div>

        <div className="premium-card p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-secondary border border-border-muted text-muted-foreground">
            <HelpCircle className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
              Dispute Processing
            </span>
            <span className="text-xs font-extrabold text-foreground mt-1.5 block">
              SLA: 48 Business Hours
            </span>
          </div>
        </div>
      </div>

      {/* Deduction Ledger */}
      <div className="premium-card overflow-hidden">
        <span className="block p-5 text-[10px] font-bold text-muted-foreground uppercase tracking-widest border-b border-border-muted">
          Penalty & Charge Logs
        </span>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-secondary/45 text-muted-foreground border-b border-border-muted font-bold uppercase tracking-wider text-[10px]">
                <th className="p-4">Date</th>
                <th className="p-4">Charge Reason</th>
                <th className="p-4">Lost Hours</th>
                <th className="p-4">Amount Applied</th>
                <th className="p-4">Dispute Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-muted">
              {deductions.map((d) => (
                <tr key={d.id} className="hover:bg-secondary/20 transition-all font-medium">
                  <td className="p-4 font-bold text-foreground">{d.date}</td>
                  <td className="p-4">
                    <div className="font-bold text-foreground">{d.reason}</div>
                    {d.dispute_note && (
                      <p className="text-[9px] text-muted-foreground mt-0.5 truncate max-w-xs italic">
                        Note: "{d.dispute_note}"
                      </p>
                    )}
                  </td>
                  <td className="p-4 text-destructive">{d.hours > 0 ? `-${d.hours.toFixed(1)} h` : "-"}</td>
                  <td className="p-4 font-bold text-destructive">€{d.amount.toFixed(2)}</td>
                  <td className="p-4">
                    <span className={`inline-flex px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                      d.dispute_status === "resolved"
                        ? "bg-success/10 text-success"
                        : d.dispute_status === "pending"
                        ? "bg-warning/10 text-warning"
                        : d.dispute_status === "dismissed"
                        ? "bg-destructive/10 text-destructive"
                        : "bg-secondary text-muted-foreground"
                    }`}>
                      {d.dispute_status === "none" ? "Uncontested" : `Dispute ${d.dispute_status}`}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    {d.dispute_status === "none" && (
                      <button
                        onClick={() => handleDisputeOpen(d.id)}
                        className="px-2.5 py-1 rounded bg-secondary hover:bg-primary/10 text-muted-foreground hover:text-primary transition-all font-bold uppercase tracking-wider text-[9px] border border-border-muted"
                      >
                        Dispute Charge
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {deductions.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-muted-foreground">
                    <Inbox className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                    <span>No deductions mapped to your account. Great job!</span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dispute Modal */}
      {isDisputeOpen && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="premium-card max-w-md w-full p-6 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-border-muted mb-4">
              <h3 className="text-sm font-extrabold uppercase text-foreground">
                Lodge Deduction Dispute
              </h3>
              <button
                onClick={() => { setIsDisputeOpen(false); setSelectedDeductId(null); }}
                className="text-xs text-muted-foreground hover:text-foreground font-bold"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleDisputeSubmit} className="space-y-4">
              <div>
                <label className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                  HR Dispute Rationale
                </label>
                <textarea
                  required
                  rows={4}
                  value={disputeNote}
                  onChange={(e) => setDisputeNote(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 rounded bg-secondary border border-border-muted text-xs focus:outline-none focus:border-primary/50 text-foreground resize-none"
                  placeholder="Provide supporting logs, references, or explain why this charge was incorrectly registered..."
                />
              </div>

              <div className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/10 text-amber-500 flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <p className="text-[9px] font-medium leading-normal">
                  Filing a dispute registers a pending ticket with your manager and HR coordinator. Do not submit duplicate claims for the same day.
                </p>
              </div>

              <button
                type="submit"
                className="w-full mt-4 py-3 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-extrabold text-xs uppercase tracking-wider transition-all"
              >
                Submit Dispute Claim
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
