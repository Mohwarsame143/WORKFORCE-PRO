import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  FileSearch,
  Layers,
  ShieldCheck,
  ShieldAlert,
  Sparkles,
  TrendingUp,
} from "lucide-react";

export type EnterpriseModuleKey =
  | "payroll-audit"
  | "overtime"
  | "holidays"
  | "financial-health"
  | "ai-assistant"
  | "attendance-audit"
  | "clock-in"
  | "expiry-center";

interface EnterpriseModuleDefinition {
  title: string;
  description: string;
  highlight: string;
  overviewBullets: string[];
  stats: { label: string; value: string }[];
  icon: typeof ShieldCheck;
  actionLabel: string;
  actionHref: string;
}

const MODULES: Record<EnterpriseModuleKey, EnterpriseModuleDefinition> = {
  "payroll-audit": {
    title: "Payroll Audit Hub",
    description:
      "Comprehensive payroll reconciliation for overtime, premiums, deductions and attendance irregularities across the enterprise.",
    highlight: "Automated payroll inspection with mismatch detection and recovery guidance.",
    overviewBullets: [
      "Compare payroll with timesheets, attendance records and expense logs.",
      "Flag unpaid overtime, missing premiums and suspicious deductions.",
      "Deliver regulatory-ready audit summaries for HR, payroll and compliance teams.",
    ],
    stats: [
      { label: "Estimated recoverable pay", value: "€14,560" },
      { label: "Audit findings", value: "23 discrepancies" },
      { label: "High-risk claims", value: "8 cases" },
    ],
    icon: FileSearch,
    actionLabel: "Launch payroll audit",
    actionHref: "/payroll-audit",
  },
  overtime: {
    title: "Overtime Intelligence",
    description:
      "Manage overtime demand, approvals and budget exposure with real-time trends and cost center insights.",
    highlight: "Reduce overtime overruns while keeping labor capacity transparent and compliant.",
    overviewBullets: [
      "Track overtime per worker, team and project in one premium dashboard.",
      "Surface unscheduled spikes and approve high-risk hours before payroll closes.",
      "Connect overtime to cost centers, budgets and payroll estimates.",
    ],
    stats: [
      { label: "Overtime cost risk", value: "€4,200" },
      { label: "Approved overtime", value: "112h" },
      { label: "Pending review", value: "14 requests" },
    ],
    icon: TrendingUp,
    actionLabel: "Review overtime trends",
    actionHref: "/overtime",
  },
  holidays: {
    title: "Holiday Compliance",
    description:
      "Ensure holiday allocations, vacation balances and leave authorizations are always aligned with company policy.",
    highlight: "Prevent overtime claims and leave disputes with clear holiday visibility.",
    overviewBullets: [
      "View holiday accruals, remaining balances and paid leave history.",
      "Detect unapproved leave and conflicting requests in one place.",
      "Sync leave events with payroll and attendance audits.",
    ],
    stats: [
      { label: "Holiday allowances", value: "1,280h" },
      { label: "Requests pending", value: "12" },
      { label: "Policy violations", value: "3" },
    ],
    icon: CalendarDays,
    actionLabel: "Open holiday control",
    actionHref: "/holidays",
  },
  "financial-health": {
    title: "Financial Health Center",
    description:
      "Monitor payroll spend, labor budgets and enterprise cashflow risk with connected workforce analytics.",
    highlight: "Protect margins with advanced labor forecasting and exception scoring.",
    overviewBullets: [
      "See payroll, overtime and benefit spend by business unit.",
      "Forecast budget pressure before the next pay cycle.",
      "Pinpoint hidden payroll leakage from disputed hours and deductions.",
    ],
    stats: [
      { label: "Monthly labor spend", value: "€189,300" },
      { label: "Forecast gap", value: "€12,600" },
      { label: "Savings opportunity", value: "6.2%" },
    ],
    icon: CreditCard,
    actionLabel: "View financial analysis",
    actionHref: "/financial-health",
  },
  "ai-assistant": {
    title: "Enterprise AI Assistant",
    description:
      "Ask policy, payroll and attendance questions using natural language and get fast, compliant workforce insights.",
    highlight: "AI-driven answers for HR, managers and workers with enterprise-grade context.",
    overviewBullets: [
      "Generate dispute summaries, audit insights and compliance reminders.",
      "Ask for payroll risk, holiday balances, and overtime approvals in plain language.",
      "Use the assistant as a shared service across Worker, Manager, and Admin roles.",
    ],
    stats: [
      { label: "AI prompts handled", value: "1,420" },
      { label: "Response accuracy", value: "96%" },
      { label: "Teams supported", value: "3" },
    ],
    icon: Sparkles,
    actionLabel: "Open AI assistant",
    actionHref: "/ai-assistant",
  },
  "attendance-audit": {
    title: "Attendance Audit Center",
    description:
      "Cross-check clock-in records, biometric audits and attendance exceptions to stop missed hours before payroll closes.",
    highlight: "Spot anomalous punch patterns and verify attendance against actual schedules.",
    overviewBullets: [
      "Compare badge swipes, clock-in logs and schedule deviations.",
      "Detect late starts, early exits and missing clock-outs automatically.",
      "Feed suspicious events into payroll and compliance review workflows.",
    ],
    stats: [
      { label: "Audit exceptions", value: "37 events" },
      { label: "Clock-in mismatches", value: "9" },
      { label: "Late starts flagged", value: "21" },
    ],
    icon: ShieldCheck,
    actionLabel: "Start attendance audit",
    actionHref: "/attendance-audit",
  },
  "clock-in": {
    title: "Clock-In Center",
    description:
      "A dedicated workforce clock-in portal for real-time check-ins, geo-aware validation and mobile attendance compliance.",
    highlight: "Simplify daily punch workflows and connect time capture directly to payroll audit streams.",
    overviewBullets: [
      "Check in/out from the plant with live time capture and validation.",
      "Manage shift start windows, break rules and overtime eligibility.",
      "Link clock-ins to attendance and payroll audit records automatically.",
    ],
    stats: [
      { label: "Today’s active check-ins", value: "48" },
      { label: "Missed punches", value: "4" },
      { label: "On-time rate", value: "94%" },
    ],
    icon: Clock,
    actionLabel: "Open clock-in portal",
    actionHref: "/clock-in",
  },
  "expiry-center": {
    title: "Expiry & Compliance Center",
    description:
      "Keep track of certifications, permits, training expirations and equipment renewal dates from one secure dashboard.",
    highlight: "Reduce compliance risk and avoid expired credentials for workers and machinery.",
    overviewBullets: [
      "Monitor license renewals and training expiry dates.",
      "Automate alerts for certificates, badges and safety inspections.",
      "Assign renewal actions to managers and compliance administrators.",
    ],
    stats: [
      { label: "Expiring items", value: "18" },
      { label: "Overdue alerts", value: "5" },
      { label: "Next renewals", value: "12 days" },
    ],
    icon: ShieldAlert,
    actionLabel: "Open expiry center",
    actionHref: "/expiry-center",
  },
};

export function EnterpriseModulePage({ module }: { module: EnterpriseModuleKey }) {
  const feature = MODULES[module];

  return (
    <div className="space-y-10 pb-16">
      <section className="rounded-[28px] border border-border bg-card/80 p-8 shadow-[0_20px_80px_-45px_rgba(245,196,83,0.55)] backdrop-blur-xl">
        <div className="grid gap-8 lg:grid-cols-[1.4fr_0.9fr] lg:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.35em] text-primary">
              {(() => {
                const Icon = feature.icon;
                return <Icon className="w-4 h-4" />;
              })()} Enterprise Premium
            </div>
            <h1 className="mt-6 text-4xl font-black tracking-tight text-foreground sm:text-5xl">
              {feature.title}
            </h1>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-muted-foreground">
              {feature.description}
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Link href={feature.actionHref} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground transition hover:bg-primary/90">
                {feature.actionLabel}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/dashboard/settings" className="inline-flex items-center justify-center gap-2 rounded-2xl border border-border bg-white/5 px-6 py-3 text-sm font-semibold text-foreground transition hover:border-primary/50">
                Configure enterprise access
              </Link>
            </div>
          </div>

          <div className="rounded-[28px] border border-primary/15 bg-primary/5 p-8 shadow-inner shadow-black/10">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-background/90 px-4 py-2 text-[11px] uppercase tracking-[0.35em] text-primary font-black">
              <Sparkles className="w-4 h-4" /> Premium Scorecard
            </div>
            <div className="space-y-4 text-sm text-muted-foreground">
              {feature.stats.map((item) => (
                <div key={item.label} className="rounded-3xl border border-primary/10 bg-background/80 p-4">
                  <div className="font-semibold text-foreground">{item.label}</div>
                  <div className="mt-2 text-3xl font-black text-primary">{item.value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_0.8fr]">
        <div className="rounded-3xl border border-border bg-card/80 p-6">
          <div className="inline-flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-primary font-black">
            <Layers className="w-4 h-4" /> What this module does
          </div>
          <h2 className="mt-4 text-2xl font-black">{feature.highlight}</h2>
          <div className="mt-6 space-y-4 text-sm leading-7 text-muted-foreground">
            {feature.overviewBullets.map((bullet) => (
              <div key={bullet} className="rounded-3xl border border-border p-5 bg-background/80">
                <div className="font-semibold text-foreground">{bullet}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-border bg-card/80 p-6">
          <div className="inline-flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-primary font-black">
            <BarChart3 className="w-4 h-4" /> Live enterprise tools
          </div>
          <div className="mt-6 grid gap-3">
            {Object.entries(MODULES).map(([key, item]) => (
              <Link
                key={key}
                href={item.actionHref}
                className="flex items-center justify-between gap-4 rounded-3xl border border-border p-4 bg-background/80 text-sm font-semibold text-foreground transition hover:border-primary/50 hover:bg-secondary/20"
              >
                <div className="flex items-center gap-3">
                  {(() => {
                    const Icon = item.icon;
                    return <Icon className="w-4 h-4 text-primary" />;
                  })()}
                  <div>
                    <div>{item.title}</div>
                    <p className="text-[11px] text-muted-foreground">{item.description}</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-primary" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
