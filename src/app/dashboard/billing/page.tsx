"use client";

import { useEffect, useState } from "react";
import { WorkforceStore } from "@/lib/db/store";
import { MockUser } from "@/lib/db/mockData";
import { CreditCard, Check, ShieldCheck, DollarSign, Download, ArrowUpRight, HelpCircle } from "lucide-react";

export default function BillingPage() {
  const [currentUser, setCurrentUser] = useState<MockUser | null>(null);
  const [stripeLoadingPlan, setStripeLoadingPlan] = useState<string | null>(null);

  useEffect(() => {
    setCurrentUser(WorkforceStore.getActiveUser());
  }, []);

  const handleSubscribeMock = (planKey: string) => {
    setStripeLoadingPlan(planKey);
    setTimeout(() => {
      setStripeLoadingPlan(null);
      // Update role based on selection
      if (currentUser) {
        let newRole: 'worker' | 'manager' | 'admin' = "worker";
        if (planKey === "team_monthly_199") newRole = "manager";
        else if (planKey === "enterprise_monthly_999") newRole = "admin";
        
        const updated = { ...currentUser, role: newRole };
        WorkforceStore.updateUser(updated);
        setCurrentUser(updated);
        alert(`Stripe simulation complete! Subscription updated successfully to: ${planKey}`);
        window.location.reload();
      }
    }, 1500);
  };

  if (!currentUser) return null;

  // Active plan determinations
  const getActivePlanName = () => {
    switch (currentUser.role) {
      case "admin":
        return { name: "Enterprise Plan", price: "€999/mo", code: "enterprise_monthly_999" };
      case "manager":
        return { name: "Team Leader Plan", price: "€199/mo", code: "team_monthly_199" };
      default:
        return { name: "Individual Worker Plan", price: "€49/mo", code: "worker_monthly_49" };
    }
  };

  const activePlan = getActivePlanName();

  const mockInvoices = [
    { id: "inv-2026-05", date: "2026-05-01", amount: activePlan.price, status: "Paid", file: "invoice_may.pdf" },
    { id: "inv-2026-04", date: "2026-04-01", amount: activePlan.price, status: "Paid", file: "invoice_apr.pdf" },
    { id: "inv-2026-03", date: "2026-03-01", amount: activePlan.price, status: "Paid", file: "invoice_mar.pdf" },
  ];

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header bar */}
      <div>
        <h2 className="text-base font-extrabold uppercase text-foreground">
          Billing & Subscriptions
        </h2>
        <p className="text-xs text-muted-foreground">
          Configure Stripe subscription keys, upgrade profiles, and inspect transaction invoice logs.
        </p>
      </div>

      {/* Active Subscription Details Card */}
      <div className="premium-card p-6 flex flex-col md:flex-row justify-between gap-6 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-primary/5 to-transparent rounded-full blur-xl group-hover:from-primary/10 transition-all"></div>
        
        <div>
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Active Plan</span>
          <span className="text-2xl font-black text-primary mt-1.5 block">{activePlan.name}</span>
          <p className="text-xs text-muted-foreground mt-2 font-medium">
            Renews automatically on <span className="text-foreground font-bold">July 1, 2026</span> • Paid via card ending in <span className="text-foreground font-bold">4242</span>.
          </p>
        </div>

        <div className="flex flex-col justify-end text-right md:border-l md:border-border-muted md:pl-8">
          <span className="text-2xl font-black text-foreground">{activePlan.price}</span>
          <span className="text-[9px] font-bold text-muted-foreground uppercase mt-0.5 block">Standard monthly billing</span>
          <span className="inline-flex items-center gap-1.5 mt-4 self-end px-2.5 py-0.5 rounded-full bg-success/10 text-success text-[10px] font-extrabold uppercase tracking-wide">
            <ShieldCheck className="w-3.5 h-3.5" />
            Active Stripe Hook
          </span>
        </div>
      </div>

      {/* Plans comparison list */}
      <div className="space-y-3">
        <span className="block text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1.5">
          Available Subscription Plans
        </span>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Individual Worker Plan */}
          <div className={`p-5 rounded-xl border flex flex-col justify-between min-h-60 transition-all ${
            activePlan.code === "worker_monthly_49" ? "bg-primary/5 border-primary" : "bg-card border-border-muted"
          }`}>
            <div>
              <span className="text-xs font-black uppercase text-foreground">Individual Worker</span>
              <span className="text-xl font-extrabold text-primary block mt-2">€49/mo</span>
              <p className="text-[10px] text-muted-foreground mt-2 leading-relaxed">
                Personal tools to log hours, shift swaps, pay check records, and doctor notes.
              </p>
            </div>
            {activePlan.code === "worker_monthly_49" ? (
              <span className="w-full text-center py-2 text-[10px] font-bold text-muted-foreground bg-secondary rounded-lg uppercase tracking-wider block mt-4 border border-border-muted">
                Active Plan
              </span>
            ) : (
              <button
                onClick={() => handleSubscribeMock("worker_monthly_49")}
                className="w-full py-2 rounded-lg bg-secondary hover:bg-secondary/80 text-[10px] font-bold text-foreground uppercase tracking-wider block mt-4 border border-border-muted transition-all"
              >
                {stripeLoadingPlan === "worker_monthly_49" ? "Connecting Stripe..." : "Downgrade Plan"}
              </button>
            )}
          </div>

          {/* Team Leader Plan */}
          <div className={`p-5 rounded-xl border flex flex-col justify-between min-h-60 transition-all ${
            activePlan.code === "team_monthly_199" ? "bg-primary/5 border-primary" : "bg-card border-border-muted"
          }`}>
            <div>
              <span className="text-xs font-black uppercase text-foreground">Team Leader</span>
              <span className="text-xl font-extrabold text-primary block mt-2">€199/mo</span>
              <p className="text-[10px] text-muted-foreground mt-2 leading-relaxed">
                Coordinate shift schedules, approve expenses, audit team timesheets, up to 10 crew.
              </p>
            </div>
            {activePlan.code === "team_monthly_199" ? (
              <span className="w-full text-center py-2 text-[10px] font-bold text-muted-foreground bg-secondary rounded-lg uppercase tracking-wider block mt-4 border border-border-muted">
                Active Plan
              </span>
            ) : (
              <button
                onClick={() => handleSubscribeMock("team_monthly_199")}
                className="w-full py-2 rounded-lg bg-primary hover:bg-primary/90 text-[10px] font-extrabold text-primary-foreground uppercase tracking-wider block mt-4 transition-all"
              >
                {stripeLoadingPlan === "team_monthly_199" ? "Connecting Stripe..." : "Upgrade Plan"}
              </button>
            )}
          </div>

          {/* Enterprise Plan */}
          <div className={`p-5 rounded-xl border flex flex-col justify-between min-h-60 transition-all ${
            activePlan.code === "enterprise_monthly_999" ? "bg-primary/5 border-primary" : "bg-card border-border-muted"
          }`}>
            <div>
              <span className="text-xs font-black uppercase text-foreground">Enterprise Plan</span>
              <span className="text-xl font-extrabold text-primary block mt-2">€999/mo</span>
              <p className="text-[10px] text-muted-foreground mt-2 leading-relaxed">
                Unlimited plant crews, full Admin console panel, custom PDF parser API integration.
              </p>
            </div>
            {activePlan.code === "enterprise_monthly_999" ? (
              <span className="w-full text-center py-2 text-[10px] font-bold text-muted-foreground bg-secondary rounded-lg uppercase tracking-wider block mt-4 border border-border-muted">
                Active Plan
              </span>
            ) : (
              <button
                onClick={() => handleSubscribeMock("enterprise_monthly_999")}
                className="w-full py-2 rounded-lg bg-secondary hover:bg-secondary/80 text-[10px] font-bold text-foreground uppercase tracking-wider block mt-4 border border-border-muted transition-all"
              >
                {stripeLoadingPlan === "enterprise_monthly_999" ? "Connecting Stripe..." : "Upgrade Plan"}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Invoice Ledger Table */}
      <div className="premium-card overflow-hidden">
        <span className="block p-5 text-[10px] font-bold text-muted-foreground uppercase tracking-widest border-b border-border-muted bg-secondary/15">
          Stripe Invoice History
        </span>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-secondary/40 text-muted-foreground border-b border-border-muted font-bold uppercase tracking-wider text-[10px]">
                <th className="p-4">Invoice Reference</th>
                <th className="p-4">Billing Date</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-muted">
              {mockInvoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-secondary/20 transition-all font-medium">
                  <td className="p-4 font-bold text-foreground">{inv.id}</td>
                  <td className="p-4 text-muted-foreground">{inv.date}</td>
                  <td className="p-4 font-bold">{inv.amount}</td>
                  <td className="p-4">
                    <span className="inline-flex px-2 py-0.5 rounded text-[9px] font-bold uppercase bg-success/15 text-success">
                      {inv.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => alert(`Downloading Invoice PDF: ${inv.id}`)}
                      className="p-1 rounded bg-secondary hover:bg-primary/10 text-muted-foreground hover:text-primary transition-all border border-border-muted"
                    >
                      <Download className="w-3.5 h-3.5" />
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
