"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Sidebar from "@/components/dashboard/sidebar";
import MobileNav from "@/components/dashboard/mobile-nav";
import RoleSelector from "@/components/dashboard/role-selector";
import { WorkforceStore } from "@/lib/db/store";
import { MockUser } from "@/lib/db/mockData";
import { Bell, ShieldAlert, LogOut } from "lucide-react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname() ?? "/";
  const [activeUser, setActiveUser] = useState<MockUser | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    // Initial load
    const user = WorkforceStore.getActiveUser();
    setActiveUser(user);
    
    const notifs = WorkforceStore.getNotifications(user.id);
    setUnreadCount(notifs.filter(n => !n.is_read).length);

    // Dynamic storage listener
    const handleStorageChange = () => {
      const updatedUser = WorkforceStore.getActiveUser();
      setActiveUser(updatedUser);
      const updatedNotifs = WorkforceStore.getNotifications(updatedUser.id);
      setUnreadCount(updatedNotifs.filter(n => !n.is_read).length);
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  if (!activeUser) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary"></div>
      </div>
    );
  }

  // Get human readable section name based on current route
  const getSectionTitle = () => {
    const parts = pathname.split("/").filter(Boolean);
    if (parts.length <= 1) return "Dashboard";
    const last = parts[parts.length - 1];
    return last
      .replace("-", " ")
      .replace("busta paga", "Busta Paga")
      .replace("cud", "CUD")
      .replace("malattia", "Malattia")
      .replace("absent", "Absent Hours")
      .replace("holiday", "Holiday Tracker")
      .replace("hours", "Work Hours")
      .replace("paid", "Paid Hours")
      .replace("deduct", "Deductions")
      .split(" ")
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop Sidebar */}
      <Sidebar user={activeUser} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Dashboard Top Header */}
        <header className="sticky top-0 z-30 h-16 border-b border-border bg-background/80 backdrop-blur-md flex items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-2">
            <h1 className="text-sm md:text-base font-extrabold tracking-tight text-foreground">
              {getSectionTitle()}
            </h1>
            {/* Demo indicator banner */}
            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <ShieldAlert className="w-3 h-3" />
              Demo Mode
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Role Simulation Switcher */}
            <RoleSelector />

            {/* In-app Notification Alert Link */}
            <Link
              href="/dashboard/notifications"
              className="relative p-2 rounded-lg bg-secondary/40 border border-border-muted hover:border-primary/30 transition-all duration-200 text-muted-foreground hover:text-foreground"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-4.5 h-4.5 rounded-full bg-primary text-primary-foreground font-black text-[9px] flex items-center justify-center border border-background">
                  {unreadCount}
                </span>
              )}
            </Link>

            {/* Logout button (redirects to Landing Page) */}
            <Link
              href="/"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-muted bg-card hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30 text-xs font-semibold text-muted-foreground transition-all duration-200"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Exit</span>
            </Link>
          </div>
        </header>

        {/* Dynamic page contents with spacing adjustments for PWA bottom nav */}
        <main className="flex-1 p-4 md:p-6 pb-24 md:pb-6 overflow-y-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom PWA Nav Bar */}
      <MobileNav user={activeUser} />
    </div>
  );
}
