"use client";

import { useEffect, useState } from "react";
import { WorkforceStore } from "@/lib/db/store";
import { MockAbsence } from "@/lib/db/mockData";
import { Calendar, Plus, Clock, CheckCircle2, AlertCircle, CalendarDays, Inbox } from "lucide-react";
import Link from "next/link";

export default function HolidayHoursPage() {
  const [vacations, setVacations] = useState<MockAbsence[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Form states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [note, setNote] = useState("");

  const refreshVacations = (userId: string) => {
    const data = WorkforceStore.getAbsences(userId).filter(a => a.type === "vacation");
    data.sort((a, b) => b.start_date.localeCompare(a.start_date));
    setVacations(data);
  };

  useEffect(() => {
    const user = WorkforceStore.getActiveUser();
    setCurrentUser(user);
    refreshVacations(user.id);
  }, []);

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !startDate || !endDate) return;

    // Add vacation absence request
    WorkforceStore.addAbsence({
      user_id: currentUser.id,
      type: "vacation",
      start_date: startDate,
      end_date: endDate,
      status: "pending",
    });

    refreshVacations(currentUser.id);
    setIsFormOpen(false);
    setStartDate("");
    setEndDate("");
    setNote("");

    // Notify
    WorkforceStore.addNotification({
      user_id: currentUser.id,
      title: "Holiday Request Submitted",
      message: `Your vacation request for ${startDate} to ${endDate} has been submitted for supervisor approval.`,
      is_read: false,
    });
  };

  const holidayAccrued = currentUser ? currentUser.holiday_accrued : 0;
  const holidayUsed = currentUser ? currentUser.holiday_used : 0;
  const holidayRemaining = Math.max(0, holidayAccrued - holidayUsed);

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-extrabold uppercase text-foreground">
            Holiday & Vacation Tracker
          </h2>
          <p className="text-xs text-muted-foreground">
            Track accrued vacation balances, book annual leaves, and review request statuses.
          </p>
        </div>
        <button
          onClick={() => setIsFormOpen(true)}
          className="w-full sm:w-auto px-4 py-2 rounded-lg bg-primary hover:bg-primary/95 text-primary-foreground text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md shadow-primary/10"
        >
          <Plus className="w-4 h-4" />
          <span>Request Holiday</span>
        </button>
      </div>

      {/* Holiday Balances Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="premium-card p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-primary/10 border border-primary/20 text-primary">
            <CalendarDays className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
              Total Accrued (Yearly)
            </span>
            <span className="text-xl font-extrabold text-foreground mt-0.5 block">
              {holidayAccrued.toFixed(1)} Hours
            </span>
            <span className="text-[9px] text-muted-foreground font-semibold">
              {(holidayAccrued / 8).toFixed(1)} working days
            </span>
          </div>
        </div>

        <div className="premium-card p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-secondary border border-border-muted text-muted-foreground">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
              Used Vacation
            </span>
            <span className="text-xl font-extrabold text-foreground mt-0.5 block">
              {holidayUsed.toFixed(1)} Hours
            </span>
            <span className="text-[9px] text-muted-foreground font-semibold">
              {(holidayUsed / 8).toFixed(1)} working days used
            </span>
          </div>
        </div>

        <div className="premium-card p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-success/10 border border-success/20 text-success">
            <CheckCircle2 className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
              Available Balance
            </span>
            <span className="text-xl font-extrabold text-success mt-0.5 block">
              {holidayRemaining.toFixed(1)} Hours
            </span>
            <span className="text-[9px] text-success/80 font-bold uppercase">
              {(holidayRemaining / 8).toFixed(1)} working days left
            </span>
          </div>
        </div>
      </div>

      {/* Holiday Requests Table */}
      <div className="premium-card overflow-hidden">
        <span className="block p-5 text-[10px] font-bold text-muted-foreground uppercase tracking-widest border-b border-border-muted">
          Vacation Leave History
        </span>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-secondary/45 text-muted-foreground border-b border-border-muted font-bold uppercase tracking-wider text-[10px]">
                <th className="p-4">Requested Range</th>
                <th className="p-4">Total Requested Hours</th>
                <th className="p-4">Working Days Count</th>
                <th className="p-4">Review Timeline</th>
                <th className="p-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-muted">
              {vacations.map((v) => {
                const start = new Date(v.start_date);
                const end = new Date(v.end_date);
                const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
                const hours = days * 8;
                return (
                  <tr key={v.id} className="hover:bg-secondary/20 transition-all font-medium">
                    <td className="p-4 font-bold text-foreground">
                      {v.start_date} to {v.end_date}
                    </td>
                    <td className="p-4 font-bold text-primary">{hours} Hours</td>
                    <td className="p-4">{days} Days</td>
                    <td className="p-4 text-muted-foreground">
                      {v.status === "pending" ? "Awaiting Supervisor Signature" : "Audit Complete"}
                    </td>
                    <td className="p-4 text-right">
                      <span className={`inline-flex px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                        v.status === "approved"
                          ? "bg-success/10 text-success"
                          : v.status === "rejected"
                          ? "bg-destructive/10 text-destructive"
                          : "bg-warning/10 text-warning"
                      }`}>
                        {v.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {vacations.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-muted-foreground">
                    No holiday requests submitted yet. Click "Request Holiday" to log a vacation period.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Holiday request form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="premium-card max-w-md w-full p-6 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-border-muted mb-4">
              <h3 className="text-sm font-extrabold uppercase text-foreground">
                Request Annual Leave / Vacation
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
                    Start Date
                  </label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 rounded bg-secondary border border-border-muted text-xs focus:outline-none focus:border-primary/50 text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                    End Date
                  </label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 rounded bg-secondary border border-border-muted text-xs focus:outline-none focus:border-primary/50 text-foreground"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                  Reason / Notes (Optional)
                </label>
                <textarea
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 rounded bg-secondary border border-border-muted text-xs focus:outline-none focus:border-primary/50 text-foreground resize-none"
                  placeholder="e.g. Summer vacation with family"
                />
              </div>

              <div className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/10 text-amber-500 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <p className="text-[9px] font-medium leading-normal">
                  Note: Vacation requests deduct from your remaining holiday hours balance ONLY upon final manager approval signature.
                </p>
              </div>

              <button
                type="submit"
                className="w-full mt-4 py-3 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-extrabold text-xs uppercase tracking-wider transition-all"
              >
                Submit Vacation Request
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
