/**
 * POST /api/variations
 *
 * Accepts an image URL and optional prompt, calls fal.ai Flux, returns
 * an array of variation image URLs.
 *
 * Request body (JSON):
 *  {
 *    imageUrl: string    — required
 *    prompt?: string     — optional style/variation guidance
 *    numImages?: number  — 1–4, default: 2
 *  }
 *
 * Response: { variationUrls: string[] }
 * Error:    { error: string }
 */

import { NextRequest, NextResponse } from "next/server";
import { generateImageVariation } from "@/lib/fal";
import type { VariationRequest, VariationResponse } from "@/types";

export async function POST(
  req: NextRequest
): Promise<NextResponse<VariationResponse>> {
  try {
    const body = (await req.json()) as Partial<VariationRequest> & {
      numImages?: number;
    };

    // ── Validate ──────────────────────────────────────────────────────────────

    if (!body.imageUrl || typeof body.imageUrl !== "string") {
      return NextResponse.json(
        { variationUrls: [], error: "imageUrl is required." },
        { status: 400 }
      );
    }

    const numImages = Math.min(Math.max(Number(body.numImages ?? 2), 1), 4);

    // ── Generate ──────────────────────────────────────────────────────────────

    const variationUrls = await generateImageVariation(
      body.imageUrl,
      body.prompt,
      numImages
    );

    return NextResponse.json({ variationUrls }, { status: 200 });
  } catch (err) {
    console.error("[variations/route] Error:", err);
    return NextResponse.json(
      {
        variationUrls: [],
        error: err instanceof Error ? err.message : "Internal server error.",
      },
      { status: 500 }
    );
  }
}
