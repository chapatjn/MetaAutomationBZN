/**
 * POST /api/upload
 *
 * Receives a multipart form upload, stores the file in the Supabase "posts"
 * Storage bucket, and returns the public URL.
 *
 * Form fields:
 *  - file (File) — required, the image to upload
 *
 * Response: { publicUrl: string, path: string }
 * Error:    { error: string }
 */

import { NextRequest, NextResponse } from "next/server";
import { supabaseServer, STORAGE_BUCKET } from "@/lib/supabase";
import type { UploadResponse } from "@/types";

// 10 MB upload limit
const MAX_SIZE_BYTES = 10 * 1024 * 1024;

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
]);

export async function POST(req: NextRequest): Promise<NextResponse<UploadResponse>> {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    // ── Validation ────────────────────────────────────────────────────────────

    if (!file || typeof file === "string") {
      return NextResponse.json(
        { publicUrl: "", path: "", error: "No file provided." },
        { status: 400 }
      );
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        {
          publicUrl: "",
          path: "",
          error: `File too large. Maximum allowed size is ${MAX_SIZE_BYTES / 1024 / 1024} MB.`,
        },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        {
          publicUrl: "",
          path: "",
          error: `Unsupported file type: ${file.type}. Allowed: JPEG, PNG, WebP, GIF.`,
        },
        { status: 400 }
      );
    }

    // ── Build a unique storage path ───────────────────────────────────────────

    const extension = file.name.split(".").pop() ?? "jpg";
    const timestamp = Date.now();
    const safeName = file.name
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .replace(/\s+/g, "_");
    const storagePath = `uploads/${timestamp}_${safeName}`;

    // ── Upload to Supabase Storage ────────────────────────────────────────────

    const supabase = supabaseServer();
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(storagePath, buffer, {
        contentType: file.type,
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      console.error("[upload/route] Supabase upload error:", uploadError);
      return NextResponse.json(
        { publicUrl: "", path: "", error: uploadError.message },
        { status: 500 }
      );
    }

    // ── Get the public URL ────────────────────────────────────────────────────

    const { data: urlData } = supabase.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(storagePath);

    return NextResponse.json(
      { publicUrl: urlData.publicUrl, path: storagePath },
      { status: 200 }
    );
  } catch (err) {
    console.error("[upload/route] Unexpected error:", err);
    return NextResponse.json(
      {
        publicUrl: "",
        path: "",
        error: err instanceof Error ? err.message : "Internal server error.",
      },
      { status: 500 }
    );
  }
}
