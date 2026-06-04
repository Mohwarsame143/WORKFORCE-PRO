import { NextRequest, NextResponse } from "next/server";
import pdfParse from "pdf-parse";
import { getSupabaseAdmin } from "@/lib/supabaseClient";

const BUCKET = "documents";

const categoryFolderMap: Record<string, string> = {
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

const allowedFileTypes = ["pdf", "docx", "xlsx", "jpg", "jpeg", "png", "zip"];

const sanitizeName = (name: string) => name.replace(/[^a-zA-Z0-9._-]/g, "_").replace(/_+/g, "_");

const extractPdfText = async (buffer: Buffer) => {
  try {
    const data = await pdfParse(buffer);
    return data.text ? data.text.trim() : "";
  } catch (error) {
    return "";
  }
};

const buildCsv = (documents: any[]) => {
  const headers = [
    "Document Name",
    "Category",
    "Permission Scope",
    "Uploaded By",
    "Uploaded At",
    "Version",
    "Status",
    "File Type",
    "File Size",
    "Tags",
  ];

  const rows = documents.map((doc) => [
    `"${doc.document_name.replace(/"/g, '""')}"`,
    doc.category,
    doc.permission_scope,
    doc.uploaded_by,
    doc.uploaded_at,
    String(doc.version),
    doc.status,
    doc.file_type,
    String(doc.file_size),
    `"${(doc.tags ?? []).join(", ").replace(/"/g, '""')}"`,
  ]);

  return [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");
};

export async function POST(request: NextRequest) {
  const admin = getSupabaseAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Server is missing SUPABASE_SERVICE_ROLE_KEY" }, { status: 500 });
  }

  const formData = (await request.formData()) as any;
  const company_id = formData.get("company_id")?.toString();
  const uploaded_by = formData.get("uploaded_by")?.toString();
  const category = formData.get("category")?.toString() ?? "other";
  const permission_scope = formData.get("permission_scope")?.toString() ?? "open_to_worker";
  const tagsField = formData.get("tags")?.toString() ?? "";
  const status = formData.get("status")?.toString() ?? "active";

  if (!company_id || !uploaded_by) {
    return NextResponse.json({ error: "Missing company_id or uploaded_by" }, { status: 400 });
  }

  const tags = tagsField
    .split(",")
    .map((tag: string) => tag.trim())
    .filter(Boolean);

  const files = formData.getAll("files").filter((item: unknown) => item instanceof File) as File[];
  if (!files.length) {
    return NextResponse.json({ error: "No files uploaded" }, { status: 400 });
  }

  const results: any[] = [];

  for (const file of files) {
    const nameFromField = formData.get("document_name")?.toString() || file.name;
    const document_name = nameFromField || file.name;
    const extension = file.name.split(".").pop()?.toLowerCase() ?? "";

    if (!allowedFileTypes.includes(extension)) {
      return NextResponse.json({ error: `Unsupported file type: ${extension}` }, { status: 400 });
    }

    const folder = categoryFolderMap[category] ?? categoryFolderMap.other;
    const safeFileName = sanitizeName(`${Date.now()}-${document_name}`);
    const storagePath = `${company_id}/${folder}/${safeFileName}`;
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const uploadResult = await admin.storage.from(BUCKET).upload(storagePath, buffer, {
      contentType: file.type || undefined,
      upsert: false,
    });

    if (uploadResult.error) {
      return NextResponse.json({ error: uploadResult.error.message }, { status: 500 });
    }

    const text_content = extension === "pdf" ? await extractPdfText(buffer) : "";
    const file_url = storagePath;
    const file_type = file.type || extension;
    const file_size = buffer.byteLength;
    const uploaded_at = new Date().toISOString();

    const existingResponse = await admin
      .from("documents")
      .select("id, version, file_url")
      .eq("company_id", company_id)
      .eq("document_name", document_name)
      .single();

    let finalDocument: any = null;

    if (existingResponse.data) {
        const existing = existingResponse.data;
      await admin.from("document_versions").insert({
        document_id: existing.id,
        version: existing.version,
        url: existing.file_url,
        updated_by: uploaded_by,
      });

      const { data: updatedDoc, error: updateError } = await admin
        .from("documents")
        .update({
          document_name,
          category,
          permission_scope,
          tags,
          file_url,
          file_size,
          file_type,
          uploaded_at,
          version: existing.version + 1,
          status,
          text_content,
        })
        .eq("id", existing.id)
        .single();

      if (updateError) {
        return NextResponse.json({ error: updateError.message }, { status: 500 });
      }
      finalDocument = updatedDoc;
    } else {
      const { data: insertedDoc, error: insertError } = await admin.from("documents").insert({
        uploaded_by,
        user_id: uploaded_by,
        company_id,
        document_name,
        category,
        permission_scope,
        tags,
        file_url,
        file_size,
        file_type,
        uploaded_at,
        version: 1,
        status,
        text_content,
      }).single();

      if (insertError) {
        return NextResponse.json({ error: insertError.message }, { status: 500 });
      }
      finalDocument = insertedDoc;
    }

    const signed = await admin.storage.from(BUCKET).createSignedUrl(storagePath, 60 * 60);
    const public_url = signed.data?.signedUrl ?? "";

    results.push({ ...finalDocument, public_url });
  }

  return NextResponse.json({ documents: results });
}

export async function GET(request: NextRequest) {
  const admin = getSupabaseAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Server is missing SUPABASE_SERVICE_ROLE_KEY" }, { status: 500 });
  }

  const url = new URL(request.url);
  const company_id = url.searchParams.get("company_id");
  const search = url.searchParams.get("search") ?? "";
  const category = url.searchParams.get("category");
  const permission_scope = url.searchParams.get("permission_scope");
  const exportFormat = url.searchParams.get("export");

  if (!company_id) {
    return NextResponse.json({ error: "company_id query parameter is required" }, { status: 400 });
  }

  let query = admin.from("documents").select("*").eq("company_id", company_id);

  if (category && category !== "all") {
    query = query.eq("category", category);
  }
  if (permission_scope && permission_scope !== "all") {
    query = query.eq("permission_scope", permission_scope);
  }
  if (search) {
    const sanitized = search.replace(/"/g, "\\\"");
    query = query.or(`document_name.ilike.%${sanitized}%,text_content.ilike.%${sanitized}%`);
  }

  const { data, error } = await query.order("uploaded_at", { ascending: false });
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  const documents = Array.isArray(data) ? data : [];

  const withUrls = await Promise.all(
    documents.map(async (doc: any) => {
      if (doc.file_url && admin) {
        const signed = await admin.storage.from(BUCKET).createSignedUrl(doc.file_url, 60 * 60);
        return { ...doc, public_url: signed.data?.signedUrl ?? "" };
      }
      return { ...doc, public_url: "" };
    })
  );

  if (exportFormat === "csv") {
    const csv = buildCsv(withUrls);
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="documents-export-${company_id}.csv"`,
      },
    });
  }

  return NextResponse.json({ documents: withUrls });
}

export async function DELETE(request: NextRequest) {
  const admin = getSupabaseAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Server is missing SUPABASE_SERVICE_ROLE_KEY" }, { status: 500 });
  }

  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Document id is required" }, { status: 400 });
  }

  const { data: existing, error: fetchError } = await admin.from("documents").select("id, file_url").eq("id", id).single();
  if (fetchError || !existing) {
    return NextResponse.json({ error: fetchError?.message ?? "Document not found" }, { status: 404 });
  }

  if (existing.file_url) {
    await admin.storage.from(BUCKET).remove([existing.file_url]);
  }

  const { error: deleteError } = await admin.from("documents").delete().eq("id", id);
  if (deleteError) {
    return NextResponse.json({ error: deleteError.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
