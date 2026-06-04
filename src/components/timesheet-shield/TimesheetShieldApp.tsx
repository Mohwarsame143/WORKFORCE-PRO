"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Copy,
  Download,
  FileText,
  Flag,
  FolderOpen,
  MessageSquare,
  ShieldCheck,
  ShieldAlert,
  Sparkles,
  Table,
  Upload,
  User,
  AlertCircle,
  Zap,
} from "lucide-react";
import { jsPDF } from "jspdf";
import {
  SEED_COMPANY,
  SEED_USERS,
  SEED_TIMESHEET_COMPARISONS,
  SEED_TIMESHEET_DISPUTES,
  SEED_TIMESHEET_EVIDENCE,
  SEED_TIMESHEET_ENTRIES,
  SEED_TIMESHEET_MISMATCHES,
  SEED_TIMESHEET_REPORTS,
  type MockTimesheetComparison,
  type MockTimesheetDispute,
  type MockTimesheetEntry,
  type MockTimesheetEvidence,
  type MockTimesheetMismatch,
  type MockTimesheetReport,
} from "@/lib/db/mockData";

const ACCEPTED_EXTENSIONS = ["pdf", "jpg", "jpeg", "png", "xlsx", "csv"];
const ACCEPTED_INPUT = ".pdf,.jpg,.jpeg,.png,.xlsx,.csv";

const formatMinutes = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const mins = Math.abs(minutes % 60);
  return `${hours}h ${mins.toString().padStart(2, "0")}m`;
};

const formatMoney = (value: number) => `€${value.toFixed(2)}`;

const formatDate = (value: string) => value;

const listClass =
  "rounded-3xl border border-border bg-card/70 p-5 shadow-sm shadow-black/10 backdrop-blur-md";

const statusClass = (severity: string) => {
  if (severity === "high") return "bg-destructive/10 text-destructive border border-destructive/30";
  if (severity === "medium") return "bg-warning/10 text-warning border border-warning/30";
  return "bg-success/10 text-success border border-success/30";
};

const downloadCsv = (filename: string, content: string) => {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

const downloadPdfDocument = (report: MockTimesheetReport) => {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  doc.setFontSize(18);
  doc.text("TimeSheet Shield™ Monthly Report", 15, 20);
  doc.setFontSize(11);
  doc.text(`Worker: ${report.user_name}`, 15, 32);
  doc.text(`Company: ${report.company_name}`, 15, 38);
  doc.text(`Month: ${report.month}`, 15, 44);

  doc.setFontSize(12);
  doc.text("Totals", 15, 56);
  doc.setFontSize(10);
  doc.text(`Worker-recorded hours: ${formatMinutes(report.worker_minutes)}`, 15, 64);
  doc.text(`Company-recorded hours: ${formatMinutes(report.company_minutes)}`, 15, 70);
  doc.text(`Payroll-paid hours: ${formatMinutes(report.payroll_minutes)}`, 15, 76);
  doc.text(`Missing minutes: ${formatMinutes(report.missing_minutes)}`, 15, 82);
  doc.text(`Estimated missing pay: ${formatMoney(report.estimated_amount)}`, 15, 88);

  doc.setFontSize(12);
  doc.text("Mismatch Summary", 15, 100);
  let lineY = 106;
  report.mismatch_summary.slice(0, 10).forEach((summary) => {
    doc.text(`• ${summary}`, 15, lineY);
    lineY += 6;
  });

  doc.setFontSize(12);
  doc.text("Evidence Files", 15, lineY + 6);
  report.evidence_list.slice(0, 8).forEach((evidence, idx) => {
    doc.setFontSize(10);
    doc.text(`• ${evidence.type}: ${evidence.name}`, 15, lineY + 12 + idx * 6);
  });

  doc.setFontSize(12);
  doc.text("Dispute Note", 15, lineY + 70);
  doc.setFontSize(10);
  doc.text(report.dispute_message, 15, lineY + 76, { maxWidth: 180 });
  doc.setFontSize(10);
  doc.text(`Prepared on: ${new Date().toLocaleDateString()}`, 15, 260);
  doc.save("timesheet-shield-report.pdf");
};

const computeScore = (comparison: MockTimesheetComparison) => {
  let score = 100;
  score -= Math.min(35, comparison.missing_minutes / 10);
  score -= comparison.unpaid_overtime ? 15 : 0;
  score -= comparison.wrong_deduction ? 10 : 0;
  score -= comparison.inconsistent_payroll ? 10 : 0;
  score -= comparison.missing_documents ? 10 : 0;
  score -= comparison.repeated_mismatch ? 10 : 0;
  return Math.max(0, Math.min(100, Math.round(score)));
};

const buildDisputeMessage = (language: string, comparison: MockTimesheetComparison) => {
  if (!comparison) return "";
  if (language === "it") {
    return `Buongiorno,

Ho verificato il confronto tra il mio foglio ore personale e i documenti ufficiali del mese di ${comparison.month}. Ho riscontrato una possibile discrepanza di ${formatMinutes(comparison.missing_minutes)} rispetto alle ore lavorate dichiarate e un totale stimato mancante di ${formatMoney(comparison.estimated_amount)}.

Chiedo gentilmente di verificare il calcolo del ${comparison.missing_label} e di confermare se le ore di straordinario, le pause e i premi festivi siano stati applicati correttamente.

Resto a disposizione per fornire i documenti di supporto e per aggiornare insieme la prossima busta paga.`;
  }

  return `Hello,

I reviewed the comparison between my personal timesheet and the official company records for ${comparison.month}. I found a possible difference of ${formatMinutes(comparison.missing_minutes)} and an estimated missing pay of ${formatMoney(comparison.estimated_amount)}.

Please verify whether overtime, break deductions, and holiday/night shift premiums were calculated correctly. I would appreciate confirmation from HR/payroll and a review of the attached documents.

Thank you for checking this possible mismatch.`;
};

const getMismatchExplanation = (mismatch: MockTimesheetMismatch) => {
  if (!mismatch) {
    return "Select a mismatch row to explain the difference in simple language.";
  }

  const diffMinutes = mismatch.missing_minutes;
  const earned = formatMoney(mismatch.estimated_amount);
  return `Possible mismatch detected on ${mismatch.date}. The worker recorded ${formatMinutes(mismatch.personal_minutes)}, while the company logged ${formatMinutes(mismatch.company_minutes)} and payroll paid ${formatMinutes(mismatch.payroll_minutes)}. The estimated difference is ${earned}. Please confirm which document is correct and ask HR to verify ${mismatch.mismatch_type.replace(/_/g, " ")}.`;
};

const getFileHash = (file: File) => {
  let hash = 0;
  const text = `${file.name}:${file.size}:${file.lastModified}`;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash << 5) - hash + text.charCodeAt(i);
    hash |= 0;
  }
  return `ts-${Math.abs(hash).toString(36)}`;
};

const getFileIcon = (type: string) => {
  const ext = type.toLowerCase();
  if (ext.includes("pdf")) return "PDF";
  if (ext.includes("xls")) return "XLSX";
  if (ext.includes("csv")) return "CSV";
  if (ext.includes("jpg") || ext.includes("jpeg") || ext.includes("png")) return "Image";
  return "File";
};

const getStatusPill = (status: string) => {
  if (status === "approved") return "bg-success/15 text-success";
  if (status === "pending") return "bg-warning/15 text-warning";
  if (status === "rejected") return "bg-destructive/15 text-destructive";
  return "bg-muted/20 text-muted-foreground";
};

const sectionHeading = (title: string, subtitle: string) => (
  <div className="mb-8">
    <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.28em] text-primary font-black">
      <ShieldCheck className="w-4 h-4" />
      <span>{title}</span>
    </div>
    <h2 className="mt-4 text-3xl font-black tracking-tight text-foreground">{title}</h2>
    <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">{subtitle}</p>
  </div>
);

const getSourceLabel = (source: string) => {
  if (source === "personal") return "Personal timesheet";
  if (source === "company") return "Official company record";
  return "Payroll slip";
};

export function TimesheetShieldOverview() {
  return (
    <div className="space-y-10 pb-16">
      <section className="rounded-[32px] border border-border bg-card/80 p-8 shadow-[0_20px_80px_-45px_rgba(245,196,83,0.55)] backdrop-blur-xl">
        <div className="grid gap-8 lg:grid-cols-[1.3fr_0.9fr] lg:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.35em] text-primary">
              TimeSheet Shield™ Premium
            </span>
            <h1 className="mt-6 text-4xl font-black tracking-tight text-foreground sm:text-5xl">
              Protect every worked minute and every euro earned.
            </h1>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-muted-foreground">
              Upload handwritten timesheets, official payroll documents and attendance reports, then compare everything with a smart mismatch engine built for Italian payroll protection.
            </p>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <Link href="/timesheet-shield/upload" className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground transition hover:bg-primary/90">
                Upload timesheets
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/timesheet-shield/compare" className="inline-flex items-center justify-center gap-2 rounded-2xl border border-border bg-white/5 px-6 py-3 text-sm font-semibold text-foreground transition hover:border-primary/50">
                Start comparison
                <ShieldCheck className="w-4 h-4" />
              </Link>
            </div>
          </div>
          <div className="rounded-[28px] border border-primary/15 bg-primary/5 p-8 shadow-inner shadow-black/10">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-background/90 px-4 py-2 text-[11px] uppercase tracking-[0.35em] text-primary font-black">
              <Sparkles className="w-4 h-4" /> Premium Alerts
            </div>
            <div className="space-y-4 text-sm text-muted-foreground">
              <div className="rounded-3xl border border-primary/10 bg-background/80 p-4">
                <div className="font-semibold text-foreground">Missing minutes this month</div>
                <div className="mt-2 text-3xl font-black text-primary">2h 15m</div>
              </div>
              <div className="rounded-3xl border border-primary/10 bg-background/80 p-4">
                <div className="font-semibold text-foreground">Estimated missing pay</div>
                <div className="mt-2 text-3xl font-black text-primary">€47.75</div>
              </div>
              <div className="rounded-3xl border border-primary/10 bg-background/80 p-4">
                <div className="font-semibold text-foreground">Protection Score</div>
                <div className="mt-2 flex items-center gap-2 text-3xl font-black text-success">82 / 100</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-3">
        <div className="rounded-3xl border border-border bg-card/80 p-6">
          <div className="flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-primary font-black">
            <ShieldCheck className="w-4 h-4" /> Threat detection
          </div>
          <h2 className="mt-4 text-2xl font-black">Smart comparison engine</h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            Detect missing minutes, unpaid overtime, wrong deductions, and payroll inconsistencies across your personal hours and official company records.
          </p>
        </div>
        <div className="rounded-3xl border border-border bg-card/80 p-6">
          <div className="flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-primary font-black">
            <FileText className="w-4 h-4" /> Document protection
          </div>
          <h2 className="mt-4 text-2xl font-black">Evidence locker</h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            Store every upload, payroll slip, screenshot and approval record in a secure evidence locker with version history and digital audit trails.
          </p>
        </div>
        <div className="rounded-3xl border border-border bg-card/80 p-6">
          <div className="flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-primary font-black">
            <MessageSquare className="w-4 h-4" /> Dispute generator
          </div>
          <h2 className="mt-4 text-2xl font-black">Professional disputes</h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            Generate polite, neutral HR messages in Italian or English to request verification without accusing the company.
          </p>
        </div>
      </section>

      <section className={listClass}>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="text-xs uppercase tracking-[0.35em] text-primary font-black">How it works</div>
            <h2 className="mt-4 text-2xl font-black">One path to protect payroll accuracy</h2>
          </div>
          <Link href="/timesheet-shield/reports" className="inline-flex items-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground transition hover:bg-primary/90">
            View monthly reports
            <Download className="w-4 h-4" />
          </Link>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[
            { title: "Upload documents", detail: "Personal timesheets, payroll and attendance reports." },
            { title: "Run OCR", detail: "Extract dates, start/end times, breaks and totals." },
            { title: "Compare records", detail: "Identify unpaid minutes and wrong deductions." },
            { title: "Create disputes", detail: "Generate neutral messages ready for HR." },
          ].map((item) => (
            <div key={item.title} className="rounded-3xl border border-border p-5 bg-background/80">
              <div className="font-semibold text-foreground">{item.title}</div>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

interface SelectedFileItem {
  id: string;
  file: File;
  sourceType: "personal" | "company" | "payroll";
  status: "pending" | "ocr_ready" | "saved";
}

interface ExtractedRow {
  id: string;
  date: string;
  clock_in: string;
  clock_out: string;
  break_start: string;
  break_end: string;
  total_hours: string;
  overtime_hours: string;
  night_hours: string;
  holiday_hours: string;
  notes: string;
  location: string;
}

export function TimesheetShieldUpload() {
  const [selectedFiles, setSelectedFiles] = useState<SelectedFileItem[]>([]);
  const [selectedSource, setSelectedSource] = useState<"personal" | "company" | "payroll">("personal");
  const [extractedRows, setExtractedRows] = useState<ExtractedRow[]>([]);
  const [manualRows, setManualRows] = useState<ExtractedRow[]>([
    {
      id: "row-1",
      date: "2026-06-01",
      clock_in: "08:00",
      clock_out: "17:00",
      break_start: "12:30",
      break_end: "13:00",
      total_hours: "8.5",
      overtime_hours: "0.5",
      night_hours: "0",
      holiday_hours: "0",
      notes: "Night shift premium not included",
      location: "Milano Plant",
    },
  ]);
  const [ocrStatus, setOcrStatus] = useState<"idle" | "running" | "complete">("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [savedEvidence, setSavedEvidence] = useState<MockTimesheetEvidence[]>(SEED_TIMESHEET_EVIDENCE);

  const handleFileUpload = (files: FileList | null) => {
    if (!files) return;
    const items: SelectedFileItem[] = [];
    for (const file of Array.from(files)) {
      const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
      if (!ACCEPTED_EXTENSIONS.includes(extension)) continue;
      items.push({
        id: `${file.name}-${file.size}-${file.lastModified}`,
        file,
        sourceType: selectedSource,
        status: "pending",
      });
    }
    if (items.length === 0) {
      setMessage("Select PDF, JPG, PNG, XLSX or CSV files.");
      return;
    }
    setSelectedFiles((current) => [...current, ...items]);
    setMessage(null);
  };

  const runOcr = () => {
    if (selectedFiles.length === 0) {
      setMessage("Pick at least one file to begin OCR extraction.");
      return;
    }
    setOcrStatus("running");
    setTimeout(() => {
      const rows = selectedFiles.map((item, index) => ({
        id: `ocr-${item.id}`,
        date: `2026-06-${10 + index}`,
        clock_in: index % 2 === 0 ? "08:00" : "07:50",
        clock_out: index % 2 === 0 ? "17:00" : "17:20",
        break_start: "12:30",
        break_end: "13:00",
        total_hours: index % 2 === 0 ? "8.5" : "9.0",
        overtime_hours: index % 2 === 0 ? "0.5" : "1.0",
        night_hours: index % 2 === 0 ? "0" : "0.0",
        holiday_hours: "0",
        notes: item.sourceType === "company" ? "Company record line" : "Personal handwritten entry",
        location: "Milano Plant",
      }));
      setExtractedRows(rows);
      setOcrStatus("complete");
      setMessage("OCR extraction complete. Review and correct any rows below.");
    }, 750);
  };

  const saveEvidence = () => {
    if (selectedFiles.length === 0) {
      setMessage("Upload files before saving them to the evidence locker.");
      return;
    }
    const nextEvidence = selectedFiles.map((item) => ({
      id: getFileHash(item.file),
      user_id: SEED_USERS[0].id,
      company_id: SEED_COMPANY.id,
      document_type: item.sourceType === "personal" ? "payroll_slip" : item.sourceType === "company" ? "safety_document" : "payroll_slip",
      upload_date: new Date().toISOString(),
      file_hash: getFileHash(item.file),
      file_name: item.file.name,
      file_type: item.file.type || item.file.name.split(".").pop() || "unknown",
      notes: `Uploaded as ${getSourceLabel(item.sourceType)} evidence`,
      version: 1,
    }));
    setSavedEvidence((current) => [...nextEvidence, ...current]);
    setSelectedFiles([]);
    setMessage("Evidence files saved successfully.");
  };

  const addManualRow = () => {
    setManualRows((current) => [
      ...current,
      {
        id: `manual-${Date.now()}`,
        date: "2026-06-12",
        clock_in: "08:00",
        clock_out: "17:00",
        break_start: "12:30",
        break_end: "13:00",
        total_hours: "8.5",
        overtime_hours: "0",
        night_hours: "0",
        holiday_hours: "0",
        notes: "",
        location: "",
      },
    ]);
  };

  const updateManualRow = (id: string, field: keyof ExtractedRow, value: string) => {
    setManualRows((current) =>
      current.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    );
  };

  const removeManualRow = (id: string) => {
    setManualRows((current) => current.filter((row) => row.id !== id));
  };

  const pendingCount = selectedFiles.length;
  const readyCount = extractedRows.length;

  return (
    <div className="space-y-10 pb-16">
      {sectionHeading("Dual Timesheet Upload", "Upload handwritten and official documents for OCR and evidence backup.")}

      <div className="grid gap-6 xl:grid-cols-[0.95fr_0.75fr]">
        <div className={listClass}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-foreground">Upload sources</p>
              <p className="mt-1 text-xs text-muted-foreground">Supported: PDF, JPG, PNG, XLSX, CSV.</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <select
                value={selectedSource}
                onChange={(event) => setSelectedSource(event.target.value as any)}
                className="rounded-2xl border border-border bg-background/80 px-4 py-3 text-sm text-foreground outline-none transition focus:border-primary"
              >
                <option value="personal">Personal timesheet</option>
                <option value="company">Company timesheet</option>
                <option value="payroll">Payroll slip</option>
              </select>
              <label className="cursor-pointer rounded-2xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm font-semibold text-primary transition hover:bg-primary/15">
                Select files
                <input type="file" accept={ACCEPTED_INPUT} multiple className="hidden" onChange={(event) => handleFileUpload(event.target.files)} />
              </label>
            </div>
          </div>

          <div className="mt-6 grid gap-3">
            {selectedFiles.length === 0 ? (
              <div className="rounded-3xl border border-border p-6 text-sm text-muted-foreground">No files selected yet. Choose documents to begin the dual upload process.</div>
            ) : (
              selectedFiles.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-4 rounded-3xl border border-border p-4 bg-background/80">
                  <div>
                    <div className="flex items-center gap-3 text-sm font-semibold text-foreground">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-2xl bg-primary/10 text-primary">{getFileIcon(item.file.type || item.file.name)}</span>
                      {item.file.name}
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">{item.sourceType.toUpperCase()} • {(item.file.size / 1024).toFixed(1)} KB</div>
                  </div>
                  <div className="rounded-2xl bg-secondary/70 px-3 py-1 text-[11px] uppercase tracking-[0.28em] text-muted-foreground">{item.status}</div>
                </div>
              ))
            )}
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button onClick={runOcr} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground transition hover:bg-primary/90">
              <Upload className="w-4 h-4" /> Run OCR extraction
            </button>
            <button onClick={saveEvidence} className="inline-flex items-center justify-center gap-2 rounded-2xl border border-border bg-background/80 px-5 py-3 text-sm font-semibold text-foreground transition hover:border-primary">
              <Upload className="w-4 h-4" /> Save to evidence locker
            </button>
          </div>

          {message ? <div className="mt-4 rounded-3xl border border-border bg-background/90 p-4 text-sm text-muted-foreground">{message}</div> : null}

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="rounded-3xl border border-border p-4 bg-background/90">
              <div className="text-xs uppercase tracking-[0.35em] text-primary font-black">Files selected</div>
              <div className="mt-3 text-3xl font-black text-foreground">{pendingCount}</div>
            </div>
            <div className="rounded-3xl border border-border p-4 bg-background/90">
              <div className="text-xs uppercase tracking-[0.35em] text-primary font-black">OCR rows ready</div>
              <div className="mt-3 text-3xl font-black text-foreground">{readyCount}</div>
            </div>
          </div>
        </div>

        <div className={listClass}>
          <div className="mb-6 flex items-center gap-3 text-sm font-semibold text-foreground">
            <FolderOpen className="w-5 h-5 text-primary" /> Evidence locker preview
          </div>
          <div className="grid gap-3">
            {savedEvidence.slice(0, 4).map((item) => (
              <div key={item.id} className="rounded-3xl border border-border bg-background/80 p-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-foreground">{item.file_name}</div>
                    <div className="mt-1 text-xs text-muted-foreground">{item.document_type} • {formatDate(item.upload_date)}</div>
                  </div>
                  <div className="rounded-full bg-primary/10 px-3 py-1 text-[11px] uppercase tracking-[0.3em] text-primary">v{item.version}</div>
                </div>
                <div className="mt-3 flex items-center justify-between gap-4 text-xs text-muted-foreground">
                  <span>{item.file_hash}</span>
                  <span>{item.notes}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 rounded-3xl border border-border bg-background/90 p-4 text-sm text-muted-foreground">
            Every uploaded document is stored as evidence with a file hash, upload date, document type, and version history. This keeps your time protection audit-ready.
          </div>
        </div>
      </div>

      <section className={listClass}>
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-[0.35em] text-primary font-black">Manual entry backup</div>
            <p className="mt-2 text-sm text-muted-foreground">Edit extracted rows or add handwritten timesheet records manually if OCR misses details.</p>
          </div>
          <button onClick={addManualRow} className="inline-flex items-center gap-2 rounded-2xl border border-border px-4 py-2 text-sm font-semibold text-foreground transition hover:border-primary">
            <FileText className="w-4 h-4" /> Add row
          </button>
        </div>
        <div className="space-y-4">
          {manualRows.map((row) => (
            <div key={row.id} className="rounded-3xl border border-border bg-background/80 p-4">
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <label className="space-y-2 text-xs text-muted-foreground">
                  <span>Date</span>
                  <input value={row.date} onChange={(event) => updateManualRow(row.id, "date", event.target.value)} className="w-full rounded-2xl border border-border bg-background/90 px-3 py-2 text-sm text-foreground outline-none" />
                </label>
                <label className="space-y-2 text-xs text-muted-foreground">
                  <span>Clock-in</span>
                  <input value={row.clock_in} onChange={(event) => updateManualRow(row.id, "clock_in", event.target.value)} className="w-full rounded-2xl border border-border bg-background/90 px-3 py-2 text-sm text-foreground outline-none" />
                </label>
                <label className="space-y-2 text-xs text-muted-foreground">
                  <span>Clock-out</span>
                  <input value={row.clock_out} onChange={(event) => updateManualRow(row.id, "clock_out", event.target.value)} className="w-full rounded-2xl border border-border bg-background/90 px-3 py-2 text-sm text-foreground outline-none" />
                </label>
                <button onClick={() => removeManualRow(row.id)} className="self-end rounded-2xl border border-destructive/30 px-3 py-2 text-sm font-semibold text-destructive transition hover:bg-destructive/10">
                  Remove
                </button>
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-3">
                {[
                  { label: "Break start", value: row.break_start, field: "break_start" },
                  { label: "Break end", value: row.break_end, field: "break_end" },
                  { label: "Total hours", value: row.total_hours, field: "total_hours" },
                ].map((input) => (
                  <label key={input.label} className="space-y-2 text-xs text-muted-foreground">
                    <span>{input.label}</span>
                    <input value={input.value} onChange={(event) => updateManualRow(row.id, input.field as keyof ExtractedRow, event.target.value)} className="w-full rounded-2xl border border-border bg-background/90 px-3 py-2 text-sm text-foreground outline-none" />
                  </label>
                ))}
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-3">
                {[
                  { label: "Overtime hours", value: row.overtime_hours, field: "overtime_hours" },
                  { label: "Night shift hours", value: row.night_hours, field: "night_hours" },
                  { label: "Holiday/Sunday hours", value: row.holiday_hours, field: "holiday_hours" },
                ].map((input) => (
                  <label key={input.label} className="space-y-2 text-xs text-muted-foreground">
                    <span>{input.label}</span>
                    <input value={input.value} onChange={(event) => updateManualRow(row.id, input.field as keyof ExtractedRow, event.target.value)} className="w-full rounded-2xl border border-border bg-background/90 px-3 py-2 text-sm text-foreground outline-none" />
                  </label>
                ))}
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <label className="space-y-2 text-xs text-muted-foreground">
                  <span>Notes</span>
                  <input value={row.notes} onChange={(event) => updateManualRow(row.id, "notes", event.target.value)} className="w-full rounded-2xl border border-border bg-background/90 px-3 py-2 text-sm text-foreground outline-none" />
                </label>
                <label className="space-y-2 text-xs text-muted-foreground">
                  <span>Location / department</span>
                  <input value={row.location} onChange={(event) => updateManualRow(row.id, "location", event.target.value)} className="w-full rounded-2xl border border-border bg-background/90 px-3 py-2 text-sm text-foreground outline-none" />
                </label>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function TimesheetShieldCompare() {
  const [selectedMismatch, setSelectedMismatch] = useState<MockTimesheetMismatch | null>(null);
  const [assistantText, setAssistantText] = useState("Select a mismatch to explain in simple language.");
  const comparison = SEED_TIMESHEET_COMPARISONS[0];
  const mismatches = SEED_TIMESHEET_MISMATCHES;

  const score = useMemo(() => computeScore(comparison), [comparison]);
  const warnings = mismatches.filter((item) => item.severity !== "low");

  const handleExplain = (mismatch: MockTimesheetMismatch) => {
    setSelectedMismatch(mismatch);
    setAssistantText(getMismatchExplanation(mismatch));
  };

  const handleExportCsv = () => {
    const csv = [
      ["Date", "Mismatch Type", "Personal minutes", "Company minutes", "Payroll minutes", "Missing minutes", "Estimated Amount", "Severity", "Status"],
      ...mismatches.map((item) => [
        item.date,
        item.mismatch_type,
        item.personal_minutes.toString(),
        item.company_minutes.toString(),
        item.payroll_minutes.toString(),
        item.missing_minutes.toString(),
        item.estimated_amount.toFixed(2),
        item.severity,
        item.status,
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");
    downloadCsv("timesheet-shield-mismatches.csv", csv);
  };

  return (
    <div className="space-y-10 pb-16">
      {sectionHeading("Smart Comparison Engine", "Compare worker hours, company records and payroll data to uncover hidden issues.")}

      <div className="grid gap-6 xl:grid-cols-[0.9fr_0.65fr]">
        <div className={listClass}>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: "Missing minutes", value: formatMinutes(comparison.missing_minutes), icon: <AlertCircle className="w-4 h-4 text-destructive" /> },
              { label: "Estimated missing pay", value: formatMoney(comparison.estimated_amount), icon: <Flag className="w-4 h-4 text-warning" /> },
              { label: "Overtime mismatch", value: comparison.unpaid_overtime ? "Detected" : "None", icon: <Zap className="w-4 h-4 text-primary" /> },
              { label: "Protection score", value: `${score}/100`, icon: <ShieldCheck className="w-4 h-4 text-success" /> },
            ].map((card) => (
              <div key={card.label} className="rounded-3xl border border-border bg-background/90 p-5">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.35em] text-primary font-black">{card.icon}<span>{card.label}</span></div>
                <div className="mt-4 text-3xl font-black text-foreground">{card.value}</div>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-3xl border border-border bg-background/80 p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <div className="text-xs uppercase tracking-[0.35em] text-primary font-black">Alert preview</div>
                <p className="mt-2 text-sm text-muted-foreground">Quick warnings based on the latest comparison results.</p>
              </div>
              <button onClick={handleExportCsv} className="inline-flex items-center gap-2 rounded-2xl bg-primary/10 px-4 py-2 text-sm font-semibold text-primary transition hover:bg-primary/20">
                <Download className="w-4 h-4" /> Export CSV
              </button>
            </div>
            <div className="grid gap-3">
              {warnings.map((item) => (
                <div key={item.id} className="rounded-3xl border border-warning/20 bg-warning/10 p-4 text-sm text-foreground">
                  <div className="font-semibold">{item.mismatch_type.replace(/_/g, " ")}</div>
                  <div className="mt-1 text-xs text-muted-foreground">Date: {item.date} • Estimated missing pay: {formatMoney(item.estimated_amount)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className={listClass}>
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <div className="text-xs uppercase tracking-[0.35em] text-primary font-black">AI Assistant</div>
              <p className="mt-2 text-sm text-muted-foreground">Explain the mismatch in simple, neutral language.</p>
            </div>
            <button onClick={() => setAssistantText(getMismatchExplanation(selectedMismatch ?? mismatches[0]))} className="inline-flex items-center gap-2 rounded-2xl border border-border px-4 py-2 text-sm font-semibold text-foreground transition hover:border-primary">
              <MessageSquare className="w-4 h-4" /> Explain
            </button>
          </div>
          <div className="rounded-3xl border border-border bg-background/90 p-5 text-sm leading-7 text-muted-foreground">
            {assistantText}
          </div>
        </div>
      </div>

      <section className="rounded-[32px] border border-border bg-card/80 p-6">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-[0.35em] text-primary font-black">Mismatch table</div>
            <p className="mt-2 text-sm text-muted-foreground">Review every discrepancy found by the comparisons engine.</p>
          </div>
          <button onClick={() => handleExplain(selectedMismatch ?? mismatches[0])} className="inline-flex items-center gap-2 rounded-2xl bg-primary px-4 py-2 text-sm font-bold text-primary-foreground transition hover:bg-primary/90">
            <Sparkles className="w-4 h-4" /> Explain selection
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full border-separate border-spacing-0 text-left text-sm">
            <thead>
              <tr>
                {['Date','Type','Worker Hours','Company Hours','Payroll Hours','Missing','Risk','Action'].map((heading) => (
                  <th key={heading} className="border-b border-border/70 px-4 py-3 text-xs uppercase tracking-[0.32em] text-muted-foreground">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {mismatches.map((item) => (
                <tr key={item.id} className="border-b border-border/60 hover:bg-white/5 cursor-pointer" onClick={() => handleExplain(item)}>
                  <td className="px-4 py-4 text-foreground font-semibold">{item.date}</td>
                  <td className="px-4 py-4 text-muted-foreground">{item.mismatch_type.replace(/_/g, " ")}</td>
                  <td className="px-4 py-4 text-foreground">{formatMinutes(item.personal_minutes)}</td>
                  <td className="px-4 py-4 text-foreground">{formatMinutes(item.company_minutes)}</td>
                  <td className="px-4 py-4 text-foreground">{formatMinutes(item.payroll_minutes)}</td>
                  <td className="px-4 py-4 text-warning">{formatMinutes(item.missing_minutes)}</td>
                  <td className="px-4 py-4"><span className={`inline-flex rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.24em] ${statusClass(item.severity)}`}>{item.severity}</span></td>
                  <td className="px-4 py-4 text-sm text-primary font-semibold">{item.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export function TimesheetShieldDisputes() {
  const [language, setLanguage] = useState<"en" | "it">("en");
  const [message, setMessage] = useState("");
  const [toast, setToast] = useState("");
  const [activeDisputes] = useState(SEED_TIMESHEET_DISPUTES);

  const currentComparison = SEED_TIMESHEET_COMPARISONS[0];

  const generateMessage = () => {
    const text = buildDisputeMessage(language, currentComparison);
    setMessage(text);
    setToast("Dispute message generated.");
    setTimeout(() => setToast(""), 2400);
  };

  const copyMessage = async () => {
    if (!message) return;
    await navigator.clipboard.writeText(message);
    setToast("Message copied to clipboard.");
    setTimeout(() => setToast(""), 2400);
  };

  return (
    <div className="space-y-10 pb-16">
      {sectionHeading("Dispute Generator", "Create polite, professional HR messages in Italian or English.")}

      <div className="grid gap-6 xl:grid-cols-[0.85fr_0.55fr]">
        <div className={listClass}>
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-xs uppercase tracking-[0.35em] text-primary font-black">Dispute language</div>
              <p className="mt-2 text-sm text-muted-foreground">Select the tone for your message.</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setLanguage("en")} className={`rounded-2xl px-4 py-2 text-sm font-semibold transition ${language === "en" ? "bg-primary text-primary-foreground" : "border border-border bg-background/80 text-foreground"}`}>
                English
              </button>
              <button onClick={() => setLanguage("it")} className={`rounded-2xl px-4 py-2 text-sm font-semibold transition ${language === "it" ? "bg-primary text-primary-foreground" : "border border-border bg-background/80 text-foreground"}`}>
                Italiano
              </button>
            </div>
          </div>

          <div className="mt-6 rounded-3xl border border-border bg-background/90 p-5">
            <div className="flex items-center gap-3 text-sm font-semibold text-foreground">
              <MessageSquare className="w-5 h-5 text-primary" /> Generated message
            </div>
            <div className="mt-4 min-h-[180px] rounded-3xl border border-border/70 bg-background/80 p-4 text-sm leading-7 text-muted-foreground whitespace-pre-line">{message || "Press the button to generate a neutral dispute message."}</div>
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button onClick={generateMessage} className="inline-flex items-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground transition hover:bg-primary/90">
              <Sparkles className="w-4 h-4" /> Generate message
            </button>
            <button onClick={copyMessage} className="inline-flex items-center gap-2 rounded-2xl border border-border px-5 py-3 text-sm font-semibold text-foreground transition hover:border-primary">
              <Copy className="w-4 h-4" /> Copy to clipboard
            </button>
          </div>

          {toast ? <div className="mt-4 rounded-3xl border border-border bg-background/80 px-4 py-3 text-sm text-muted-foreground">{toast}</div> : null}
        </div>

        <div className={listClass}>
          <div className="mb-4 flex items-center gap-3 text-sm font-semibold text-foreground">
            <Flag className="w-5 h-5 text-warning" /> Active dispute cases
          </div>
          <div className="space-y-4">
            {activeDisputes.map((item) => (
              <div key={item.id} className="rounded-3xl border border-border bg-background/80 p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-semibold text-foreground">{item.subject}</div>
                    <div className="mt-1 text-xs text-muted-foreground">{item.created_at}</div>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.28em] ${getStatusPill(item.status)}`}>{item.status}</span>
                </div>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{item.summary}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function TimesheetShieldReports() {
  const report = SEED_TIMESHEET_REPORTS[0];

  const exportCsv = () => {
    const lines = [
      ["Metric","Value"],
      ["Worker-recorded hours", formatMinutes(report.worker_minutes)],
      ["Company-recorded hours", formatMinutes(report.company_minutes)],
      ["Payroll-paid hours", formatMinutes(report.payroll_minutes)],
      ["Missing minutes", formatMinutes(report.missing_minutes)],
      ["Estimated missing pay", formatMoney(report.estimated_amount)],
      ["Protection score", `${report.protection_score}/100`],
    ]
      .map((row) => row.join(","))
      .join("\n");

    downloadCsv("timesheet-shield-report-summary.csv", lines);
  };

  return (
    <div className="space-y-10 pb-16">
      {sectionHeading("Monthly Reports", "Generate and export a full TimeSheet Shield™ audit report.")}

      <div className="grid gap-6 xl:grid-cols-[0.9fr_0.55fr]">
        <div className={listClass}>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { label: "Worker-recorded", value: formatMinutes(report.worker_minutes) },
              { label: "Company-recorded", value: formatMinutes(report.company_minutes) },
              { label: "Payroll-paid", value: formatMinutes(report.payroll_minutes) },
              { label: "Missing minutes", value: formatMinutes(report.missing_minutes) },
            ].map((card) => (
              <div key={card.label} className="rounded-3xl border border-border bg-background/90 p-5">
                <div className="text-xs uppercase tracking-[0.35em] text-primary font-black">{card.label}</div>
                <div className="mt-4 text-3xl font-black text-foreground">{card.value}</div>
              </div>
            ))}
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl border border-border bg-background/90 p-5">
              <div className="text-xs uppercase tracking-[0.35em] text-primary font-black">Estimated missing pay</div>
              <div className="mt-4 text-3xl font-black text-foreground">{formatMoney(report.estimated_amount)}</div>
            </div>
            <div className="rounded-3xl border border-border bg-background/90 p-5">
              <div className="text-xs uppercase tracking-[0.35em] text-primary font-black">Protection score</div>
              <div className="mt-4 text-3xl font-black text-success">{report.protection_score}/100</div>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button onClick={() => downloadPdfDocument(report)} className="inline-flex items-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground transition hover:bg-primary/90">
              <Download className="w-4 h-4" /> Download PDF
            </button>
            <button onClick={exportCsv} className="inline-flex items-center gap-2 rounded-2xl border border-border px-5 py-3 text-sm font-semibold text-foreground transition hover:border-primary">
              <Table className="w-4 h-4" /> Export CSV
            </button>
          </div>
        </div>

        <div className={listClass}>
          <div className="mb-4 flex items-center gap-3 text-sm font-semibold text-foreground">
            <FolderOpen className="w-5 h-5 text-primary" /> Included evidence
          </div>
          <div className="space-y-3">
            {report.evidence_list.map((item) => (
              <div key={item.name} className="rounded-3xl border border-border bg-background/90 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-foreground">{item.name}</div>
                    <div className="mt-1 text-xs text-muted-foreground">Type: {item.type}</div>
                  </div>
                  <span className="rounded-full bg-primary/10 px-3 py-1 text-xs uppercase tracking-[0.24em] text-primary">{item.version}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <section className="rounded-3xl border border-border bg-background/90 p-6">
        <div className="text-xs uppercase tracking-[0.35em] text-primary font-black">Dispute note</div>
        <p className="mt-4 text-sm leading-7 text-muted-foreground whitespace-pre-line">{report.dispute_message}</p>
      </section>
    </div>
  );
}
