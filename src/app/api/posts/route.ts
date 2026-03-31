/**
 * GET /api/posts
 *
 * Returns a paginated list of posts from the Supabase `posts` table,
 * ordered by created_at descending.
 *
 * Query parameters:
 *  - limit  (number, default 20)
 *  - offset (number, default 0)
 *  - status ("draft" | "scheduled" | "published" | "failed" | "all")
 *
 * Response: { posts: Post[], total: number }
 * Error:    { error: string }
 */

import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase";
import type { Post } from "@/types";

export async function GET(req: NextRequest): Promise<
  NextResponse<{ posts: Post[]; total: number } | { error: string }>
> {
  try {
    const { searchParams } = new URL(req.url);

    const limit = Math.min(Math.max(Number(searchParams.get("limit") ?? 20), 1), 100);
    const offset = Math.max(Number(searchParams.get("offset") ?? 0), 0);
    const statusFilter = searchParams.get("status") ?? "all";

    const supabase = supabaseServer();

    // Build query
    let query = supabase
      .from("posts")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (statusFilter !== "all") {
      query = query.eq("status", statusFilter);
    }

    const { data, error, count } = await query;

    if (error) {
      console.error("[posts/route] Supabase error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(
      { posts: (data ?? []) as Post[], total: count ?? 0 },
      { status: 200 }
    );
  } catch (err) {
    console.error("[posts/route] Unexpected error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal server error." },
      { status: 500 }
    );
  }
}
