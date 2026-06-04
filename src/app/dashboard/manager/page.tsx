"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { WorkforceStore } from "@/lib/db/store";
import { MockUser, MockWorkHours, MockAbsence } from "@/lib/db/mockData";
import StatsCard from "@/components/shared/stats-card";
import { Users, Clock, ShieldCheck, Zap, Download, Calendar, CheckSquare, Inbox, Eye, ArrowRight, Sparkles, CalendarDays, CreditCard, FileSearch, ShieldAlert } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, PieChart, Pie, Cell } from "recharts";

export default function ManagerDashboard() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [teamUsers, setTeamUsers] = useState<MockUser[]>([]);
  const [teamHours, setTeamHours] = useState<MockWorkHours[]>([]);
  const [teamAbsences, setTeamAbsences] = useState<MockAbsence[]>([]);
  const [pendingApprovalsCount, setPendingApprovalsCount] = useState(0);

  const refreshManagerData = () => {
    const user = WorkforceStore.getActiveUser();
    setCurrentUser(user);

    // Managers oversee users in their company
    const usersList = WorkforceStore.getUsers().filter(u => u.company_id === user.company_id);
    setTeamUsers(usersList);

    // Aggregate work hours
    const hours = WorkforceStore.getAllWorkHours().filter(h => 
      usersList.some(u => u.id === h.user_id)
    );
    setTeamHours(hours);

    // Aggregate absences
    const abs = WorkforceStore.getAllAbsences().filter(a => 
      usersList.some(u => u.id === a.user_id)
    );
    setTeamAbsences(abs);

    // Approvals queue
    const apps = WorkforceStore.getApprovals().filter(a => a.status === "pending" && a.company_id === user.company_id);
    setPendingApprovalsCount(apps.length);
  };

  useEffect(() => {
    refreshManagerData();
  }, []);

  const handleExportTeamReport = () => {
    let csv = "Crew Member,Role,Hourly Rate,Salary (Net),Holiday Left (h),Sickness Days\n";
    teamUsers.forEach(u => {
      csv += `${u.full_name},${u.role},${u.hourly_rate},${u.salary_net},${u.holiday_accrued - u.holiday_used},${u.sickness_used}\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `team_workforce_report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Metrics
  const crewCount = teamUsers.length;
  const totalWorked = teamHours.reduce((acc, h) => acc + h.actual_hours, 0);
  const totalOvertime = teamHours.reduce((acc, h) => acc + h.overtime_hours, 0);

  // Group work hours by user for chart
  const userHoursData = teamUsers.map(u => {
    const uHours = teamHours.filter(h => h.user_id === u.id);
    return {
      name: u.full_name,
      Worked: uHours.reduce((acc, h) => acc + h.actual_hours, 0),
      Overtime: uHours.reduce((acc, h) => acc + h.overtime_hours, 0),
    };
  });

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 border border-primary/10 rounded-xl bg-gradient-to-r from-card to-secondary/35">
        <div>
          <h2 className="text-lg font-black uppercase text-foreground">
            Milano Industrial Team Overview
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Coordination dashboard for operations, timesheets, and expense sign-offs.
          </p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <Link
            href="/dashboard/approvals"
            className="flex-1 sm:flex-initial px-4 py-2 rounded-lg bg-primary hover:bg-primary/95 text-primary-foreground text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md shadow-primary/10"
          >
            <CheckSquare className="w-4 h-4" />
            <span>Approvals Queue ({pendingApprovalsCount})</span>
          </Link>
          <button
            onClick={handleExportTeamReport}
            className="flex-1 sm:flex-initial px-4 py-2 rounded-lg bg-secondary hover:bg-secondary/80 border border-border-muted text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV Report</span>
          </button>
        </div>
      </div>

      {/* Premium supervision tools */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          {
            label: "Payroll Audit",
            href: "/payroll-audit",
            description: "Detect payroll discrepancies and recover missed pay.",
            icon: FileSearch,
          },
          {
            label: "Attendance Audit",
            href: "/attendance-audit",
            description: "Review attendance exceptions and punch anomalies.",
            icon: CalendarDays,
          },
          {
            label: "Expiry Center",
            href: "/expiry-center",
            description: "Track certifications and permit expirations.",
            icon: ShieldAlert,
          },
          {
            label: "AI Assistant",
            href: "/ai-assistant",
            description: "Ask payroll and compliance questions instantly.",
            icon: Sparkles,
          },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-3xl border border-border p-5 bg-secondary/30 transition hover:border-primary/60 hover:bg-secondary/50"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-foreground">{item.label}</h3>
                <p className="mt-2 text-xs leading-5 text-muted-foreground">{item.description}</p>
              </div>
              <item.icon className="w-5 h-5 text-primary" />
            </div>
          </Link>
        ))}
      </div>

      {/* KPI stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Workforce Count"
          value={`${crewCount} Workers`}
          icon={Users}
          description="Active crew indexed in Milano unit"
        />
        <StatsCard
          title="Team Hours Logged"
          value={`${totalWorked.toFixed(1)} h`}
          icon={Clock}
          description="Total hours logged across company"
        />
        <StatsCard
          title="Overtime Accumulation"
          value={`${totalOvertime.toFixed(1)} h`}
          icon={Zap}
          description="Cumulative overtime hours logged"
        />
        <StatsCard
          title="Pending Approvals"
          value={`${pendingApprovalsCount} Requests`}
          icon={CheckSquare}
          description="Awaiting manager authorization"
        />
      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Team hours chart */}
        <div className="premium-card p-5 lg:col-span-2">
          <span className="block text-[10px] font-bold text-muted-foreground uppercase tracking-widest pb-4 border-b border-border-muted mb-4">
            Crew Work Hours (Cumulative)
          </span>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={userHoursData}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#0c1020", borderColor: "rgba(245, 196, 83, 0.2)", borderRadius: "8px" }}
                />
                <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: 10 }} />
                <Bar dataKey="Worked" fill="#f5c453" name="Logged Hours" radius={[3, 3, 0, 0]} />
                <Bar dataKey="Overtime" fill="#3b82f6" name="Overtime Hours" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Team Sickness & Vacations list */}
        <div className="premium-card p-5">
          <span className="block text-[10px] font-bold text-muted-foreground uppercase tracking-widest pb-4 border-b border-border-muted mb-4">
            Active Absences & Leaves
          </span>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {teamAbsences.filter(a => a.status === "approved" || a.status === "pending").map((a) => {
              const u = teamUsers.find(x => x.id === a.user_id);
              return (
                <div key={a.id} className="p-3 rounded-lg bg-secondary/35 border border-border-muted flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold block">{u?.full_name}</span>
                    <span className="text-[9px] text-muted-foreground capitalize">{a.type.replace("_", " ")}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-extrabold text-primary block">{a.start_date} to {a.end_date}</span>
                    <span className={`text-[8px] font-bold uppercase ${
                      a.status === "approved" ? "text-success" : "text-warning"
                    }`}>{a.status}</span>
                  </div>
                </div>
              );
            })}
            {teamAbsences.length === 0 && (
              <div className="py-8 text-center text-xs text-muted-foreground">
                No active absences.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Crew Ledger Table */}
      <div className="premium-card overflow-hidden">
        <span className="block p-5 text-[10px] font-bold text-muted-foreground uppercase tracking-widest border-b border-border-muted">
          Crew Roster Ledger
        </span>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-secondary/45 text-muted-foreground border-b border-border-muted font-bold uppercase tracking-wider text-[10px]">
                <th className="p-4">Name</th>
                <th className="p-4">Role</th>
                <th className="p-4">Email</th>
                <th className="p-4">Hourly Rate</th>
                <th className="p-4">Vacation Left</th>
                <th className="p-4">Sickness Days</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-muted">
              {teamUsers.map((u) => (
                <tr key={u.id} className="hover:bg-secondary/20 transition-all font-medium">
                  <td className="p-4 font-bold text-foreground">{u.full_name}</td>
                  <td className="p-4 capitalize text-muted-foreground">{u.role}</td>
                  <td className="p-4 font-mono">{u.email}</td>
                  <td className="p-4 text-primary font-bold">€{u.hourly_rate.toFixed(2)}/h</td>
                  <td className="p-4">{(u.holiday_accrued - u.holiday_used).toFixed(1)} h</td>
                  <td className="p-4 text-destructive">{u.sickness_used} Days</td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => alert(`Reviewing timesheets audit for: ${u.full_name}`)}
                      className="p-1.5 rounded bg-secondary hover:bg-primary/10 text-muted-foreground hover:text-primary transition-all border border-border-muted text-[10px] font-bold uppercase"
                    >
                      Audit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
