"use client";

import { useEffect, useState } from "react";
import { WorkforceStore } from "@/lib/db/store";
import { MockExpense, MockUser } from "@/lib/db/mockData";
import { Receipt, Plus, Upload, Eye, FileText, CheckCircle2, XCircle, Clock, Inbox } from "lucide-react";

export default function ExpenseReportsPage() {
  const [expenses, setExpenses] = useState<MockExpense[]>([]);
  const [currentUser, setCurrentUser] = useState<MockUser | null>(null);

  // Form states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [date, setDate] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<'meals' | 'travel' | 'tools' | 'receipts' | 'other'>("meals");
  const [notes, setNotes] = useState("");
  const [receiptAttached, setReceiptAttached] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const refreshExpenses = () => {
    const user = WorkforceStore.getActiveUser();
    setCurrentUser(user);

    if (user.role === "worker") {
      setExpenses(WorkforceStore.getExpenses(user.id));
    } else {
      setExpenses(WorkforceStore.getAllExpenses());
    }
  };

  useEffect(() => {
    refreshExpenses();
  }, []);

  const handleExpenseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !date || !amount) return;

    WorkforceStore.addExpense({
      user_id: currentUser.id,
      user_name: currentUser.full_name,
      date,
      amount: parseFloat(amount) || 0,
      category,
      receipt_url: receiptAttached ? "receipt_attachment_scan.jpg" : undefined,
      notes,
    });

    refreshExpenses();
    setIsFormOpen(false);
    setDate("");
    setAmount("");
    setNotes("");
    setReceiptAttached(false);

    // Notify
    WorkforceStore.addNotification({
      user_id: currentUser.id,
      title: "Expense Report Submitted",
      message: `Your €${amount} claim for ${category} has been submitted for manager approval.`,
      is_read: false,
    });
  };

  const handleUploadSimulate = () => {
    setIsUploading(true);
    setTimeout(() => {
      setIsUploading(false);
      setReceiptAttached(true);
    }, 1200);
  };

  const handleManagerAction = (id: string, status: 'approved' | 'rejected') => {
    // Locate corresponding approval ID first
    const approvals = WorkforceStore.getApprovals();
    const app = approvals.find(a => a.type === "expense" && a.target_id === id);
    
    if (app) {
      WorkforceStore.updateApprovalStatus(app.id, status);
    } else {
      // Direct update
      WorkforceStore.updateExpenseStatus(id, status);
    }
    
    refreshExpenses();
  };

  if (!currentUser) return null;

  const isManager = currentUser.role === "manager" || currentUser.role === "admin";
  const approvedTotal = expenses
    .filter(e => e.status === "approved" && (isManager ? true : e.user_id === currentUser.id))
    .reduce((acc, e) => acc + e.amount, 0);

  const pendingCount = expenses.filter(e => e.status === "pending").length;

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-extrabold uppercase text-foreground">
            Expense Reports
          </h2>
          <p className="text-xs text-muted-foreground">
            {isManager
              ? "Oversee team receipt claims, approve steel toe boots reimbursements or travel tickets."
              : "Submit meal receipts, safety equipment tools purchase details, or travel tickets."}
          </p>
        </div>

        {!isManager && (
          <button
            onClick={() => setIsFormOpen(true)}
            className="w-full sm:w-auto px-4 py-2 rounded-lg bg-primary hover:bg-primary/95 text-primary-foreground text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md shadow-primary/10"
          >
            <Plus className="w-4 h-4" />
            <span>Submit Expense</span>
          </button>
        )}
      </div>

      {/* KPI stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="premium-card p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-primary/10 border border-primary/20 text-primary">
            <Receipt className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
              Total Approved Expenses
            </span>
            <span className="text-xl font-extrabold text-foreground mt-0.5 block">
              €{approvedTotal.toFixed(2)}
            </span>
          </div>
        </div>

        <div className="premium-card p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-primary/15 border border-primary/20 text-primary">
            <Clock className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
              Awaiting Approvals
            </span>
            <span className="text-xl font-extrabold text-primary mt-0.5 block">
              {pendingCount} Pending
            </span>
          </div>
        </div>

        <div className="premium-card p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-secondary border border-border-muted text-muted-foreground">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
              Sync Category Mappings
            </span>
            <span className="text-xs font-extrabold text-foreground mt-1.5 block">
              Synced with monthly Paychecks
            </span>
          </div>
        </div>
      </div>

      {/* Expense ledger list */}
      <div className="premium-card overflow-hidden">
        <span className="block p-5 text-[10px] font-bold text-muted-foreground uppercase tracking-widest border-b border-border-muted">
          Expense Claim Logs
        </span>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-secondary/45 text-muted-foreground border-b border-border-muted font-bold uppercase tracking-wider text-[10px]">
                <th className="p-4">Date</th>
                {isManager && <th className="p-4">Worker</th>}
                <th className="p-4">Category</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Notes Description</th>
                <th className="p-4">Receipt</th>
                <th className="p-4 text-right">Status / Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-muted">
              {expenses.map((e) => (
                <tr key={e.id} className="hover:bg-secondary/20 transition-all font-medium">
                  <td className="p-4 font-bold text-foreground">{e.date}</td>
                  {isManager && <td className="p-4 font-bold">{e.user_name}</td>}
                  <td className="p-4 uppercase text-primary font-bold text-[10px]">{e.category}</td>
                  <td className="p-4 font-black text-foreground">€{e.amount.toFixed(2)}</td>
                  <td className="p-4 text-muted-foreground">{e.notes}</td>
                  <td className="p-4">
                    {e.receipt_url ? (
                      <span className="inline-flex items-center gap-1 text-[10px] text-primary hover:underline cursor-pointer">
                        <Eye className="w-3.5 h-3.5" />
                        <span>receipt_scan.jpg</span>
                      </span>
                    ) : (
                      <span className="text-muted-foreground">No Attachment</span>
                    )}
                  </td>
                  <td className="p-4 text-right">
                    {isManager && e.status === "pending" ? (
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleManagerAction(e.id, "approved")}
                          className="px-2.5 py-1 rounded bg-success/15 hover:bg-success text-success hover:text-primary-foreground font-extrabold text-[9px] uppercase tracking-wider transition-all border border-success/20"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleManagerAction(e.id, "rejected")}
                          className="px-2.5 py-1 rounded bg-destructive/15 hover:bg-destructive text-destructive hover:text-primary-foreground font-extrabold text-[9px] uppercase tracking-wider transition-all border border-destructive/20"
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <span className={`inline-flex px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                        e.status === "approved"
                          ? "bg-success/10 text-success"
                          : e.status === "rejected"
                          ? "bg-destructive/10 text-destructive"
                          : "bg-warning/10 text-warning"
                      }`}>
                        {e.status}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {expenses.length === 0 && (
                <tr>
                  <td colSpan={isManager ? 7 : 6} className="p-8 text-center text-muted-foreground">
                    <Inbox className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                    <span>No expense reports filed.</span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Submit Expense Modal (Worker) */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="premium-card max-w-md w-full p-6 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-border-muted mb-4">
              <h3 className="text-sm font-extrabold uppercase text-foreground">
                File Expense Receipt
              </h3>
              <button
                onClick={() => setIsFormOpen(false)}
                className="text-xs text-muted-foreground hover:text-foreground font-bold"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleExpenseSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                    Date of Expense
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 rounded bg-secondary border border-border-muted text-xs focus:outline-none focus:border-primary/50 text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                    Amount (€)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 rounded bg-secondary border border-border-muted text-xs focus:outline-none focus:border-primary/50 text-foreground"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="mt-1 block w-full px-3 py-2 rounded bg-secondary border border-border-muted text-xs focus:outline-none focus:border-primary/50 text-foreground"
                >
                  <option value="meals">Meals & Food</option>
                  <option value="travel">Travel & Transport</option>
                  <option value="tools">Safety Tools & Uniforms</option>
                  <option value="receipts">Materials Purchases</option>
                  <option value="other">Other Expense</option>
                </select>
              </div>

              <div>
                <label className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                  Supporting Notes
                </label>
                <textarea
                  required
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 rounded bg-secondary border border-border-muted text-xs focus:outline-none focus:border-primary/50 text-foreground resize-none"
                  placeholder="e.g. Train ticket to Milano Unit for compacting assembly unit training..."
                />
              </div>

              <div>
                <label className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest mb-1.5">
                  Receipt Upload
                </label>
                <div className="border border-dashed border-border-muted rounded-xl p-5 text-center flex flex-col items-center justify-center gap-3 bg-secondary/20">
                  <Receipt className="w-5 h-5 text-primary" />
                  <button
                    type="button"
                    onClick={handleUploadSimulate}
                    disabled={isUploading}
                    className="px-3 py-1.5 rounded bg-card hover:bg-secondary border border-primary/20 text-[9px] font-extrabold text-primary uppercase tracking-wider flex items-center gap-1 transition-all disabled:opacity-50"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    {isUploading ? "Uploading receipt..." : (receiptAttached ? "Receipt Attached!" : "Upload Receipt Scan")}
                  </button>
                  {receiptAttached && (
                    <span className="text-[9px] text-success font-semibold">
                      ✓ receipt_attachment_scan.jpg successfully attached.
                    </span>
                  )}
                </div>
              </div>

              <button
                type="submit"
                className="w-full mt-4 py-3 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-extrabold text-xs uppercase tracking-wider transition-all"
              >
                Submit Expense Claim
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
