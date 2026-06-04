"use client";

import { useEffect, useState } from "react";
import { WorkforceStore } from "@/lib/db/store";
import { MockUser } from "@/lib/db/mockData";
import { Settings, User, Bell, Shield, CheckCircle2 } from "lucide-react";

export default function SettingsPage() {
  const [currentUser, setCurrentUser] = useState<MockUser | null>(null);
  
  // Profile settings
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  
  // Preference settings
  const [lang, setLang] = useState("it");
  const [emailNotif, setEmailNotif] = useState(true);
  const [pushNotif, setPushNotif] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const user = WorkforceStore.getActiveUser();
    setCurrentUser(user);
    setFullName(user.full_name);
    setEmail(user.email);
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    const updated: MockUser = {
      ...currentUser,
      full_name: fullName,
      email,
    };

    WorkforceStore.updateUser(updated);
    setMsg("Settings successfully saved!");
    
    // Auto clear msg
    setTimeout(() => {
      setMsg("");
    }, 2000);
  };

  if (!currentUser) return null;

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Header bar */}
      <div>
        <h2 className="text-base font-extrabold uppercase text-foreground">
          Account Settings
        </h2>
        <p className="text-xs text-muted-foreground">
          Modify your profile inputs, toggle notifications, and inspect your active work contracts.
        </p>
      </div>

      {msg && (
        <div className="p-3 rounded-lg bg-success/10 border border-success/20 text-success text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{msg}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Profile Card */}
        <div className="premium-card p-5 space-y-4">
          <span className="block text-[10px] font-bold text-muted-foreground uppercase tracking-widest pb-3 border-b border-border-muted flex items-center gap-1.5">
            <User className="w-4 h-4 text-primary" />
            Profile Details
          </span>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1 block w-full px-3 py-2 rounded bg-secondary border border-border-muted text-xs focus:outline-none focus:border-primary/50 text-foreground"
              />
            </div>
            <div>
              <label className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                Work Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 block w-full px-3 py-2 rounded bg-secondary border border-border-muted text-xs focus:outline-none focus:border-primary/50 text-foreground"
              />
            </div>
          </div>
        </div>

        {/* System Preferences Card */}
        <div className="premium-card p-5 space-y-4">
          <span className="block text-[10px] font-bold text-muted-foreground uppercase tracking-widest pb-3 border-b border-border-muted flex items-center gap-1.5">
            <Bell className="w-4 h-4 text-primary" />
            System Preferences
          </span>

          <div className="space-y-3.5">
            <div className="flex justify-between items-center">
              <div>
                <span className="text-xs font-bold block">Language / Lingua</span>
                <span className="text-[10px] text-muted-foreground">Select local timezone translations</span>
              </div>
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="px-3 py-1.5 rounded bg-secondary border border-border-muted text-xs text-foreground focus:outline-none"
              >
                <option value="it">Italiano (it-IT)</option>
                <option value="en">English (en-US)</option>
              </select>
            </div>

            <div className="flex justify-between items-center">
              <div>
                <span className="text-xs font-bold block">Email Notifications Dispatch</span>
                <span className="text-[10px] text-muted-foreground">Receive weekly payroll logs and shift swap notifications</span>
              </div>
              <input
                type="checkbox"
                checked={emailNotif}
                onChange={(e) => setEmailNotif(e.target.checked)}
                className="rounded bg-secondary border-border-muted text-primary focus:ring-0"
              />
            </div>

            <div className="flex justify-between items-center">
              <div>
                <span className="text-xs font-bold block">PWA Mobile Push notifications</span>
                <span className="text-[10px] text-muted-foreground">Toggle web-push triggers for shift schedule changes</span>
              </div>
              <input
                type="checkbox"
                checked={pushNotif}
                onChange={(e) => setPushNotif(e.target.checked)}
                className="rounded bg-secondary border-border-muted text-primary focus:ring-0"
              />
            </div>
          </div>
        </div>

        {/* Contract Salary details Card */}
        <div className="premium-card p-5 space-y-4">
          <span className="block text-[10px] font-bold text-muted-foreground uppercase tracking-widest pb-3 border-b border-border-muted flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-primary" />
            Contract Salary Details (Read-only)
          </span>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-semibold">
            <div className="p-3 bg-secondary/30 rounded border border-border-muted">
              <span className="text-[9px] text-muted-foreground uppercase block font-bold">Role</span>
              <span className="text-foreground capitalize font-bold mt-1 block">{currentUser.role}</span>
            </div>
            <div className="p-3 bg-secondary/30 rounded border border-border-muted">
              <span className="text-[9px] text-muted-foreground uppercase block font-bold">Hourly Rate</span>
              <span className="text-foreground font-bold mt-1 block">€{currentUser.hourly_rate.toFixed(2)}/h</span>
            </div>
            <div className="p-3 bg-secondary/30 rounded border border-border-muted">
              <span className="text-[9px] text-muted-foreground uppercase block font-bold">Gross Base salary</span>
              <span className="text-foreground font-bold mt-1 block">€{currentUser.salary_gross.toFixed(2)}</span>
            </div>
            <div className="p-3 bg-secondary/30 rounded border border-border-muted">
              <span className="text-[9px] text-muted-foreground uppercase block font-bold">Net Base take-home</span>
              <span className="text-foreground font-bold mt-1 block">€{currentUser.salary_net.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-3 rounded-xl bg-primary hover:bg-primary/95 text-primary-foreground font-extrabold text-xs uppercase tracking-wider transition-all shadow-md shadow-primary/10"
        >
          Save Account Changes
        </button>
      </form>
    </div>
  );
}
