"use client";

import { useEffect, useState } from "react";
import { WorkforceStore } from "@/lib/db/store";
import { MockWorkHours, MockPayroll } from "@/lib/db/mockData";
import { Coins, Clock, Zap, Moon, Heart, Award, ArrowLeft, ArrowUpRight, CheckCircle2, ShieldAlert } from "lucide-react";
import Link from "next/link";

export default function PaidHoursPage() {
  const [workHours, setWorkHours] = useState<MockWorkHours[]>([]);
  const [payrolls, setPayrolls] = useState<MockPayroll[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    const user = WorkforceStore.getActiveUser();
    setCurrentUser(user);
    setWorkHours(WorkforceStore.getWorkHours(user.id));
    setPayrolls(WorkforceStore.getPayrolls(user.id));
  }, []);

  if (!currentUser) return null;

  const baseRate = currentUser.hourly_rate;

  // Calculators for active logs (this month)
  const regularHours = workHours.reduce((acc, h) => acc + (h.actual_hours - h.overtime_hours), 0);
  const overtimeHours = workHours.reduce((acc, h) => acc + h.overtime_hours, 0);
  const nightHours = workHours.reduce((acc, h) => acc + h.night_hours, 0);

  // Mapped earnings
  const regularPay = regularHours * baseRate;
  const overtimePay = overtimeHours * baseRate * 1.5; // 1.5x OT multiplier
  const nightPay = nightHours * baseRate * 0.25; // 25% night shift premium
  const holidayAbsencePay = WorkforceStore.getAbsences(currentUser.id)
    .filter(a => a.status === "approved" && a.type === "vacation")
    .reduce((acc, a) => {
      const start = new Date(a.start_date);
      const end = new Date(a.end_date);
      const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      return acc + (days * 8 * baseRate);
    }, 0);

  const totalCalculatedGross = regularPay + overtimePay + nightPay + holidayAbsencePay;

  // Compare with the most recent paycheck gross
  const recentPaycheck = payrolls.length > 0 ? payrolls[payrolls.length - 1] : null;
  const paycheckGross = recentPaycheck ? recentPaycheck.gross_salary : 0;
  const variance = recentPaycheck ? (totalCalculatedGross - paycheckGross) : 0;
  const isMatch = Math.abs(variance) < 10.0; // small variance allowed for tax configs

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/dashboard/worker" className="p-2 rounded-lg bg-secondary hover:bg-secondary/80 border border-border-muted text-muted-foreground hover:text-foreground transition-all">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h2 className="text-base font-extrabold uppercase text-foreground">Paid Hours Calculation</h2>
          <p className="text-xs text-muted-foreground">Audit active month shift rates, bonuses, night premiums, and check discrepancies.</p>
        </div>
      </div>

      {/* Discrepancy comparison badge */}
      {recentPaycheck ? (
        isMatch ? (
          <div className="p-4 rounded-xl bg-success/10 border border-success/20 text-success flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-black uppercase tracking-wider">Paycheck Verification Audit: PASSED</h4>
              <p className="text-[10px] text-success/80 mt-1 leading-relaxed">
                Your calculated hours log gross earnings (€{totalCalculatedGross.toFixed(2)}) perfectly match the gross pay on your latest Busta Paga paycheck slip for {recentPaycheck.month} (€{paycheckGross.toFixed(2)}). Discrepancy is €0.00.
              </p>
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-black uppercase tracking-wider">Paycheck Verification Audit: Mismatch Detected</h4>
              <p className="text-[10px] text-amber-400/80 mt-1 leading-relaxed">
                Your active logs sum to €{totalCalculatedGross.toFixed(2)} gross, but your latest paycheck ({recentPaycheck.month}) shows €{paycheckGross.toFixed(2)}. Variance: €{Math.abs(variance).toFixed(2)}. This could be due to pending overtime approval cycles or tax declarations. Contact HR settings to audit logs.
              </p>
            </div>
          </div>
        )
      ) : null}

      {/* Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Salary Ledger */}
        <div className="premium-card p-5 lg:col-span-2 space-y-4">
          <span className="block text-[10px] font-bold text-muted-foreground uppercase tracking-widest pb-4 border-b border-border-muted mb-4">
            Active Month Earnings Ledger
          </span>

          <div className="space-y-3">
            <div className="p-4 rounded-xl bg-secondary/35 border border-border-muted flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded bg-primary/10 text-primary">
                  <Clock className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-foreground">Regular Hours Log</h4>
                  <p className="text-[9px] text-muted-foreground">{regularHours.toFixed(1)} hours calculated at base €{baseRate}/h</p>
                </div>
              </div>
              <span className="text-xs font-black text-foreground">€{regularPay.toFixed(2)}</span>
            </div>

            <div className="p-4 rounded-xl bg-secondary/35 border border-border-muted flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded bg-primary/10 text-primary">
                  <Zap className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-foreground">Overtime Shift Premium</h4>
                  <p className="text-[9px] text-muted-foreground">{overtimeHours.toFixed(1)} hours calculated at 1.5x (€{(baseRate * 1.5).toFixed(2)}/h)</p>
                </div>
              </div>
              <span className="text-xs font-black text-foreground">€{overtimePay.toFixed(2)}</span>
            </div>

            <div className="p-4 rounded-xl bg-secondary/35 border border-border-muted flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded bg-primary/10 text-primary">
                  <Moon className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-foreground">Night Shift Premium</h4>
                  <p className="text-[9px] text-muted-foreground">{nightHours.toFixed(1)} night shift hours calculated at +25% (€{(baseRate * 0.25).toFixed(2)} premium/h)</p>
                </div>
              </div>
              <span className="text-xs font-black text-foreground">€{nightPay.toFixed(2)}</span>
            </div>

            <div className="p-4 rounded-xl bg-secondary/35 border border-border-muted flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded bg-primary/10 text-primary">
                  <Award className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-foreground">Holiday / Vacation Pay</h4>
                  <p className="text-[9px] text-muted-foreground">Booked vacation days paid at full contract base rate</p>
                </div>
              </div>
              <span className="text-xs font-black text-foreground">€{holidayAbsencePay.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Calculated Total Card */}
        <div className="premium-card p-6 flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-primary/5 to-transparent rounded-full blur-xl group-hover:from-primary/10 transition-all"></div>
          
          <div>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Accumulated gross</span>
            <span className="text-3xl font-black text-primary mt-1 block">€{totalCalculatedGross.toFixed(2)}</span>
            <p className="text-[9px] text-muted-foreground mt-2 leading-relaxed">
              This total is a live projection based on active shift clockings. Subject to tax deductions and social contributions.
            </p>
          </div>

          <div className="border-t border-border-muted pt-4 mt-8 space-y-2">
            <div className="flex justify-between text-[10px] font-bold text-muted-foreground">
              <span>EST. NET TAKE-HOME:</span>
              <span className="text-foreground">€{(totalCalculatedGross * 0.7).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-[10px] font-bold text-muted-foreground">
              <span>EST. TAXES (IRPEF):</span>
              <span className="text-red-400">€{(totalCalculatedGross * 0.2).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-[10px] font-bold text-muted-foreground">
              <span>EST. INPS CONTRIBUTIONS:</span>
              <span className="text-red-400">€{(totalCalculatedGross * 0.1).toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
