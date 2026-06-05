"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MockUser } from "@/lib/db/mockData";
import {
  LayoutDashboard,
  FileSpreadsheet,
  FileCheck,
  HeartPulse,
  Clock,
  CalendarOff,
  CalendarDays,
  Coins,
  TrendingDown,
  FolderOpen,
  Calendar,
  Zap,
  Receipt,
  Megaphone,
  CheckSquare,
  Settings,
  CreditCard,
  Building,
  ShieldCheck,
  Sparkles,
  ShieldAlert,
  Activity
} from "lucide-react";

interface SidebarProps {
  user: MockUser;
}

export default function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname() ?? "/";

  // Navigation configurations based on role
  const workerNav = [
    { label: "Overview", href: "/dashboard/worker", icon: LayoutDashboard },
    { label: "Clock-In Center", href: "/clock-in", icon: Clock },
    { label: "Attendance Audit", href: "/attendance-audit", icon: CalendarDays },
    { label: "TimeSheet Shield", href: "/timesheet-shield", icon: ShieldCheck },
    { label: "AI Assistant", href: "/ai-assistant", icon: Sparkles },
    { label: "Financial Health", href: "/financial-health", icon: CreditCard },
    { label: "Expiry Center", href: "/expiry-center", icon: ShieldAlert },
    { label: "Busta Paga (Payroll)", href: "/dashboard/worker/busta-paga", icon: FileSpreadsheet },
    { label: "CUD (Tax Statement)", href: "/dashboard/worker/cud", icon: FileCheck },
    { label: "Malattia (Sickness)", href: "/dashboard/worker/malattia", icon: HeartPulse },
    { label: "Monthly Hours", href: "/dashboard/worker/hours", icon: Clock },
    { label: "Absent Hours", href: "/dashboard/worker/absent", icon: CalendarOff },
    { label: "Holiday Hours", href: "/dashboard/worker/holiday", icon: CalendarDays },
    { label: "Paid Hours", href: "/dashboard/worker/paid", icon: Coins },
    { label: "Deduct Hours", href: "/dashboard/worker/deduct", icon: TrendingDown },
    { label: "Documents", href: "/dashboard/documents", icon: FolderOpen },
    { label: "Shift Scheduler", href: "/dashboard/scheduler", icon: Calendar },
    { label: "Overtime Tracker", href: "/dashboard/overtime", icon: Zap },
    { label: "Expense Reports", href: "/dashboard/expenses", icon: Receipt },
    { label: "Announcements", href: "/dashboard/announcements", icon: Megaphone },
    { label: "Settings", href: "/dashboard/settings", icon: Settings },
    { label: "Billing & Plans", href: "/dashboard/billing", icon: CreditCard },
  ];

  const managerNav = [
    { label: "Team Dashboard", href: "/dashboard/manager", icon: LayoutDashboard },
    { label: "Payroll Audit", href: "/payroll-audit", icon: FileSpreadsheet },
    { label: "Attendance Audit", href: "/attendance-audit", icon: CalendarDays },
    { label: "Expiry Center", href: "/expiry-center", icon: ShieldAlert },
    { label: "TimeSheet Shield", href: "/timesheet-shield", icon: ShieldCheck },
    { label: "AI Assistant", href: "/ai-assistant", icon: Sparkles },
    { label: "Financial Health", href: "/financial-health", icon: CreditCard },
    { label: "Approvals Queue", href: "/dashboard/approvals", icon: CheckSquare },
    { label: "Shift Scheduler", href: "/dashboard/scheduler", icon: Calendar },
    { label: "Expense Reports", href: "/dashboard/expenses", icon: Receipt },
    { label: "Documents Archive", href: "/dashboard/documents", icon: FolderOpen },
    { label: "Announcements Manager", href: "/dashboard/announcements", icon: Megaphone },
    { label: "Settings", href: "/dashboard/settings", icon: Settings },
    { label: "Billing & Stripe", href: "/dashboard/billing", icon: CreditCard },
  ];

  const adminNav = [
    { label: "Admin Console", href: "/dashboard/admin", icon: ShieldCheck },
    { label: "Payroll Audit", href: "/payroll-audit", icon: FileSpreadsheet },
    { label: "Attendance Audit", href: "/attendance-audit", icon: CalendarDays },
    { label: "Expiry Center", href: "/expiry-center", icon: ShieldAlert },
    { label: "TimeSheet Shield", href: "/timesheet-shield", icon: ShieldCheck },
    { label: "AI Assistant", href: "/ai-assistant", icon: Sparkles },
    { label: "Financial Health", href: "/financial-health", icon: CreditCard },
    { label: "Team Dashboard", href: "/dashboard/manager", icon: LayoutDashboard },
    { label: "Shift Scheduler", href: "/dashboard/scheduler", icon: Calendar },
    { label: "Documents Hub", href: "/dashboard/documents", icon: FolderOpen },
    { label: "Announcements Hub", href: "/dashboard/announcements", icon: Megaphone },
    { label: "Settings", href: "/dashboard/settings", icon: Settings },
    { label: "Billing & Plans", href: "/dashboard/billing", icon: CreditCard },
  ];

  const getNavItems = () => {
    switch (user.role) {
      case "admin":
        return adminNav;
      case "manager":
        return managerNav;
      default:
        return workerNav;
    }
  };

  const navItems = getNavItems();

  return (
    <aside className="hidden md:flex flex-col w-64 bg-card border-r border-border h-screen sticky top-0 overflow-y-auto">
      {/* Brand Header */}
      <div className="p-5 border-b border-border-muted flex flex-col gap-1 bg-secondary/10">
        <div className="flex items-center gap-2">
          <Building className="w-5 h-5 text-primary" />
          <span className="font-extrabold text-base tracking-wider text-foreground">
            WORKFORCE <span className="text-primary font-black">PRO</span>
          </span>
        </div>
        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest pl-7">
          Milano Industrial SpA
        </span>
      </div>

      {/* Nav List */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all duration-200 ${
                isActive
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/10"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/40"
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? "text-primary-foreground" : "text-primary/70"}`} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer Profile Info */}
      <div className="p-4 border-t border-border-muted bg-secondary/15 flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center font-bold text-primary text-xs">
          {user.full_name.charAt(0)}
        </div>
        <div className="flex-1 overflow-hidden">
          <p className="text-xs font-bold truncate text-foreground">{user.full_name}</p>
          <p className="text-[10px] font-medium text-muted-foreground capitalize">
            {user.role} Account
          </p>
        </div>
      </div>
    </aside>
  );
}
