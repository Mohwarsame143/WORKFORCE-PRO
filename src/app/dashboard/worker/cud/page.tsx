"use client";

import { useEffect, useState } from "react";
import { WorkforceStore } from "@/lib/db/store";
import { MockCud } from "@/lib/db/mockData";
import { FileCheck, Upload, Download, Eye, Plus, Sparkles } from "lucide-react";

export default function CudPage() {
  const [cuds, setCuds] = useState<MockCud[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  
  // Form states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [year, setYear] = useState("2026");
  const [annualIncome, setAnnualIncome] = useState("36400.00");
  const [taxesPaid, setTaxesPaid] = useState("7800.00");
  const [deductions, setDeductions] = useState("2000.00");
  
  // OCR states
  const [isOcrExtracting, setIsOcrExtracting] = useState(false);
  const [ocrSuccessMsg, setOcrSuccessMsg] = useState("");

  const refreshCuds = (userId: string) => {
    const data = WorkforceStore.getCuds(userId);
    data.sort((a, b) => b.year - a.year); // recent first
    setCuds(data);
  };

  useEffect(() => {
    const user = WorkforceStore.getActiveUser();
    setCurrentUser(user);
    refreshCuds(user.id);
  }, []);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    const newCud: Omit<MockCud, 'id'> = {
      user_id: currentUser.id,
      year: parseInt(year) || new Date().getFullYear(),
      annual_income: parseFloat(annualIncome) || 0,
      taxes_paid: parseFloat(taxesPaid) || 0,
      deductions: parseFloat(deductions) || 0,
      file_url: "uploaded_cud.pdf",
    };

    WorkforceStore.addCud(newCud);
    refreshCuds(currentUser.id);
    setIsFormOpen(false);

    // Notify
    WorkforceStore.addNotification({
      user_id: currentUser.id,
      title: "New CUD Tax Document Uploaded",
      message: `Tax declaration details for the year ${year} have been logged successfully.`,
      is_read: false,
    });
  };

  const handleOcrMock = () => {
    setIsOcrExtracting(true);
    setOcrSuccessMsg("");
    setTimeout(() => {
      setYear("2026");
      setAnnualIncome("37200.00");
      setTaxesPaid("8100.00");
      setDeductions("2200.00");
      setIsOcrExtracting(false);
      setOcrSuccessMsg("OCR Complete: Successfully extracted annual metrics from 2026 CUD certificate.");
    }, 2000);
  };

  const handleExportCSV = () => {
    let csv = "Year,Annual Income (€),Taxes Paid (€),Deductions (€)\n";
    cuds.forEach(c => {
      csv += `${c.year},${c.annual_income},${c.taxes_paid},${c.deductions}\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `cud_archive_${currentUser?.full_name.replace(" ", "_")}.csv`);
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
            Certificazione Unica (CUD Statements)
          </h2>
          <p className="text-xs text-muted-foreground">
            Access your yearly tax certificates, analyze historical incomes, and download CSV reviews.
          </p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <button
            onClick={() => setIsFormOpen(true)}
            className="flex-1 sm:flex-initial px-4 py-2 rounded-lg bg-primary hover:bg-primary/95 text-primary-foreground text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md shadow-primary/10"
          >
            <Plus className="w-4 h-4" />
            <span>Upload CUD</span>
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

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {cuds.slice(0, 3).map((c) => (
          <div key={c.id} className="premium-card p-5 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-primary/5 to-transparent rounded-full blur-xl group-hover:from-primary/10 transition-all"></div>
            
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded uppercase tracking-wider">
                Year {c.year}
              </span>
              <FileCheck className="w-4 h-4 text-muted-foreground" />
            </div>

            <div className="mt-4 space-y-2">
              <div className="flex justify-between items-baseline">
                <span className="text-[10px] font-bold text-muted-foreground uppercase">Annual Income</span>
                <span className="text-base font-extrabold text-foreground">€{c.annual_income.toLocaleString("it-IT", { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="text-[10px] font-bold text-muted-foreground uppercase">Taxes Paid</span>
                <span className="text-xs font-bold text-red-400">€{c.taxes_paid.toLocaleString("it-IT", { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between items-baseline border-t border-border-muted pt-2 mt-1">
                <span className="text-[10px] font-bold text-muted-foreground uppercase">Deductions Applied</span>
                <span className="text-xs font-bold text-success">€{c.deductions.toLocaleString("it-IT", { minimumFractionDigits: 2 })}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* CUD Data Table */}
      <div className="premium-card overflow-hidden">
        <span className="block p-5 text-[10px] font-bold text-muted-foreground uppercase tracking-widest border-b border-border-muted">
          CUD Archive Records
        </span>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-secondary/45 text-muted-foreground border-b border-border-muted font-bold uppercase tracking-wider text-[10px]">
                <th className="p-4">Tax Year</th>
                <th className="p-4">Annual Declared Income</th>
                <th className="p-4">IRPEF Taxes Paid</th>
                <th className="p-4">Deductions Applied</th>
                <th className="p-4">Document File</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-muted">
              {cuds.map((c) => (
                <tr key={c.id} className="hover:bg-secondary/20 transition-all font-medium">
                  <td className="p-4 font-bold text-foreground">{c.year}</td>
                  <td className="p-4 font-bold text-primary">€{c.annual_income.toFixed(2)}</td>
                  <td className="p-4 text-red-400">€{c.taxes_paid.toFixed(2)}</td>
                  <td className="p-4 text-success">€{c.deductions.toFixed(2)}</td>
                  <td className="p-4 text-muted-foreground font-semibold flex items-center gap-1.5">
                    <FileCheck className="w-4.5 h-4.5 text-primary" />
                    <span>CUD_{c.year}_Rossi.pdf</span>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => alert("Viewing PDF preview of CUD " + c.year)}
                      className="p-1 rounded bg-secondary hover:bg-primary/10 text-muted-foreground hover:text-primary transition-all"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
              {cuds.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-muted-foreground">
                    No CUD tax certificates registered. Click "Upload CUD" to log your first record.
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
                Upload & Register CUD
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
                <p className="text-xs font-bold text-foreground">Smart CUD PDF Parser</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  WORKFORCE PRO will automatically scan page boxes for taxable annual incomes.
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
              <div>
                <label className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                  Taxation Year
                </label>
                <input
                  type="number"
                  min="2000"
                  max="2100"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 rounded bg-secondary border border-border-muted text-xs focus:outline-none focus:border-primary/50 text-foreground"
                />
              </div>

              <div>
                <label className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                  Annual Declared Gross Income (€)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={annualIncome}
                  onChange={(e) => setAnnualIncome(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 rounded bg-secondary border border-border-muted text-xs focus:outline-none focus:border-primary/50 text-foreground"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                    IRPEF Taxes Paid (€)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={taxesPaid}
                    onChange={(e) => setTaxesPaid(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 rounded bg-secondary border border-border-muted text-xs focus:outline-none focus:border-primary/50 text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                    Deductions Claimed (€)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={deductions}
                    onChange={(e) => setDeductions(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 rounded bg-secondary border border-border-muted text-xs focus:outline-none focus:border-primary/50 text-foreground"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full mt-4 py-3 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-extrabold text-xs uppercase tracking-wider transition-all"
              >
                Register CUD Document
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
