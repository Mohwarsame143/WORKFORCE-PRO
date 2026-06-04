"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { WorkforceStore } from "@/lib/db/store";
import { MockUser, MockWorkHours, MockAbsence, MockPayroll, MockShift, MockDocument } from "@/lib/db/mockData";
import StatsCard from "@/components/shared/stats-card";
import {
  Clock,
  Zap,
  Coins,
  Calendar,
  AlertTriangle,
  FileText,
  Clock3,
  CalendarCheck,
  CheckCircle2,
  FileSpreadsheet,
  ArrowRight,
  TrendingUp,
  Inbox,
  ShieldCheck,
  Sparkles,
  CreditCard,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell
} from "recharts";

export default function WorkerDashboard() {
  const [user, setUser] = useState<MockUser | null>(null);
  const [workHours, setWorkHours] = useState<MockWorkHours[]>([]);
  const [absences, setAbsences] = useState<MockAbsence[]>([]);
  const [payrolls, setPayrolls] = useState<MockPayroll[]>([]);
  const [shifts, setShifts] = useState<MockShift[]>([]);
  const [docs, setDocs] = useState<MockDocument[]>([]);
  const [approvals, setApprovals] = useState<any[]>([]);

  useEffect(() => {
    const active = WorkforceStore.getActiveUser();
    setUser(active);

    const hours = WorkforceStore.getWorkHours(active.id);
    setWorkHours(hours);

    const abs = WorkforceStore.getAbsences(active.id);
    setAbsences(abs);

    const pays = WorkforceStore.getPayrolls(active.id);
    setPayrolls(pays);

    const s = WorkforceStore.getShifts(active.id);
    setShifts(s);

    const d = WorkforceStore.getDocuments().filter(doc => doc.user_id === active.id || doc.permission_level === "worker");
    setDocs(d.slice(0, 3));

    const apps = WorkforceStore.getApprovals().filter(a => a.requester_id === active.id);
    setApprovals(apps.slice(0, 3));
  }, []);

  if (!user) return null;

  // Metric calculations
  const totalWorkedHours = workHours.reduce((acc, h) => acc + Number(h.actual_hours), 0);
  const totalOvertimeHours = workHours.reduce((acc, h) => acc + Number(h.overtime_hours), 0);
  
  // Earnings = (actual - overtime)*rate + overtime*rate*1.5 + night_hours*rate*0.2
  const baseRate = user.hourly_rate;
  const regularWorkedHours = workHours.reduce((acc, h) => acc + (Number(h.actual_hours) - Number(h.overtime_hours)), 0);
  const regularEarnings = regularWorkedHours * baseRate;
  const overtimeEarnings = totalOvertimeHours * baseRate * 1.5;
  const nightEarnings = workHours.reduce((acc, h) => acc + Number(h.night_hours), 0) * baseRate * 0.25; // 25% premium
  const calculatedEarnings = regularEarnings + overtimeEarnings + nightEarnings;

  const holidayRemaining = user.holiday_accrued - user.holiday_used;

  // Chart 1: Planned vs Actual Hours (Last 7 days)
  const last7DaysData = workHours.slice(-7).map(w => {
    const dateObj = new Date(w.date);
    const label = dateObj.toLocaleDateString("it-IT", { weekday: "short" });
    return {
      name: label,
      Planned: w.planned_hours,
      Actual: w.actual_hours,
      Overtime: w.overtime_hours,
    };
  });

  // Chart 2: Payroll Trends (Last 6 entries)
  const payrollTrendData = payrolls.slice(-6).map(p => {
    return {
      month: p.month,
      Net: p.net_salary,
      Gross: p.gross_salary,
      Overtime: p.overtime_pay,
    };
  });

  // Chart 3: Absence Breakdown
  const absenceData = [
    { name: "Sickness", value: absences.filter(a => a.type === "sickness").length * 8, color: "#f5c453" },
    { name: "Vacation", value: absences.filter(a => a.type === "vacation").length * 8, color: "#10b981" },
    { name: "Unpaid Leave", value: absences.filter(a => a.type === "unpaid_leave").length * 8, color: "#ef4444" },
    { name: "Training", value: absences.filter(a => a.type === "training").length * 8, color: "#3b82f6" },
  ].filter(item => item.value > 0);

  // Fallback if no absences
  const displayAbsenceData = absenceData.length > 0 ? absenceData : [
    { name: "Accrued", value: user.holiday_accrued, color: "#10b981" },
    { name: "Used", value: user.holiday_used, color: "#f5c453" },
  ];

  // Upcoming shifts
  const todayStr = new Date().toISOString().split("T")[0];
  const upcomingShifts = shifts
    .filter(s => s.date >= todayStr)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 2);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 border border-primary/10 rounded-xl bg-gradient-to-r from-card to-secondary/35">
        <div>
          <h2 className="text-lg font-black uppercase text-foreground">
            Ciao, {user.full_name}!
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Milano Plant • Shift Coordinator • Regular rate: €{user.hourly_rate.toFixed(2)}/h
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/scheduler"
            className="px-4 py-2 rounded-lg bg-primary hover:bg-primary/95 text-primary-foreground text-xs font-bold transition-all shadow-md shadow-primary/15 uppercase tracking-wider flex items-center gap-1.5"
          >
            <CalendarCheck className="w-4 h-4" />
            <span>Shift Swap Request</span>
          </Link>
          <Link
            href="/dashboard/worker/holiday"
            className="px-4 py-2 rounded-lg bg-secondary hover:bg-secondary/80 border border-border-muted text-xs font-bold transition-all uppercase tracking-wider"
          >
            Request Sickness / Vacation
          </Link>
        </div>
      </div>

      {/* Premium module shortcuts */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          {
            label: "Clock-In Center",
            href: "/clock-in",
            description: "Fast check-in and live time capture for every shift.",
            icon: Clock3,
          },
          {
            label: "AI Assistant",
            href: "/ai-assistant",
            description: "Ask payroll and attendance questions in natural language.",
            icon: Sparkles,
          },
          {
            label: "Attendance Audit",
            href: "/attendance-audit",
            description: "Review clock-in exceptions and missing punches.",
            icon: CalendarCheck,
          },
          {
            label: "Financial Health",
            href: "/financial-health",
            description: "See payroll spend, overtime risk and budget health.",
            icon: CreditCard,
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

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Worked Hours"
          value={`${totalWorkedHours.toFixed(1)} h`}
          icon={Clock}
          description="Total hours logged this month"
          trend={{ value: "+8.4%", isPositive: true }}
        />
        <StatsCard
          title="Overtime Logged"
          value={`${totalOvertimeHours.toFixed(1)} h`}
          icon={Zap}
          description="Overtime pay (1.5x multiplier)"
          trend={{ value: "+2.5h", isPositive: true }}
        />
        <StatsCard
          title="Estimated Monthly Earnings"
          value={`€${calculatedEarnings.toLocaleString("it-IT", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          icon={Coins}
          description="Regular rate + OT + Night shift"
          trend={{ value: "Based on active logs", isPositive: true }}
        />
        <StatsCard
          title="Remaining Holiday"
          value={`${holidayRemaining.toFixed(1)} h`}
          icon={Calendar}
          description={`${(holidayRemaining / 8).toFixed(1)} days available`}
          trend={{ value: `${user.holiday_used}h used`, isPositive: false }}
        />
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Planned vs Actual hours chart */}
        <div className="premium-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between pb-4 border-b border-border-muted mb-4">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
              Planned vs Actual Hours (Last 7 Days)
            </span>
            <Link href="/dashboard/worker/hours" className="text-[10px] font-bold text-primary flex items-center gap-1 hover:underline">
              <span>Drilldown</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="h-64 w-full">
            {last7DaysData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={last7DaysData}>
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#0c1020", borderColor: "rgba(245, 196, 83, 0.2)", borderRadius: "8px" }}
                    labelStyle={{ color: "#f8fafc", fontWeight: "bold" }}
                  />
                  <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: 10 }} />
                  <Bar dataKey="Planned" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Actual" fill="#f5c453" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Overtime" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-muted-foreground">
                No recent shift data logged.
              </div>
            )}
          </div>
        </div>

        {/* Holiday Balance & Absence Breakdown (Pie chart) */}
        <div className="premium-card p-5">
          <div className="flex items-center justify-between pb-4 border-b border-border-muted mb-4">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
              Absence Hour Breakdown
            </span>
            <Link href="/dashboard/worker/absent" className="text-[10px] font-bold text-primary flex items-center gap-1 hover:underline">
              <span>View History</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="h-48 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={displayAbsenceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {displayAbsenceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: "#0c1020", borderColor: "rgba(245, 196, 83, 0.2)", borderRadius: "8px" }}
                  itemStyle={{ fontSize: 10 }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-4">
            {displayAbsenceData.map((item) => (
              <div key={item.name} className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }}></span>
                <span className="text-[10px] font-semibold text-muted-foreground truncate">
                  {item.name}: {item.value}h
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Payroll Area Chart */}
      <div className="premium-card p-5">
        <div className="flex items-center justify-between pb-4 border-b border-border-muted mb-4">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
            Net Salary Comparison (Last 6 Months)
          </span>
          <Link href="/dashboard/worker/busta-paga" className="text-[10px] font-bold text-primary flex items-center gap-1 hover:underline">
            <span>Paycheck Archive</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="h-60 w-full">
          {payrollTrendData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={payrollTrendData}>
                <defs>
                  <linearGradient id="colorNet" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f5c453" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#f5c453" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#0c1020", borderColor: "rgba(245, 196, 83, 0.2)", borderRadius: "8px" }}
                />
                <Area type="monotone" dataKey="Net" stroke="#f5c453" fillOpacity={1} fill="url(#colorNet)" strokeWidth={2} name="Net (€)" />
                <Area type="monotone" dataKey="Gross" stroke="#3b82f6" fillOpacity={0} strokeWidth={1} name="Gross (€)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-muted-foreground">
              No recent pay slips uploaded.
            </div>
          )}
        </div>
      </div>

      {/* Operational Widgets Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Upcoming shifts card */}
        <div className="premium-card p-5">
          <span className="block text-[10px] font-bold text-muted-foreground uppercase tracking-widest pb-4 border-b border-border-muted mb-4">
            Upcoming Shifts
          </span>
          {upcomingShifts.length > 0 ? (
            <div className="space-y-3.5">
              {upcomingShifts.map((shift) => (
                <div key={shift.id} className="p-3 rounded-lg bg-secondary/35 border border-border-muted flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold block text-foreground">
                      {new Date(shift.date).toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "short" })}
                    </span>
                    <span className="text-[10px] text-muted-foreground font-semibold uppercase">
                      Role: {shift.role_required}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary/10 text-primary font-extrabold text-[10px]">
                      <Clock3 className="w-3 h-3" />
                      {shift.start_time} - {shift.end_time}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-6 flex flex-col items-center justify-center gap-2 text-center">
              <Inbox className="w-8 h-8 text-muted-foreground" />
              <p className="text-[10px] text-muted-foreground font-bold uppercase">No upcoming shifts registered.</p>
            </div>
          )}
        </div>

        {/* Pending approvals widget */}
        <div className="premium-card p-5">
          <span className="block text-[10px] font-bold text-muted-foreground uppercase tracking-widest pb-4 border-b border-border-muted mb-4">
            Approval Tracking
          </span>
          {approvals.length > 0 ? (
            <div className="space-y-3">
              {approvals.map((app) => (
                <div key={app.id} className="p-3 rounded-lg bg-secondary/35 border border-border-muted flex items-center justify-between">
                  <div className="overflow-hidden">
                    <span className="text-xs font-bold block truncate text-foreground">
                      {app.note}
                    </span>
                    <span className="text-[9px] text-muted-foreground capitalize font-bold">
                      Type: {app.type.replace("_", " ")}
                    </span>
                  </div>
                  <div>
                    <span
                      className={`inline-flex px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                        app.status === "approved"
                          ? "bg-success/10 text-success"
                          : app.status === "rejected"
                          ? "bg-destructive/10 text-destructive"
                          : "bg-warning/10 text-warning"
                      }`}
                    >
                      {app.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-6 flex flex-col items-center justify-center gap-2 text-center">
              <CheckCircle2 className="w-8 h-8 text-success" />
              <p className="text-[10px] text-muted-foreground font-bold uppercase">All requests resolved.</p>
            </div>
          )}
        </div>

        {/* Recent documents widget */}
        <div className="premium-card p-5">
          <span className="block text-[10px] font-bold text-muted-foreground uppercase tracking-widest pb-4 border-b border-border-muted mb-4">
            Recent Documents
          </span>
          {docs.length > 0 ? (
            <div className="space-y-3.5">
              {docs.map((doc) => (
                <div key={doc.id} className="p-3 rounded-lg bg-secondary/35 border border-border-muted flex items-center justify-between">
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <FileText className="w-4 h-4 text-primary shrink-0" />
                    <div className="overflow-hidden">
                      <span className="text-xs font-bold block truncate text-foreground">
                        {doc.name}
                      </span>
                      <span className="text-[9px] text-muted-foreground capitalize font-semibold">
                        Type: {doc.type.replace("_", " ")}
                      </span>
                    </div>
                  </div>
                  <div>
                    <a
                      href="#"
                      onClick={(e) => e.preventDefault()}
                      className="p-1.5 rounded-lg bg-secondary hover:bg-secondary-foreground/10 text-muted-foreground hover:text-foreground"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-6 flex flex-col items-center justify-center gap-2 text-center">
              <FileSpreadsheet className="w-8 h-8 text-muted-foreground" />
              <p className="text-[10px] text-muted-foreground font-bold uppercase">No documents found.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
