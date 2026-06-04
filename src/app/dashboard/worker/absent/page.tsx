"use client";

import { useEffect, useState } from "react";
import { WorkforceStore } from "@/lib/db/store";
import { MockAbsence } from "@/lib/db/mockData";
import { AlertCircle, ArrowLeft, ShieldAlert, Sparkles, PieChart as PieIcon, CheckCircle2, Inbox } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from "recharts";
import Link from "next/link";

export default function AbsentHoursPage() {
  const [absences, setAbsences] = useState<MockAbsence[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    const user = WorkforceStore.getActiveUser();
    setCurrentUser(user);
    const data = WorkforceStore.getAbsences(user.id);
    setAbsences(data);
  }, []);

  // Calculate hours (each absence date span * 8h)
  const getAbsenceHours = (abs: MockAbsence) => {
    const start = new Date(abs.start_date);
    const end = new Date(abs.end_date);
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    return days * 8; // 8 hours per day
  };

  const getAbsenceHoursByType = (type: string) => {
    return absences
      .filter(a => a.type === type && (a.status === "approved" || a.status === "pending"))
      .reduce((acc, a) => acc + getAbsenceHours(a), 0);
  };

  const sicknessHours = getAbsenceHoursByType("sickness");
  const vacationHours = getAbsenceHoursByType("vacation");
  const unpaidHours = getAbsenceHoursByType("unpaid_leave");
  const trainingHours = getAbsenceHoursByType("training");
  const familyHours = getAbsenceHoursByType("family_leave");

  const totalAbsentHours = sicknessHours + vacationHours + unpaidHours + trainingHours + familyHours;
  
  // Custom industrial compliance threshold (e.g. 100 hours max absence budget per contract cycle)
  const absenceThresholdLimit = 120; // 15 days
  const isThresholdExceeded = totalAbsentHours > absenceThresholdLimit;

  // Chart Data: Monthly breakdown
  const monthlyData = [
    {
      name: "Q1 2026",
      Sickness: 16, // sample historic logs
      Vacation: 24,
      Unpaid: 0,
      Training: 8,
      Family: 0,
    },
    {
      name: "Q2 2026",
      Sickness: sicknessHours,
      Vacation: vacationHours,
      Unpaid: unpaidHours,
      Training: trainingHours,
      Family: familyHours,
    }
  ];

  // Percentage breakdown calculation
  const total = totalAbsentHours || 1;
  const sicknessPercent = ((sicknessHours / total) * 100).toFixed(0);
  const vacationPercent = ((vacationHours / total) * 100).toFixed(0);
  const unpaidPercent = ((unpaidHours / total) * 100).toFixed(0);
  const trainingPercent = ((trainingHours / total) * 100).toFixed(0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/dashboard/worker" className="p-2 rounded-lg bg-secondary hover:bg-secondary/80 border border-border-muted text-muted-foreground hover:text-foreground transition-all">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h2 className="text-base font-extrabold uppercase text-foreground">Absence Analysis</h2>
          <p className="text-xs text-muted-foreground">Monitor your sickness limits, vacation logs, and contract compliance values.</p>
        </div>
      </div>

      {/* Threshold Alert Banner */}
      {isThresholdExceeded ? (
        <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive flex items-start gap-3 animate-pulse">
          <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider">Warning: Absence Threshold Breached</h4>
            <p className="text-[10px] text-destructive-foreground/80 mt-1 leading-relaxed">
              Your logged absences ({totalAbsentHours}h) exceed the corporate threshold budget limit ({absenceThresholdLimit}h). Sickness and vacation logs remain valid, but additional unpaid leaves may require union representative review.
            </p>
          </div>
        </div>
      ) : (
        <div className="p-4 rounded-xl bg-success/5 border border-success/15 text-success flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider">Compliance Status: Clear</h4>
            <p className="text-[10px] text-success/80 mt-1 leading-relaxed">
              Total absence ({totalAbsentHours}h) is within the standard safety limits. Accrued allowances are monitored.
            </p>
          </div>
        </div>
      )}

      {/* Breakdown Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Stacked Chart */}
        <div className="premium-card p-5 md:col-span-2">
          <span className="block text-[10px] font-bold text-muted-foreground uppercase tracking-widest pb-4 border-b border-border-muted mb-4">
            Absence Accumulation (Quarterly Stacked)
          </span>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#0c1020", borderColor: "rgba(245, 196, 83, 0.2)", borderRadius: "8px" }}
                />
                <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: 10 }} />
                <Bar dataKey="Sickness" stackId="a" fill="#f5c453" name="Sickness" />
                <Bar dataKey="Vacation" stackId="a" fill="#10b981" name="Vacation" />
                <Bar dataKey="Unpaid" stackId="a" fill="#ef4444" name="Unpaid Leave" />
                <Bar dataKey="Training" stackId="a" fill="#3b82f6" name="Training" />
                <Bar dataKey="Family" stackId="a" fill="#a855f7" name="Family" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Percentages Panel */}
        <div className="premium-card p-5 flex flex-col justify-between">
          <div>
            <span className="block text-[10px] font-bold text-muted-foreground uppercase tracking-widest pb-4 border-b border-border-muted mb-4">
              Category Breakdown
            </span>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-[10px] font-bold uppercase mb-1">
                  <span>Sickness</span>
                  <span>{sicknessPercent}%</span>
                </div>
                <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
                  <div className="h-full bg-warning" style={{ width: `${sicknessPercent}%` }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[10px] font-bold uppercase mb-1">
                  <span>Vacation</span>
                  <span>{vacationPercent}%</span>
                </div>
                <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
                  <div className="h-full bg-success" style={{ width: `${vacationPercent}%` }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[10px] font-bold uppercase mb-1">
                  <span>Unpaid Leave</span>
                  <span>{unpaidPercent}%</span>
                </div>
                <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
                  <div className="h-full bg-destructive" style={{ width: `${unpaidPercent}%` }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[10px] font-bold uppercase mb-1">
                  <span>Training Leave</span>
                  <span>{trainingPercent}%</span>
                </div>
                <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500" style={{ width: `${trainingPercent}%` }}></div>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-border-muted pt-4 mt-6 flex justify-between items-center text-[10px] font-bold text-muted-foreground uppercase">
            <span>Total Leave:</span>
            <span className="text-xs text-foreground font-black">{totalAbsentHours} Hours</span>
          </div>
        </div>
      </div>

      {/* Tabular summary */}
      <div className="premium-card overflow-hidden">
        <span className="block p-5 text-[10px] font-bold text-muted-foreground uppercase tracking-widest border-b border-border-muted">
          Detailed Absence Registry
        </span>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-secondary/45 text-muted-foreground border-b border-border-muted font-bold uppercase tracking-wider text-[10px]">
                <th className="p-4">Period</th>
                <th className="p-4">Type</th>
                <th className="p-4">Hours Booked</th>
                <th className="p-4">Equivalent Days</th>
                <th className="p-4">Documentation</th>
                <th className="p-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-muted">
              {absences.map((a) => {
                const hours = getAbsenceHours(a);
                return (
                  <tr key={a.id} className="hover:bg-secondary/20 transition-all font-medium">
                    <td className="p-4 font-bold text-foreground">
                      {a.start_date} to {a.end_date}
                    </td>
                    <td className="p-4 capitalize text-primary font-bold">{a.type.replace("_", " ")}</td>
                    <td className="p-4">{hours} h</td>
                    <td className="p-4">{(hours / 8).toFixed(1)} Days</td>
                    <td className="p-4 text-muted-foreground italic">
                      {a.certificate_url ? a.certificate_url : "None"}
                    </td>
                    <td className="p-4 text-right">
                      <span className={`inline-flex px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                        a.status === "approved" ? "bg-success/10 text-success" : a.status === "rejected" ? "bg-destructive/10 text-destructive" : "bg-warning/10 text-warning"
                      }`}>
                        {a.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {absences.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-muted-foreground">
                    No registered absences.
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
