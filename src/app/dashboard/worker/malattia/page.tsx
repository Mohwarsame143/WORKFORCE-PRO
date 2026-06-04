"use client";

import { useEffect, useState } from "react";
import { WorkforceStore } from "@/lib/db/store";
import { MockAbsence } from "@/lib/db/mockData";
import { HeartPulse, Plus, Calendar as CalendarIcon, Upload, CheckCircle2, ShieldAlert, Sparkles, Inbox } from "lucide-react";

export default function MalattiaPage() {
  const [sicknesses, setSicknesses] = useState<MockAbsence[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  
  // Form states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [certUploaded, setCertUploaded] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const refreshSickness = (userId: string) => {
    const data = WorkforceStore.getAbsences(userId).filter(a => a.type === "sickness");
    data.sort((a, b) => b.start_date.localeCompare(a.start_date));
    setSicknesses(data);
  };

  useEffect(() => {
    const user = WorkforceStore.getActiveUser();
    setCurrentUser(user);
    refreshSickness(user.id);
  }, []);

  const handleSicknessSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !startDate || !endDate) return;

    // Save absence
    WorkforceStore.addAbsence({
      user_id: currentUser.id,
      type: "sickness",
      start_date: startDate,
      end_date: endDate,
      certificate_url: certUploaded ? "med_cert_signed.pdf" : undefined,
      status: "pending",
    });

    refreshSickness(currentUser.id);
    setIsFormOpen(false);
    setStartDate("");
    setEndDate("");
    setCertUploaded(false);

    // Notify
    WorkforceStore.addNotification({
      user_id: currentUser.id,
      title: "Sickness Period Submitted",
      message: `Your medical absence from ${startDate} to ${endDate} is pending manager review.`,
      is_read: false,
    });
  };

  const handleUploadSimulate = () => {
    setIsUploading(true);
    setTimeout(() => {
      setIsUploading(false);
      setCertUploaded(true);
    }, 1500);
  };

  // Paid sickness limit calculations (e.g. 15 days standard)
  const sicknessPaidLimit = 15; // days per year
  const sicknessUsed = currentUser ? currentUser.sickness_used : 0;
  const sicknessRemaining = Math.max(0, sicknessPaidLimit - sicknessUsed);

  // Generate calendar days for the current month (June 2026)
  const generateJuneCalendar = () => {
    const days = [];
    // June 1st 2026 is a Monday. 30 days.
    const sicknessDays = new Set<string>();
    
    sicknesses.forEach(s => {
      if (s.status === "approved" || s.status === "pending") {
        let current = new Date(s.start_date);
        const end = new Date(s.end_date);
        while (current <= end) {
          sicknessDays.add(current.toISOString().split("T")[0]);
          current.setDate(current.getDate() + 1);
        }
      }
    });

    for (let d = 1; d <= 30; d++) {
      const dateStr = `2026-06-${d.toString().padStart(2, '0')}`;
      const isSickness = sicknessDays.has(dateStr);
      days.push({ dayNum: d, dateStr, isSickness });
    }
    return days;
  };

  const calendarDays = generateJuneCalendar();

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-extrabold uppercase text-foreground">
            Malattia (Sickness Tracking)
          </h2>
          <p className="text-xs text-muted-foreground">
            Submit medical notes, track remaining paid sickness allowance, and audit active calendar schedules.
          </p>
        </div>
        <button
          onClick={() => setIsFormOpen(true)}
          className="w-full sm:w-auto px-4 py-2 rounded-lg bg-primary hover:bg-primary/95 text-primary-foreground text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md shadow-primary/10"
        >
          <Plus className="w-4 h-4" />
          <span>Submit Sickness Log</span>
        </button>
      </div>

      {/* Sickness Balances Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="premium-card p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-primary/10 border border-primary/20 text-primary">
            <HeartPulse className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
              Sickness Days Used
            </span>
            <span className="text-xl font-extrabold text-foreground mt-0.5 block">
              {sicknessUsed} Days
            </span>
          </div>
        </div>

        <div className="premium-card p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-success/10 border border-success/20 text-success">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
              Paid Days Remaining
            </span>
            <span className="text-xl font-extrabold text-success mt-0.5 block">
              {sicknessRemaining} Days
            </span>
          </div>
        </div>

        <div className="premium-card p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-secondary border border-border-muted text-muted-foreground">
            <CalendarIcon className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
              Sickness Policy Tier
            </span>
            <span className="text-xs font-extrabold text-foreground mt-1.5 block">
              Italian CCNL Compliant
            </span>
          </div>
        </div>
      </div>

      {/* Main Body Grid: Sickness log & calendar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sickness History Logs */}
        <div className="premium-card p-5 lg:col-span-2 flex flex-col">
          <span className="block text-[10px] font-bold text-muted-foreground uppercase tracking-widest pb-4 border-b border-border-muted mb-4">
            Recent Sickness Absences
          </span>
          <div className="flex-1 overflow-y-auto max-h-[360px] space-y-3">
            {sicknesses.map((s) => (
              <div key={s.id} className="p-4 rounded-xl bg-secondary/35 border border-border-muted flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-foreground">
                      {new Date(s.start_date).toLocaleDateString("it-IT", { day: "numeric", month: "short", year: "numeric" })} - {new Date(s.end_date).toLocaleDateString("it-IT", { day: "numeric", month: "short", year: "numeric" })}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[8px] font-extrabold uppercase ${
                      s.status === "approved" ? "bg-success/10 text-success" : s.status === "rejected" ? "bg-destructive/10 text-destructive" : "bg-warning/10 text-warning"
                    }`}>
                      {s.status}
                    </span>
                  </div>
                  <div className="text-[10px] text-muted-foreground mt-1">
                    Duration: {Math.ceil((new Date(s.end_date).getTime() - new Date(s.start_date).getTime()) / (1000 * 60 * 60 * 24)) + 1} Sickness Days
                  </div>
                </div>
                {s.certificate_url && (
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-primary">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Certificate Attached</span>
                  </div>
                )}
              </div>
            ))}
            {sicknesses.length === 0 && (
              <div className="py-12 flex flex-col items-center justify-center gap-2 text-center text-muted-foreground">
                <Inbox className="w-10 h-10" />
                <p className="text-xs font-bold uppercase">No medical leave history logged.</p>
              </div>
            )}
          </div>
        </div>

        {/* June 2026 Calendar view */}
        <div className="premium-card p-5">
          <div className="flex items-center justify-between pb-4 border-b border-border-muted mb-4">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
              Absence Heatmap: June 2026
            </span>
            <span className="text-[9px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded uppercase">
              Live
            </span>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center font-bold text-[9px] uppercase tracking-wider text-muted-foreground mb-2">
            <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
          </div>

          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day) => (
              <div
                key={day.dayNum}
                className={`aspect-square flex items-center justify-center rounded-lg border text-xs font-extrabold transition-all ${
                  day.isSickness
                    ? "bg-primary border-primary text-primary-foreground shadow-md shadow-primary/10"
                    : "bg-secondary/40 border-border-muted hover:border-primary/20 text-muted-foreground hover:text-foreground"
                }`}
                title={day.isSickness ? "Sickness period booked" : "No sickness booked"}
              >
                {day.dayNum}
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2 mt-4 text-[10px] text-muted-foreground font-semibold">
            <span className="w-3 h-3 rounded bg-primary shrink-0"></span>
            <span>Highlighted indicates registered Sickness periods</span>
          </div>
        </div>
      </div>

      {/* Request Sickness Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="premium-card max-w-md w-full p-6 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-border-muted mb-4">
              <h3 className="text-sm font-extrabold uppercase text-foreground">
                Submit Medical Sickness Note
              </h3>
              <button
                onClick={() => setIsFormOpen(false)}
                className="text-xs text-muted-foreground hover:text-foreground font-bold"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleSicknessSubmit} className="space-y-4">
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

              {/* Certificate File Attachment block */}
              <div>
                <label className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest mb-1.5">
                  Doctor Medical Certificate (PDF/Image)
                </label>
                <div className="border border-dashed border-border-muted rounded-xl p-5 text-center flex flex-col items-center justify-center gap-3 bg-secondary/20">
                  <HeartPulse className="w-6 h-6 text-primary animate-pulse" />
                  <div>
                    <p className="text-[11px] font-bold text-foreground">INPS Medical Rota ID</p>
                    <p className="text-[9px] text-muted-foreground mt-0.5">Attach the protocol certificate issued by the family physician.</p>
                  </div>
                  
                  <button
                    type="button"
                    onClick={handleUploadSimulate}
                    disabled={isUploading}
                    className="px-3.5 py-1.5 rounded-lg bg-card hover:bg-secondary border border-primary/20 text-[9px] font-extrabold text-primary uppercase tracking-wider flex items-center gap-1.5 transition-all disabled:opacity-50"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    {isUploading ? "Uploading..." : (certUploaded ? "Certificate Attached!" : "Upload Certificate")}
                  </button>

                  {certUploaded && (
                    <span className="text-[9px] text-success font-semibold">
                      ✓ med_cert_signed.pdf successfully attached to request.
                    </span>
                  )}
                </div>
              </div>

              <button
                type="submit"
                className="w-full mt-4 py-3 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-extrabold text-xs uppercase tracking-wider transition-all"
              >
                Submit Sickness Notification
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
