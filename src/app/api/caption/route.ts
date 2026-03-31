/**
 * POST /api/caption
 *
 * Accepts an image URL and optional context, calls Claude, returns a caption.
 *
 * Request body (JSON):
 *  {
 *    imageUrl: string        — required
 *    brandContext?: string   — optional extra campaign context
 *    language?: "en" | "es" | "bilingual"  — default: "bilingual"
 *  }
 *
 * Response: { caption: string }
 * Error:    { error: string }
 */

import { NextRequest, NextResponse } from "next/server";
import { generateCaption } from "@/lib/claude";
import type { CaptionRequest, CaptionResponse } from "@/types";

export async function POST(
  req: NextRequest
): Promise<NextResponse<CaptionResponse>> {
  try {
    const body = (await req.json()) as Partial<CaptionRequest>;

    // ── Validate ──────────────────────────────────────────────────────────────

    if (!body.imageUrl || typeof body.imageUrl !== "string") {
      return NextResponse.json(
        { caption: "", error: "imageUrl is required." },
        { status: 400 }
      );
    }

    const language = body.language ?? "bilingual";
    if (!["en", "es", "bilingual"].includes(language)) {
      return NextResponse.json(
        {
          caption: "",
          error: `Invalid language "${language}". Must be "en", "es", or "bilingual".`,
        },
        { status: 400 }
      );
    }

    // ── Generate ──────────────────────────────────────────────────────────────

    const caption = await generateCaption(
      body.imageUrl,
      body.brandContext,
      language as "en" | "es" | "bilingual"
    );

    return NextResponse.json({ caption }, { status: 200 });
  } catch (err) {
    console.error("[caption/route] Error:", err);
    return NextResponse.json(
      {
        caption: "",
        error: err instanceof Error ? err.message : "Internal server error.",
      },
      { status: 500 }
    );
  }
}
