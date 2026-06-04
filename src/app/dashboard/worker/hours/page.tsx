"use client";

import { useEffect, useState } from "react";
import { WorkforceStore } from "@/lib/db/store";
import { MockWorkHours } from "@/lib/db/mockData";
import { Clock, Download, ArrowLeft, ArrowUpRight, TrendingUp, Info } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from "recharts";
import Link from "next/link";

export default function MonthlyHoursPage() {
  const [workHours, setWorkHours] = useState<MockWorkHours[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    const user = WorkforceStore.getActiveUser();
    setCurrentUser(user);
    const data = WorkforceStore.getWorkHours(user.id);
    // Sort chronological (recent first for table, but old-to-new for chart)
    setWorkHours(data);
  }, []);

  const handleExportCSV = () => {
    if (!currentUser) return;
    let csv = "Date,Planned Hours,Actual Hours,Overtime Hours,Night Hours\n";
    workHours.forEach(h => {
      csv += `${h.date},${h.planned_hours},${h.actual_hours},${h.overtime_hours},${h.night_hours}\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `hours_report_${currentUser.full_name.replace(" ", "_")}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Calculations
  const totalPlanned = workHours.reduce((acc, h) => acc + h.planned_hours, 0);
  const totalActual = workHours.reduce((acc, h) => acc + h.actual_hours, 0);
  const totalOvertime = workHours.reduce((acc, h) => acc + h.overtime_hours, 0);
  const totalNight = workHours.reduce((acc, h) => acc + h.night_hours, 0);
  
  // Sort for table: recent first
  const tableLogs = [...workHours].sort((a, b) => b.date.localeCompare(a.date));

  // Chart data: chronological (oldest to newest)
  const chartData = [...workHours].sort((a, b) => a.date.localeCompare(b.date)).slice(-14);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/dashboard/worker" className="p-2 rounded-lg bg-secondary hover:bg-secondary/80 border border-border-muted text-muted-foreground hover:text-foreground transition-all">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h2 className="text-base font-extrabold uppercase text-foreground">Work Hours Drilldown</h2>
            <p className="text-xs text-muted-foreground">Compare daily shift durations, actual inputs, and overtime logs.</p>
          </div>
        </div>
        <button
          onClick={handleExportCSV}
          className="w-full sm:w-auto px-4 py-2 rounded-lg bg-primary hover:bg-primary/95 text-primary-foreground text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md shadow-primary/10"
        >
          <Download className="w-4 h-4" />
          <span>Export logs CSV</span>
        </button>
      </div>

      {/* Highlights Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="premium-card p-4">
          <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest block">Total Planned</span>
          <span className="text-lg font-black text-foreground block mt-1">{totalPlanned.toFixed(1)} h</span>
        </div>
        <div className="premium-card p-4">
          <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest block">Total Actual</span>
          <span className="text-lg font-black text-foreground block mt-1">{totalActual.toFixed(1)} h</span>
        </div>
        <div className="premium-card p-4">
          <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest block text-primary">Overtime Multiplier</span>
          <span className="text-lg font-black text-primary block mt-1">{totalOvertime.toFixed(1)} h</span>
        </div>
        <div className="premium-card p-4">
          <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest block">Night Hours Premium</span>
          <span className="text-lg font-black text-foreground block mt-1">{totalNight.toFixed(1)} h</span>
        </div>
      </div>

      {/* Hourly comparison chart */}
      <div className="premium-card p-5">
        <span className="block text-[10px] font-bold text-muted-foreground uppercase tracking-widest pb-4 border-b border-border-muted mb-4">
          Daily Log Comparison: Last 14 Days
        </span>
        <div className="h-64 w-full">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={9} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#0c1020", borderColor: "rgba(245, 196, 83, 0.2)", borderRadius: "8px" }}
                />
                <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: 10 }} />
                <Bar dataKey="planned_hours" fill="#3b82f6" name="Planned Hours" radius={[3, 3, 0, 0]} />
                <Bar dataKey="actual_hours" fill="#f5c453" name="Actual Hours" radius={[3, 3, 0, 0]} />
                <Bar dataKey="overtime_hours" fill="#10b981" name="Overtime" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-muted-foreground">
              No daily records found.
            </div>
          )}
        </div>
      </div>

      {/* Daily table log */}
      <div className="premium-card overflow-hidden">
        <span className="block p-5 text-[10px] font-bold text-muted-foreground uppercase tracking-widest border-b border-border-muted">
          Daily Shift Ledger
        </span>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-secondary/45 text-muted-foreground border-b border-border-muted font-bold uppercase tracking-wider text-[10px]">
                <th className="p-4">Date</th>
                <th className="p-4">Day</th>
                <th className="p-4">Planned Hours</th>
                <th className="p-4">Actual Hours</th>
                <th className="p-4">Overtime Hours</th>
                <th className="p-4">Night Shift Hours</th>
                <th className="p-4">Variance</th>
                <th className="p-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-muted">
              {tableLogs.map((h) => {
                const variance = h.actual_hours - h.planned_hours;
                const dateObj = new Date(h.date);
                const dayName = dateObj.toLocaleDateString("it-IT", { weekday: "long" });
                return (
                  <tr key={h.id} className="hover:bg-secondary/20 transition-all font-medium">
                    <td className="p-4 font-bold text-foreground">{h.date}</td>
                    <td className="p-4 capitalize text-muted-foreground">{dayName}</td>
                    <td className="p-4">{h.planned_hours.toFixed(1)} h</td>
                    <td className="p-4 font-semibold">
                      {h.actual_hours > 0 ? (
                        <span>{h.actual_hours.toFixed(1)} h</span>
                      ) : (
                        <span className="text-muted-foreground">0.0 h</span>
                      )}
                    </td>
                    <td className="p-4 text-primary">{h.overtime_hours > 0 ? `+${h.overtime_hours.toFixed(1)} h` : "-"}</td>
                    <td className="p-4">{h.night_hours > 0 ? `+${h.night_hours.toFixed(1)} h` : "-"}</td>
                    <td className="p-4">
                      {variance > 0 ? (
                        <span className="text-success font-bold">+{variance.toFixed(1)} h</span>
                      ) : variance < 0 ? (
                        <span className="text-destructive font-bold">{variance.toFixed(1)} h</span>
                      ) : (
                        <span className="text-muted-foreground">0.0 h</span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <span className={`inline-flex px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                        h.actual_hours > 0 ? "bg-success/10 text-success" : "bg-secondary text-muted-foreground"
                      }`}>
                        {h.actual_hours > 0 ? "Logged" : "Off Duty"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
