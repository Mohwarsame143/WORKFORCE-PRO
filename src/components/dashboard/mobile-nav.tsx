"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MockUser } from "@/lib/db/mockData";
import {
  LayoutDashboard,
  Calendar,
  FolderOpen,
  Megaphone,
  Menu,
  X,
  FileSpreadsheet,
  FileCheck,
  HeartPulse,
  Clock,
  CalendarOff,
  CalendarDays,
  Coins,
  TrendingDown,
  Zap,
  Receipt,
  CheckSquare,
  Settings,
  CreditCard,
  Building,
  ShieldCheck,
  Sparkles,
  ShieldAlert
} from "lucide-react";

interface MobileNavProps {
  user: MockUser;
}

export default function MobileNav({ user }: MobileNavProps) {
  const pathname = usePathname() ?? "/";
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Define mobile direct access tabs
  const getDirectTabs = () => {
    if (user.role === "manager") {
      return [
        { label: "Dashboard", href: "/dashboard/manager", icon: LayoutDashboard },
        { label: "Approvals", href: "/dashboard/approvals", icon: CheckSquare },
        { label: "Scheduler", href: "/dashboard/scheduler", icon: Calendar },
        { label: "Announce", href: "/dashboard/announcements", icon: Megaphone },
      ];
    } else if (user.role === "admin") {
      return [
        { label: "Admin", href: "/dashboard/admin", icon: ShieldCheck },
        { label: "Dashboard", href: "/dashboard/manager", icon: LayoutDashboard },
        { label: "Scheduler", href: "/dashboard/scheduler", icon: Calendar },
        { label: "Announce", href: "/dashboard/announcements", icon: Megaphone },
      ];
    } else {
      return [
        { label: "Dashboard", href: "/dashboard/worker", icon: LayoutDashboard },
        { label: "Scheduler", href: "/dashboard/scheduler", icon: Calendar },
        { label: "Docs", href: "/dashboard/documents", icon: FolderOpen },
        { label: "Announce", href: "/dashboard/announcements", icon: Megaphone },
      ];
    }
  };

  // Remaining menu options inside full drawer
  const getDrawerItems = () => {
    const workerItems = [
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
      { label: "Overtime Tracker", href: "/dashboard/overtime", icon: Zap },
      { label: "Expense Reports", href: "/dashboard/expenses", icon: Receipt },
      { label: "Billing & Subscriptions", href: "/dashboard/billing", icon: CreditCard },
      { label: "Account Settings", href: "/dashboard/settings", icon: Settings },
    ];

    const managerItems = [
      { label: "Payroll Audit", href: "/payroll-audit", icon: FileSpreadsheet },
      { label: "Attendance Audit", href: "/attendance-audit", icon: CalendarDays },
      { label: "Expiry Center", href: "/expiry-center", icon: ShieldAlert },
      { label: "TimeSheet Shield", href: "/timesheet-shield", icon: ShieldCheck },
      { label: "AI Assistant", href: "/ai-assistant", icon: Sparkles },
      { label: "Financial Health", href: "/financial-health", icon: CreditCard },
      { label: "Expense Reports", href: "/dashboard/expenses", icon: Receipt },
      { label: "Documents Archive", href: "/dashboard/documents", icon: FolderOpen },
      { label: "Billing & Stripe", href: "/dashboard/billing", icon: CreditCard },
      { label: "Account Settings", href: "/dashboard/settings", icon: Settings },
    ];

    const adminItems = [
      { label: "Payroll Audit", href: "/payroll-audit", icon: FileSpreadsheet },
      { label: "Attendance Audit", href: "/attendance-audit", icon: CalendarDays },
      { label: "Expiry Center", href: "/expiry-center", icon: ShieldAlert },
      { label: "TimeSheet Shield", href: "/timesheet-shield", icon: ShieldCheck },
      { label: "AI Assistant", href: "/ai-assistant", icon: Sparkles },
      { label: "Financial Health", href: "/financial-health", icon: CreditCard },
      { label: "Documents Hub", href: "/dashboard/documents", icon: FolderOpen },
      { label: "Billing & Plans", href: "/dashboard/billing", icon: CreditCard },
      { label: "Settings", href: "/dashboard/settings", icon: Settings },
    ];

    switch (user.role) {
      case "admin":
        return adminItems;
      case "manager":
        return managerItems;
      default:
        return workerItems;
    }
  };

  const directTabs = getDirectTabs();
  const drawerItems = getDrawerItems();

  return (
    <>
      {/* Sticky Bottom Nav Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-card border-t border-border z-40 flex items-center justify-around px-2 shadow-lg">
        {directTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = pathname === tab.href;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-col items-center justify-center w-16 h-full gap-0.5 transition-colors duration-200 ${
                isActive ? "text-primary font-bold" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[9px] uppercase tracking-wide">{tab.label}</span>
            </Link>
          );
        })}

        {/* More Menu Toggle */}
        <button
          onClick={() => setDrawerOpen(true)}
          className="flex flex-col items-center justify-center w-16 h-full gap-0.5 text-muted-foreground hover:text-foreground transition-colors duration-200"
        >
          <Menu className="w-5 h-5" />
          <span className="text-[9px] uppercase tracking-wide">More</span>
        </button>
      </nav>

      {/* Drawer Overlay Modal */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 bg-background/90 backdrop-blur-md flex flex-col md:hidden animate-in fade-in duration-200">
          {/* Drawer Header */}
          <div className="flex items-center justify-between p-5 border-b border-border-muted bg-card">
            <div className="flex items-center gap-2">
              <Building className="w-5 h-5 text-primary" />
              <span className="font-extrabold text-sm tracking-wider text-foreground">
                WORKFORCE <span className="text-primary font-black">PRO</span>
              </span>
            </div>
            <button
              onClick={() => setDrawerOpen(false)}
              className="p-1 rounded-lg bg-secondary/50 border border-border-muted text-muted-foreground hover:text-foreground"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Drawer Body Links */}
          <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
            <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest px-2 mb-2">
              Full Navigation Menu
            </div>
            <div className="grid grid-cols-2 gap-2">
              {drawerItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    className={`flex flex-col gap-2 p-3.5 rounded-xl border text-xs font-semibold tracking-wide transition-all duration-200 ${
                      isActive
                        ? "bg-primary border-primary text-primary-foreground shadow-lg shadow-primary/10"
                        : "bg-card border-border-muted text-muted-foreground hover:text-foreground hover:border-primary/20"
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${isActive ? "text-primary-foreground" : "text-primary"}`} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Drawer Footer Profile Details */}
          <div className="p-5 border-t border-border-muted bg-card flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center font-bold text-primary text-sm">
              {user.full_name.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-foreground">{user.full_name}</p>
              <p className="text-[10px] text-muted-foreground capitalize">
                {user.role} | {user.email}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
