"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { WorkforceStore } from "@/lib/db/store";
import { MockUser } from "@/lib/db/mockData";
import { ShieldCheck, Mail, CreditCard, Users, Settings, Database, Edit2, CheckCircle2, ArrowRight, FileSearch, Sparkles, ShieldAlert, CalendarDays } from "lucide-react";

export default function AdminDashboardPage() {
  const [users, setUsers] = useState<MockUser[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Form states to update role
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [targetRole, setTargetRole] = useState<'worker' | 'manager' | 'admin'>("worker");
  
  // Resend / Stripe settings configurations
  const [resendKey, setResendKey] = useState("re_1234567890abcdefghijklm");
  const [stripeWebhookKey, setStripeWebhookKey] = useState("whsec_1234567890abcdef");
  const [msg, setMsg] = useState("");

  const refreshAdminData = () => {
    const active = WorkforceStore.getActiveUser();
    setCurrentUser(active);
    setUsers(WorkforceStore.getUsers());
  };

  useEffect(() => {
    refreshAdminData();
  }, []);

  const handleRoleUpdate = (userId: string) => {
    const userToEdit = users.find(u => u.id === userId);
    if (!userToEdit) return;

    const updated = { ...userToEdit, role: targetRole };
    WorkforceStore.updateUser(updated);
    setEditingUserId(null);
    refreshAdminData();
    
    setMsg(`Successfully updated role for ${userToEdit.full_name} to ${targetRole.toUpperCase()}`);
    setTimeout(() => setMsg(""), 2000);
  };

  const handleSaveConfigs = (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("System configurations successfully saved!");
    setTimeout(() => setMsg(""), 2000);
  };

  if (!currentUser) return null;

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div>
        <h2 className="text-base font-extrabold uppercase text-foreground">
          System Administration Console
        </h2>
        <p className="text-xs text-muted-foreground">
          Empowered access to global role assignments, Resend email placeholders, and Stripe webhook parameters.
        </p>
      </div>

      {msg && (
        <div className="p-3 rounded-lg bg-success/10 border border-success/20 text-success text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{msg}</span>
        </div>
      )}

      {/* Premium admin tools */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {[
          {
            label: "Payroll Audit",
            href: "/payroll-audit",
            description: "Run enterprise payroll reviews and mismatch recovery.",
            icon: FileSearch,
          },
          {
            label: "Financial Health",
            href: "/financial-health",
            description: "Monitor labor spend, cashflow and budget risks.",
            icon: CreditCard,
          },
          {
            label: "Expiry Center",
            href: "/expiry-center",
            description: "Manage certifications and compliance expirations.",
            icon: ShieldAlert,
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

      {/* Admin stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="premium-card p-5">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">System head count</span>
          <span className="text-xl font-black text-foreground block mt-1.5">{users.length} Users</span>
        </div>
        <div className="premium-card p-5">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Stripe webhooks</span>
          <span className="text-xs font-bold text-success block mt-2.5 flex items-center gap-1">
            <CheckCircle2 className="w-4 h-4" />
            Online & Synced
          </span>
        </div>
        <div className="premium-card p-5">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Resend Dispatch</span>
          <span className="text-xs font-bold text-success block mt-2.5 flex items-center gap-1">
            <CheckCircle2 className="w-4 h-4" />
            Placeholder OK
          </span>
        </div>
        <div className="premium-card p-5">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Local mock database</span>
          <span className="text-xs font-bold text-primary block mt-2.5 flex items-center gap-1">
            <Database className="w-4 h-4" />
            Seed Active
          </span>
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* User Roster Manager */}
        <div className="lg:col-span-2 space-y-4">
          <div className="premium-card overflow-hidden">
            <span className="block p-5 text-[10px] font-bold text-muted-foreground uppercase tracking-widest border-b border-border-muted bg-secondary/15">
              Access Control & Role Mappings
            </span>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-secondary/40 text-muted-foreground border-b border-border-muted font-bold uppercase tracking-wider text-[10px]">
                    <th className="p-4">Name</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Active Role</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-muted">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-secondary/20 transition-all font-medium">
                      <td className="p-4 font-bold text-foreground">{u.full_name}</td>
                      <td className="p-4 font-mono text-muted-foreground">{u.email}</td>
                      <td className="p-4">
                        {editingUserId === u.id ? (
                          <select
                            value={targetRole}
                            onChange={(e) => setTargetRole(e.target.value as any)}
                            className="px-2 py-1 rounded bg-secondary border border-border-muted text-xs text-foreground focus:outline-none"
                          >
                            <option value="worker">Worker</option>
                            <option value="manager">Manager</option>
                            <option value="admin">Admin</option>
                          </select>
                        ) : (
                          <span className={`inline-flex px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                            u.role === "admin"
                              ? "bg-red-500/10 text-red-400"
                              : u.role === "manager"
                              ? "bg-blue-500/10 text-blue-400"
                              : "bg-primary/10 text-primary"
                          }`}>
                            {u.role}
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        {editingUserId === u.id ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleRoleUpdate(u.id)}
                              className="px-2 py-1 rounded bg-primary text-primary-foreground text-[10px] font-bold uppercase"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => setEditingUserId(null)}
                              className="px-2 py-1 rounded bg-secondary text-muted-foreground text-[10px] font-bold uppercase border border-border-muted"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => { setEditingUserId(u.id); setTargetRole(u.role); }}
                            className="p-1 rounded bg-secondary hover:bg-primary/10 text-muted-foreground hover:text-primary transition-all border border-border-muted"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Global Configurations Form */}
        <div className="space-y-6">
          <div className="premium-card p-5">
            <span className="block text-[10px] font-bold text-muted-foreground uppercase tracking-widest pb-3 border-b border-border-muted mb-4">
              Integrations (Resend & Stripe)
            </span>
            
            <form onSubmit={handleSaveConfigs} className="space-y-4">
              <div>
                <label className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                  Resend API Secret Key
                </label>
                <div className="mt-1 relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted-foreground">
                    <Mail className="h-3.5 w-3.5" />
                  </div>
                  <input
                    type="password"
                    value={resendKey}
                    onChange={(e) => setResendKey(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2 rounded bg-secondary border border-border-muted text-xs text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                  Stripe Webhook Secret
                </label>
                <div className="mt-1 relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted-foreground">
                    <CreditCard className="h-3.5 w-3.5" />
                  </div>
                  <input
                    type="password"
                    value={stripeWebhookKey}
                    onChange={(e) => setStripeWebhookKey(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2 rounded bg-secondary border border-border-muted text-xs text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-primary hover:bg-primary/95 text-primary-foreground text-xs font-bold uppercase tracking-wider transition-all shadow-md shadow-primary/10"
              >
                Save Integration Keys
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
