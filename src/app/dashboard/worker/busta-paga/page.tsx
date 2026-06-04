"use client";

import { useEffect, useState } from "react";
import { WorkforceStore } from "@/lib/db/store";
import { MockPayroll } from "@/lib/db/mockData";
import { FileSpreadsheet, Upload, Plus, Download, Trash, Eye, ShieldAlert, Sparkles } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from "recharts";

export default function BustaPagaPage() {
  const [payrolls, setPayrolls] = useState<MockPayroll[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Form states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [month, setMonth] = useState("2026-06");
  const [grossSalary, setGrossSalary] = useState("2850.00");
  const [netSalary, setNetSalary] = useState("1980.00");
  const [overtimePay, setOvertimePay] = useState("150.00");
  const [bonuses, setBonuses] = useState("0.00");
  const [deductions, setDeductions] = useState("0.00");
  const [socialSecurity, setSocialSecurity] = useState("285.00");
  
  // OCR states
  const [isOcrExtracting, setIsOcrExtracting] = useState(false);
  const [ocrSuccessMsg, setOcrSuccessMsg] = useState("");

  const refreshPayrolls = (userId: string) => {
    const data = WorkforceStore.getPayrolls(userId);
    // Sort chronological
    data.sort((a, b) => a.month.localeCompare(b.month));
    setPayrolls(data);
  };

  useEffect(() => {
    const user = WorkforceStore.getActiveUser();
    setCurrentUser(user);
    refreshPayrolls(user.id);
  }, []);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    const newPayroll: Omit<MockPayroll, 'id'> = {
      user_id: currentUser.id,
      month,
      gross_salary: parseFloat(grossSalary) || 0,
      net_salary: parseFloat(netSalary) || 0,
      overtime_pay: parseFloat(overtimePay) || 0,
      bonuses: parseFloat(bonuses) || 0,
      deductions: parseFloat(deductions) || 0,
      social_security: parseFloat(socialSecurity) || 0,
      file_url: "uploaded_payroll.pdf",
    };

    WorkforceStore.addPayroll(newPayroll);
    refreshPayrolls(currentUser.id);
    setIsFormOpen(false);
    
    // Notify
    WorkforceStore.addNotification({
      user_id: currentUser.id,
      title: "New Payroll Slip Registered",
      message: `A manual entry for ${month} has been successfully logged.`,
      is_read: false,
    });
  };

  // Mock OCR document extraction
  const handleOcrMock = () => {
    setIsOcrExtracting(true);
    setOcrSuccessMsg("");
    setTimeout(() => {
      // Set values typical for Rossi
      setMonth("2026-07");
      setGrossSalary("2900.00");
      setNetSalary("2010.00");
      setOvertimePay("180.00");
      setBonuses("50.00");
      setDeductions("15.00");
      setSocialSecurity("290.00");
      setIsOcrExtracting(false);
      setOcrSuccessMsg("OCR Complete: Extracted payroll metrics from document for July 2026.");
    }, 2000);
  };

  // CSV Export
  const handleExportCSV = () => {
    let csv = "Month,Gross Salary (€),Net Salary (€),Overtime Pay (€),Bonuses (€),Deductions (€),Social Security (€)\n";
    payrolls.forEach(p => {
      csv += `${p.month},${p.gross_salary},${p.net_salary},${p.overtime_pay},${p.bonuses},${p.deductions},${p.social_security}\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `payroll_archive_${currentUser?.full_name.replace(" ", "_")}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-extrabold uppercase text-foreground">
            Busta Paga (Payroll Slips)
          </h2>
          <p className="text-xs text-muted-foreground">
            Analyze your income trends, upload digital pay sheets, and compare gross vs net details.
          </p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <button
            onClick={() => setIsFormOpen(true)}
            className="flex-1 sm:flex-initial px-4 py-2 rounded-lg bg-primary hover:bg-primary/95 text-primary-foreground text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md shadow-primary/10"
          >
            <Plus className="w-4 h-4" />
            <span>Add Payroll</span>
          </button>
          <button
            onClick={handleExportCSV}
            className="flex-1 sm:flex-initial px-4 py-2 rounded-lg bg-secondary hover:bg-secondary/80 border border-border-muted text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* 12-Month Comparison Chart */}
      <div className="premium-card p-5">
        <span className="block text-[10px] font-bold text-muted-foreground uppercase tracking-widest pb-4 border-b border-border-muted mb-4">
          Earnings Breakdown: Last 12 Months
        </span>
        <div className="h-72 w-full">
          {payrolls.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={payrolls.slice(-12)}>
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#0c1020", borderColor: "rgba(245, 196, 83, 0.2)", borderRadius: "8px" }}
                />
                <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: 10 }} />
                <Bar dataKey="net_salary" fill="#10b981" name="Net Salary (€)" radius={[3, 3, 0, 0]} />
                <Bar dataKey="overtime_pay" fill="#f5c453" name="Overtime Pay (€)" radius={[3, 3, 0, 0]} />
                <Bar dataKey="deductions" fill="#ef4444" name="Deductions (€)" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-muted-foreground">
              No entries logged. Add a paycheck to populate this chart.
            </div>
          )}
        </div>
      </div>

      {/* Data Table */}
      <div className="premium-card overflow-hidden">
        <span className="block p-5 text-[10px] font-bold text-muted-foreground uppercase tracking-widest border-b border-border-muted">
          Paycheck List
        </span>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-secondary/45 text-muted-foreground border-b border-border-muted font-bold uppercase tracking-wider text-[10px]">
                <th className="p-4">Month</th>
                <th className="p-4">Gross Salary</th>
                <th className="p-4">Net Salary</th>
                <th className="p-4">Overtime Pay</th>
                <th className="p-4">Bonuses</th>
                <th className="p-4">Deductions</th>
                <th className="p-4">INPS (Social)</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-muted">
              {payrolls.map((p) => (
                <tr key={p.id} className="hover:bg-secondary/20 transition-all font-medium">
                  <td className="p-4 font-bold">{p.month}</td>
                  <td className="p-4">€{p.gross_salary.toFixed(2)}</td>
                  <td className="p-4 text-success font-semibold">€{p.net_salary.toFixed(2)}</td>
                  <td className="p-4 text-primary">€{p.overtime_pay.toFixed(2)}</td>
                  <td className="p-4">€{p.bonuses.toFixed(2)}</td>
                  <td className="p-4 text-destructive">€{p.deductions.toFixed(2)}</td>
                  <td className="p-4 text-muted-foreground">€{p.social_security.toFixed(2)}</td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <a
                        href="#"
                        onClick={(e) => { e.preventDefault(); alert("Viewing PDF preview of " + p.month); }}
                        className="p-1 rounded bg-secondary hover:bg-primary/10 text-muted-foreground hover:text-primary transition-all"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </td>
                </tr>
              ))}
              {payrolls.length === 0 && (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-muted-foreground">
                    No payroll slips registered. Click "Add Payroll" to log your first record.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manual Input + OCR Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="premium-card max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-border-muted mb-4">
              <h3 className="text-sm font-extrabold uppercase text-foreground">
                Register Payroll Slip
              </h3>
              <button
                onClick={() => setIsFormOpen(false)}
                className="text-xs text-muted-foreground hover:text-foreground font-bold"
              >
                Close
              </button>
            </div>

            {/* OCR Uploader Simulation block */}
            <div className="p-4 rounded-xl border border-primary/10 bg-primary/5 flex flex-col items-center justify-center text-center gap-3 mb-6">
              <Sparkles className="w-6 h-6 text-primary animate-pulse" />
              <div>
                <p className="text-xs font-bold text-foreground">Smart PDF OCR Extraction</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  Select a PDF, and WORKFORCE PRO will extract gross, net, and overtime pay automatically.
                </p>
              </div>
              
              <button
                type="button"
                onClick={handleOcrMock}
                disabled={isOcrExtracting}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-card hover:bg-secondary border border-primary/20 text-[10px] font-extrabold text-primary uppercase tracking-wider transition-all disabled:opacity-50"
              >
                <Upload className="w-3.5 h-3.5" />
                {isOcrExtracting ? "Analyzing Document..." : "Simulate PDF Upload"}
              </button>

              {ocrSuccessMsg && (
                <div className="p-2 rounded bg-success/10 border border-success/20 text-success text-[9px] font-semibold">
                  {ocrSuccessMsg}
                </div>
              )}
            </div>

            {/* Manual Form */}
            <form onSubmit={handleManualSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                    Month
                  </label>
                  <input
                    type="month"
                    value={month}
                    onChange={(e) => setMonth(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 rounded bg-secondary border border-border-muted text-xs focus:outline-none focus:border-primary/50 text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                    Gross Salary (€)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={grossSalary}
                    onChange={(e) => setGrossSalary(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 rounded bg-secondary border border-border-muted text-xs focus:outline-none focus:border-primary/50 text-foreground"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                    Net Salary (€)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={netSalary}
                    onChange={(e) => setNetSalary(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 rounded bg-secondary border border-border-muted text-xs focus:outline-none focus:border-primary/50 text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                    Overtime Pay (€)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={overtimePay}
                    onChange={(e) => setOvertimePay(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 rounded bg-secondary border border-border-muted text-xs focus:outline-none focus:border-primary/50 text-foreground"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                    Bonuses (€)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={bonuses}
                    onChange={(e) => setBonuses(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 rounded bg-secondary border border-border-muted text-xs focus:outline-none focus:border-primary/50 text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                    Deductions (€)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={deductions}
                    onChange={(e) => setDeductions(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 rounded bg-secondary border border-border-muted text-xs focus:outline-none focus:border-primary/50 text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                    INPS (Social) (€)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={socialSecurity}
                    onChange={(e) => setSocialSecurity(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 rounded bg-secondary border border-border-muted text-xs focus:outline-none focus:border-primary/50 text-foreground"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full mt-4 py-3 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-extrabold text-xs uppercase tracking-wider transition-all"
              >
                Save Paycheck Record
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
