"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDownCircle,
  ArrowUpCircle,
  CheckCircle2,
  Download,
  Eye,
  FileArchive,
  FileCheck,
  FileImage,
  FilePlus,
  FileSpreadsheet,
  FileText,
  Grid,
  List,
  Loader2,
  Search,
  Shield,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { WorkforceStore } from "@/lib/db/store";
import { MockUser } from "@/lib/db/mockData";

export type DocumentCategory =
  | "payroll_slip"
  | "contract"
  | "cud"
  | "medical_certificate"
  | "training_certificate"
  | "accident_report"
  | "shift_request"
  | "expense_report"
  | "safety_document"
  | "other";

export type PermissionScope =
  | "open_to_worker"
  | "team_leader_only"
  | "manager_only"
  | "hr_only"
  | "admin_only"
  | "company_wide";

export type DocumentStatus = "active" | "archived" | "pending";

export interface DocumentItem {
  id: string;
  user_id: string;
  uploaded_by: string;
  company_id: string;
  document_name: string;
  category: DocumentCategory;
  permission_scope: PermissionScope;
  tags: string[];
  file_url: string;
  file_size: number;
  file_type: string;
  uploaded_at: string;
  version: number;
  status: DocumentStatus;
  text_content?: string;
  public_url?: string;
}

const categoryOptions = [
  { value: "payroll_slip", label: "Payroll Slip" },
  { value: "contract", label: "Contract" },
  { value: "cud", label: "CUD" },
  { value: "medical_certificate", label: "Medical Certificate" },
  { value: "training_certificate", label: "Training Certificate" },
  { value: "accident_report", label: "Accident Report" },
  { value: "shift_request", label: "Shift Request" },
  { value: "expense_report", label: "Expense Report" },
  { value: "safety_document", label: "Safety Document" },
  { value: "other", label: "Other" },
] as const;

const permissionOptions = [
  { value: "open_to_worker", label: "Open to Worker" },
  { value: "team_leader_only", label: "Team Leader Only" },
  { value: "manager_only", label: "Manager Only" },
  { value: "hr_only", label: "HR Only" },
  { value: "admin_only", label: "Admin Only" },
  { value: "company_wide", label: "Company Wide" },
] as const;

const categoryFolderMap: Record<DocumentCategory, string> = {
  payroll_slip: "payroll",
  contract: "contracts",
  cud: "cud",
  medical_certificate: "medical",
  training_certificate: "training",
  accident_report: "accidents",
  shift_request: "shifts",
  expense_report: "expenses",
  safety_document: "safety",
  other: "other",
};

const supportedExtensions = ["pdf", "docx", "xlsx", "jpg", "jpeg", "png", "zip"];

const getFileExtension = (name: string) => {
  const parts = name.toLowerCase().split(".");
  return parts.length > 1 ? parts.at(-1) ?? "" : "";
};

const formatBytes = (bytes: number) => {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
};

const sanitizeText = (value: string) => value.replace(/[\n\r]+/g, " ").trim();

const getFileIcon = (extension: string) => {
  switch (extension) {
    case "pdf":
      return <FileText className="w-5 h-5 text-amber-300" />;
    case "docx":
      return <FileCheck className="w-5 h-5 text-sky-400" />;
    case "xlsx":
      return <FileSpreadsheet className="w-5 h-5 text-emerald-400" />;
    case "jpg":
    case "jpeg":
    case "png":
      return <FileImage className="w-5 h-5 text-fuchsia-400" />;
    case "zip":
      return <FileArchive className="w-5 h-5 text-violet-300" />;
    default:
      return <FilePlus className="w-5 h-5 text-muted-foreground" />;
  }
};

const getPreviewType = (file: File) => {
  if (file.type === "application/pdf") return "pdf";
  if (file.type.startsWith("image/")) return "image";
  return "other";
};

const buildApiQuery = (params: Record<string, string | null>) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value) query.set(key, value);
  });
  return query.toString();
};

export default function DocumentHub() {
  const [currentUser, setCurrentUser] = useState<MockUser | null>(null);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [permissionFilter, setPermissionFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploadCategory, setUploadCategory] = useState<DocumentCategory>("payroll_slip");
  const [uploadPermission, setUploadPermission] = useState<PermissionScope>("open_to_worker");
  const [uploadTags, setUploadTags] = useState("");
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [uploading, setUploading] = useState(false);
  const [previewFile, setPreviewFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedDoc, setSelectedDoc] = useState<DocumentItem | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [selectedFileName, setSelectedFileName] = useState("");
  const modalRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setCurrentUser(WorkforceStore.getActiveUser());
  }, []);

  useEffect(() => {
    if (!currentUser) return;
    loadDocuments();
  }, [currentUser]);

  useEffect(() => {
    if (!previewFile) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(previewFile);
    setPreviewUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [previewFile]);

  const loadDocuments = async () => {
    if (!currentUser) return;
    try {
      const query = buildApiQuery({ company_id: currentUser.company_id, search: "" });
      const response = await fetch(`/api/documents?${query}`);
      if (!response.ok) {
        throw new Error("Unable to load documents");
      }
      const json = await response.json();
      setDocuments(json.documents ?? []);
    } catch (error) {
      setErrorMessage((error as Error).message);
    }
  };

  const handleFileSelection = (files: FileList) => {
    const selected: File[] = [];
    for (const file of Array.from(files)) {
      const extension = getFileExtension(file.name);
      if (!supportedExtensions.includes(extension)) continue;
      selected.push(file);
    }
    if (selected.length === 0) {
      setErrorMessage("Supported file types: PDF, DOCX, XLSX, JPG, PNG, ZIP.");
      return;
    }
    setSelectedFiles(selected);
    setPreviewFile(selected[0]);
    setSelectedFileName(selected[0].name);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setDragActive(false);
    if (event.dataTransfer.files.length) {
      handleFileSelection(event.dataTransfer.files);
      setIsUploadOpen(true);
    }
  };

  const handleFilesInput = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files) return;
    handleFileSelection(event.target.files);
    setIsUploadOpen(true);
  };

  const uploadDocuments = () => {
    if (!currentUser || selectedFiles.length === 0) {
      setErrorMessage("Select at least one document to upload.");
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setUploadMessage(null);
    setErrorMessage(null);
    setSuccessMessage(null);

    const formData = new FormData();
    formData.append("company_id", currentUser.company_id);
    formData.append("uploaded_by", currentUser.id);
    formData.append("category", uploadCategory);
    formData.append("permission_scope", uploadPermission);
    formData.append("tags", uploadTags);
    formData.append("status", "active");

    selectedFiles.forEach((file) => {
      formData.append("files", file, file.name);
    });

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/documents");

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        setUploadProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = async () => {
      setUploading(false);
      if (xhr.status >= 200 && xhr.status < 300) {
        const response = JSON.parse(xhr.responseText);
        setSuccessMessage("✓ File Uploaded Successfully");
        setSelectedFiles([]);
        setPreviewFile(null);
        setUploadMessage("Uploaded successfully and indexed in the company document archive.");
        await loadDocuments();
      } else {
        setErrorMessage("Upload failed. Please check the file and try again.");
      }
    };

    xhr.onerror = () => {
      setUploading(false);
      setErrorMessage("Upload request could not be completed. Please try again.");
    };

    xhr.send(formData);
  };

  const filteredDocuments = useMemo(() => {
    return documents.filter((doc) => {
      const matchesSearch =
        !searchQuery ||
        doc.document_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase())) ||
        doc.text_content?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory = categoryFilter === "all" || doc.category === categoryFilter;
      const matchesPermission = permissionFilter === "all" || doc.permission_scope === permissionFilter;
      return matchesSearch && matchesCategory && matchesPermission;
    });
  }, [documents, searchQuery, categoryFilter, permissionFilter]);

  const handleDownloadCsv = async () => {
    if (!currentUser) return;
    const query = buildApiQuery({ company_id: currentUser.company_id, export: "csv" });
    const response = await fetch(`/api/documents?${query}`);
    if (!response.ok) {
      setErrorMessage("Could not export CSV at this time.");
      return;
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "document-list.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const deleteDocument = async (id: string) => {
    const confirmed = window.confirm("Delete this document permanently?");
    if (!confirmed) return;
    const response = await fetch(`/api/documents?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      setErrorMessage("Unable to delete document.");
      return;
    }
    setSelectedDoc(null);
    setDrawerOpen(false);
    await loadDocuments();
  };

  const selectedDocumentVersions = useMemo(() => {
    if (!selectedDoc) return [];
    return documents.filter((doc) => doc.document_name === selectedDoc.document_name).sort((a, b) => a.version - b.version);
  }, [documents, selectedDoc]);

  const openDocumentDrawer = (doc: DocumentItem) => {
    setSelectedDoc(doc);
    setDrawerOpen(true);
  };

  return (
    <div className="space-y-6 px-0 sm:px-2 md:px-4 lg:px-0">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div className="space-y-2">
          <p className="text-[10px] uppercase tracking-[0.35em] text-muted-foreground">Document Hub</p>
          <h1 className="text-3xl font-black tracking-tight text-foreground">Company Document Archive</h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Upload, preview, search and manage internal documents with secure company storage and version history.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <button
            onClick={() => setIsUploadOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-gold px-4 py-2 text-[11px] font-bold uppercase tracking-[0.18em] text-navy shadow-lg shadow-gold/20 transition-colors hover:bg-gold/90"
          >
            <Upload className="w-4 h-4" />
            Upload Documents
          </button>
          <button
            onClick={handleDownloadCsv}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-border-muted bg-card px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-foreground transition-colors hover:bg-secondary/80"
          >
            <ArrowDownCircle className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </div>

      {errorMessage ? (
        <div className="rounded-3xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {errorMessage}
        </div>
      ) : null}
      {successMessage ? (
        <div className="rounded-3xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">
          {successMessage}
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <div className="rounded-3xl border border-border-muted bg-card p-4 shadow-sm shadow-navy/5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  className="w-full rounded-2xl border border-border-muted bg-muted px-12 py-3 text-sm text-foreground outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/15"
                  placeholder="Search by file name, tag, or content..."
                />
              </div>
              <div className="flex flex-wrap gap-3">
                <select
                  value={categoryFilter}
                  onChange={(event) => setCategoryFilter(event.target.value)}
                  className="min-w-[140px] rounded-2xl border border-border-muted bg-card px-4 py-3 text-sm text-foreground outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/15"
                >
                  <option value="all">All Categories</option>
                  {categoryOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <select
                  value={permissionFilter}
                  onChange={(event) => setPermissionFilter(event.target.value)}
                  className="min-w-[140px] rounded-2xl border border-border-muted bg-card px-4 py-3 text-sm text-foreground outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/15"
                >
                  <option value="all">All Permissions</option>
                  {permissionOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between gap-3">
              <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
                {filteredDocuments.length} Documents matched
              </p>
              <div className="inline-flex items-center gap-2 rounded-full bg-secondary/70 p-1">
                <button
                  onClick={() => setViewMode("grid")}
                  className={`rounded-full p-2 transition ${viewMode === "grid" ? "bg-gold text-navy" : "text-muted-foreground hover:text-foreground"}`}
                  aria-label="Grid view"
                >
                  <Grid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode("table")}
                  className={`rounded-full p-2 transition ${viewMode === "table" ? "bg-gold text-navy" : "text-muted-foreground hover:text-foreground"}`}
                  aria-label="Table view"
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {viewMode === "grid" ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {filteredDocuments.map((doc) => (
                <button
                  key={doc.id}
                  onClick={() => openDocumentDrawer(doc)}
                  className="group rounded-[28px] border border-border-muted bg-card p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-gold/30 hover:shadow-gold/10"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="grid h-12 w-12 place-items-center rounded-3xl bg-gradient-to-br from-gold/15 to-gold/5 text-gold">
                        {getFileIcon(getFileExtension(doc.file_url))}
                      </div>
                      <div className="space-y-1 text-left">
                        <p className="text-sm font-bold text-foreground truncate">{doc.document_name}</p>
                        <p className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
                          {categoryOptions.find((option) => option.value === doc.category)?.label ?? "Other"}
                        </p>
                      </div>
                    </div>
                    <div className="rounded-full bg-secondary px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      v{doc.version}
                    </div>
                  </div>

                  <div className="mt-4 grid gap-2 text-[12px] text-muted-foreground">
                    <div className="flex flex-wrap gap-2">
                      {doc.tags.slice(0, 3).map((tag) => (
                        <span key={tag} className="rounded-full border border-border-muted bg-secondary/70 px-2 py-1">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <span>{formatBytes(doc.file_size)}</span>
                      <span>{new Date(doc.uploaded_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="overflow-hidden rounded-[28px] border border-border-muted bg-card text-sm shadow-sm">
              <div className="grid grid-cols-[240px_180px_1fr_140px] gap-4 bg-secondary/70 px-4 py-3 text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                <span>Document</span>
                <span>Category</span>
                <span>Details</span>
                <span className="text-right">Actions</span>
              </div>
              <div className="divide-y divide-border-muted">
                {filteredDocuments.map((doc) => (
                  <button
                    key={doc.id}
                    onClick={() => openDocumentDrawer(doc)}
                    className="grid grid-cols-[240px_180px_1fr_140px] items-center gap-4 px-4 py-4 text-left transition hover:bg-secondary/20"
                  >
                    <div className="flex items-center gap-3">
                      <div className="grid h-11 w-11 place-items-center rounded-3xl bg-secondary text-primary">
                        {getFileIcon(getFileExtension(doc.file_url))}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-foreground truncate">{doc.document_name}</p>
                        <p className="text-xs text-muted-foreground">{doc.file_type.toUpperCase()}</p>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-foreground">
                        {categoryOptions.find((option) => option.value === doc.category)?.label ?? "Other"}
                      </p>
                      <div className="rounded-full bg-secondary py-1 px-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                        {permissionOptions.find((option) => option.value === doc.permission_scope)?.label}
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 text-[12px] text-muted-foreground">
                      <span>{formatBytes(doc.file_size)}</span>
                      <span>{new Date(doc.uploaded_at).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center justify-end gap-2">
                      <span className="rounded-full bg-primary/10 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
                        v{doc.version}
                      </span>
                      <Download className="w-4 h-4 text-muted-foreground" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-[32px] border border-border-muted bg-card p-6 shadow-sm shadow-navy/5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Quick Upload</p>
                <h2 className="mt-2 text-xl font-bold text-foreground">Fast drag & drop</h2>
              </div>
              <Upload className="w-6 h-6 text-gold" />
            </div>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">
              Drag supported files into the upload panel, choose a category, and save them to Supabase storage with preview, OCR content search, and version history.
            </p>
            <div className="mt-6 rounded-[28px] border border-dashed border-border-muted bg-secondary/70 p-4 text-center transition hover:border-gold/60">
              <p className="text-sm font-semibold text-foreground">Supported formats</p>
              <p className="mt-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">PDF · DOCX · XLSX · JPG · PNG · ZIP</p>
            </div>
          </div>
          <div className="rounded-[32px] border border-border-muted bg-card p-6 shadow-sm shadow-navy/5">
            <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Latest Upload</p>
            <div className="mt-4 space-y-3">
              <div className="rounded-3xl border border-border-muted bg-secondary/70 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-foreground">{selectedFileName || "No selected file"}</p>
                    <p className="text-xs text-muted-foreground">Ready to index to archive</p>
                  </div>
                  <div className="rounded-full bg-gold/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-gold">
                    {selectedFiles.length} file{selectedFiles.length === 1 ? "" : "s"}
                  </div>
                </div>
                <div className="mt-4 grid gap-3 text-[13px] text-muted-foreground">
                  <div className="grid grid-cols-2 gap-3">
                    <span className="font-semibold text-foreground">Category</span>
                    <span>{categoryOptions.find((option) => option.value === uploadCategory)?.label}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <span className="font-semibold text-foreground">Permission</span>
                    <span>{permissionOptions.find((option) => option.value === uploadPermission)?.label}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <span className="font-semibold text-foreground">Tags</span>
                    <span>{uploadTags || "none"}</span>
                  </div>
                </div>
              </div>

              <div className="rounded-[28px] border border-border-muted bg-secondary/80 p-4">
                <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Upload Summary</p>
                <div className="mt-4 flex flex-wrap gap-3 text-[12px] text-muted-foreground">
                  <span className="rounded-full bg-card px-3 py-2">{selectedFiles.length} selected</span>
                  <span className="rounded-full bg-card px-3 py-2">{uploadCategory.replace(/_/g, " ")}</span>
                  <span className="rounded-full bg-card px-3 py-2">{uploadPermission.replace(/_/g, " ")}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Upload Modal */}
      {isUploadOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/80 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-5xl overflow-hidden rounded-[36px] border border-border-muted bg-navy px-6 py-6 shadow-2xl shadow-navy/40 text-sm text-foreground">
            <button
              type="button"
              onClick={() => {
                setIsUploadOpen(false);
                setSelectedFiles([]);
                setPreviewFile(null);
                setUploadProgress(0);
                setUploadMessage(null);
                setErrorMessage(null);
                setSuccessMessage(null);
              }}
              className="absolute right-4 top-4 rounded-full border border-border-muted bg-card p-2 text-muted-foreground transition hover:bg-secondary/80 hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="grid gap-8 xl:grid-cols-[1.1fr_0.9fr]">
              <div className="space-y-5">
                <div className="space-y-2">
                  <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Index New Document File</p>
                  <h2 className="text-2xl font-bold text-foreground">Upload files and keep documents instantly searchable.</h2>
                </div>

                <div
                  className={`rounded-[28px] border-2 px-4 py-12 text-center transition ${dragActive ? "border-gold bg-gold/10" : "border-dashed border-border-muted bg-secondary/70"}`}
                  onDragEnter={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    setDragActive(true);
                  }}
                  onDragLeave={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    setDragActive(false);
                  }}
                  onDragOver={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    setDragActive(true);
                  }}
                  onDrop={handleDrop}
                >
                  <Upload className="mx-auto mb-4 h-12 w-12 text-gold" />
                  <p className="text-sm font-bold text-foreground">Drag & drop files here</p>
                  <p className="mt-2 text-xs text-muted-foreground">PDF, DOCX, XLSX, JPG, PNG, ZIP</p>
                  <label className="mt-6 inline-flex cursor-pointer rounded-full bg-gold px-5 py-3 text-[11px] font-bold uppercase tracking-[0.25em] text-navy transition hover:bg-gold/90">
                    Select files
                    <input className="sr-only" type="file" multiple onChange={handleFilesInput} accept=".pdf,.docx,.xlsx,.jpg,.jpeg,.png,.zip" />
                  </label>
                </div>

                {selectedFiles.length > 0 ? (
                  <div className="space-y-3 rounded-[28px] border border-border-muted bg-card p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-foreground">{selectedFiles.length} file{selectedFiles.length === 1 ? "" : "s"}</p>
                        <p className="text-xs text-muted-foreground">Preview and validate before you upload.</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedFiles([]);
                          setPreviewFile(null);
                          setSelectedFileName("");
                        }}
                        className="rounded-full border border-border-muted bg-secondary/80 px-3 py-2 text-[11px] text-muted-foreground transition hover:bg-secondary"
                      >
                        Clear Selection
                      </button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {selectedFiles.map((file) => (
                        <div key={file.name} className="rounded-3xl border border-border-muted bg-secondary/80 p-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <div className="grid h-11 w-11 place-items-center rounded-3xl bg-navy text-gold">
                                {getFileIcon(getFileExtension(file.name))}
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-foreground truncate">{file.name}</p>
                                <p className="text-[11px] text-muted-foreground">{formatBytes(file.size)}</p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedFiles((prev) => prev.filter((item) => item.name !== file.name));
                                if (previewFile?.name === file.name) {
                                  setPreviewFile(null);
                                }
                              }}
                              className="rounded-full border border-border-muted bg-card p-2 text-muted-foreground transition hover:bg-secondary"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}

                <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground">Document Name</label>
                    <input
                      value={selectedFileName}
                      onChange={(event) => setSelectedFileName(event.target.value)}
                      placeholder="Enter a friendly document name"
                      className="w-full rounded-2xl border border-border-muted bg-card px-4 py-3 text-sm text-foreground outline-none focus:border-gold focus:ring-2 focus:ring-gold/15"
                    />
                    <p className="text-[11px] text-muted-foreground">When blank, each uploaded file uses its own filename.</p>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground">Category Type</label>
                    <select
                      value={uploadCategory}
                      onChange={(event) => setUploadCategory(event.target.value as DocumentCategory)}
                      className="w-full rounded-2xl border border-border-muted bg-card px-4 py-3 text-sm text-foreground outline-none focus:border-gold focus:ring-2 focus:ring-gold/15"
                    >
                      {categoryOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground">Permission Scope</label>
                    <select
                      value={uploadPermission}
                      onChange={(event) => setUploadPermission(event.target.value as PermissionScope)}
                      className="w-full rounded-2xl border border-border-muted bg-card px-4 py-3 text-sm text-foreground outline-none focus:border-gold focus:ring-2 focus:ring-gold/15"
                    >
                      {permissionOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground">Metadata Tags</label>
                    <input
                      value={uploadTags}
                      onChange={(event) => setUploadTags(event.target.value)}
                      placeholder="e.g. safety, payroll, training"
                      className="w-full rounded-2xl border border-border-muted bg-card px-4 py-3 text-sm text-foreground outline-none focus:border-gold focus:ring-2 focus:ring-gold/15"
                    />
                  </div>
                </div>

                {uploading ? (
                  <div className="rounded-3xl border border-border-muted bg-secondary/70 p-4">
                    <div className="mb-3 flex items-center justify-between gap-3 text-sm font-semibold text-foreground">
                      <span>Uploading documents</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-card">
                      <div className="h-full rounded-full bg-gold transition-all" style={{ width: `${uploadProgress}%` }} />
                    </div>
                  </div>
                ) : null}

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="button"
                    onClick={uploadDocuments}
                    disabled={selectedFiles.length === 0 || uploading}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold px-6 py-3 text-[12px] font-bold uppercase tracking-[0.3em] text-navy shadow-lg shadow-gold/20 transition hover:bg-gold/90 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                  >
                    {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUpCircle className="h-4 w-4" />}
                    {uploading ? "Uploading..." : "Register File To Archive"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewFile(selectedFiles[0] ?? null)}
                    disabled={!selectedFiles.length}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-border-muted bg-card px-6 py-3 text-[12px] font-semibold uppercase tracking-[0.3em] text-foreground transition hover:border-gold hover:text-gold disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                  >
                    <Eye className="h-4 w-4" />
                    Preview Selected File
                  </button>
                </div>
              </div>

              <div className="space-y-4 rounded-[32px] border border-border-muted bg-secondary/10 p-4">
                <div className="rounded-[28px] border border-border-muted bg-card p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Preview Panel</p>
                      <p className="mt-2 text-sm font-semibold text-foreground">File details and quick content review</p>
                    </div>
                    <CheckCircle2 className="h-6 w-6 text-emerald-400" />
                  </div>
                  {previewFile ? (
                    <div className="mt-4 space-y-4">
                      <div className="grid gap-3">
                        <div className="rounded-3xl bg-navy/70 p-4">
                          {getPreviewType(previewFile) === "pdf" ? (
                            <iframe
                              src={previewUrl ?? undefined}
                              className="h-72 w-full rounded-3xl border border-border-muted bg-black"
                              title="PDF preview"
                            />
                          ) : getPreviewType(previewFile) === "image" ? (
                            <img src={previewUrl ?? undefined} alt={previewFile.name} className="h-72 w-full rounded-3xl object-contain" />
                          ) : (
                            <div className="flex h-72 items-center justify-center rounded-3xl border border-border-muted bg-black/50 text-sm text-muted-foreground">
                              Preview available for PDF and image files.
                            </div>
                          )}
                        </div>
                        <div className="grid gap-2 rounded-3xl border border-border-muted bg-card p-4 text-sm">
                          <div className="flex items-center justify-between text-foreground">
                            <span>Name</span>
                            <span>{previewFile.name}</span>
                          </div>
                          <div className="flex items-center justify-between text-foreground">
                            <span>Type</span>
                            <span>{previewFile.type || getFileExtension(previewFile.name).toUpperCase()}</span>
                          </div>
                          <div className="flex items-center justify-between text-foreground">
                            <span>Size</span>
                            <span>{formatBytes(previewFile.size)}</span>
                          </div>
                          <div className="flex items-center justify-between text-foreground">
                            <span>Category</span>
                            <span>{categoryOptions.find((option) => option.value === uploadCategory)?.label}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-3xl border border-border-muted bg-card p-6 text-center text-sm text-muted-foreground">
                      Select or drop a file to see a live preview inside the upload modal.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {drawerOpen && selectedDoc ? (
        <div className="fixed inset-0 z-40 flex items-end justify-center overflow-hidden bg-black/40 px-4 py-8 backdrop-blur-sm lg:items-center">
          <div className="w-full max-w-6xl overflow-hidden rounded-[36px] border border-border-muted bg-navy p-6 shadow-2xl shadow-black/30 md:p-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 rounded-full bg-gold/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.25em] text-gold">
                  {permissionOptions.find((option) => option.value === selectedDoc.permission_scope)?.label}
                </div>
                <h2 className="text-3xl font-extrabold text-foreground">{selectedDoc.document_name}</h2>
                <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
                  Uploaded by <span className="font-semibold text-foreground">{selectedDoc.uploaded_by}</span> on <span className="font-semibold text-foreground">{new Date(selectedDoc.uploaded_at).toLocaleString()}</span>.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => window.open(selectedDoc.public_url ?? selectedDoc.file_url, "_blank")}
                  className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-3 text-[11px] font-bold uppercase tracking-[0.25em] text-navy transition hover:bg-gold/90"
                >
                  <Download className="w-4 h-4" />
                  Download
                </button>
                <button
                  type="button"
                  onClick={() => deleteDocument(selectedDoc.id)}
                  className="inline-flex items-center gap-2 rounded-full border border-red-500/20 bg-red-500/10 px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-red-200 transition hover:bg-red-500/20"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
              </div>
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
              <div className="space-y-6 rounded-[32px] border border-border-muted bg-card p-6">
                <h3 className="text-base font-bold text-foreground">Document Details</h3>
                <div className="grid gap-3 text-sm text-muted-foreground">
                  <div className="grid grid-cols-[140px_1fr] gap-4">
                    <span className="font-semibold text-foreground">Category</span>
                    <span>{categoryOptions.find((option) => option.value === selectedDoc.category)?.label}</span>
                  </div>
                  <div className="grid grid-cols-[140px_1fr] gap-4">
                    <span className="font-semibold text-foreground">File type</span>
                    <span>{selectedDoc.file_type}</span>
                  </div>
                  <div className="grid grid-cols-[140px_1fr] gap-4">
                    <span className="font-semibold text-foreground">Size</span>
                    <span>{formatBytes(selectedDoc.file_size)}</span>
                  </div>
                  <div className="grid grid-cols-[140px_1fr] gap-4">
                    <span className="font-semibold text-foreground">Status</span>
                    <span className="capitalize">{selectedDoc.status}</span>
                  </div>
                  <div className="grid grid-cols-[140px_1fr] gap-4">
                    <span className="font-semibold text-foreground">Tags</span>
                    <span>{selectedDoc.tags.join(", ") || "None"}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-6 rounded-[32px] border border-border-muted bg-card p-6">
                <h3 className="text-base font-bold text-foreground">Version History</h3>
                <div className="space-y-3">
                  {selectedDocumentVersions.map((versionDoc) => (
                    <div key={versionDoc.id} className="rounded-3xl border border-border-muted bg-secondary/70 p-4">
                      <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
                        <div>
                          <p className="font-semibold text-foreground">Version {versionDoc.version}</p>
                          <p>{new Date(versionDoc.uploaded_at).toLocaleDateString()}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => window.open(versionDoc.public_url ?? versionDoc.file_url, "_blank")}
                          className="rounded-full bg-gold/10 px-3 py-2 text-[11px] font-bold uppercase tracking-[0.2em] text-gold transition hover:bg-gold/20"
                        >
                          Open
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-8 rounded-[32px] border border-border-muted bg-secondary/10 p-6">
              <p className="text-sm font-semibold text-foreground">Document Preview</p>
              <div className="mt-4 min-h-[360px] overflow-hidden rounded-[28px] border border-border-muted bg-black/70">
                {selectedDoc.file_type === "application/pdf" ? (
                  <iframe
                    className="h-[460px] w-full"
                    src={selectedDoc.public_url ?? selectedDoc.file_url}
                    title="Document preview"
                  />
                ) : selectedDoc.file_type.startsWith("image/") ? (
                  <img
                    src={selectedDoc.public_url ?? selectedDoc.file_url}
                    alt={selectedDoc.document_name}
                    className="h-[460px] w-full object-contain"
                  />
                ) : (
                  <div className="flex h-[460px] items-center justify-center text-sm text-muted-foreground">
                    Preview available for PDF and images. Use download to open the file in a new window.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
