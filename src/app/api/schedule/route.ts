/**
 * POST /api/schedule
 *
 * Publishes or schedules a post to Instagram, Facebook, or both platforms
 * via the Meta Graph API. Also creates/updates a record in the Supabase
 * `posts` table for the post history.
 *
 * Request body (JSON):
 *  {
 *    imageUrl: string          — required, public URL
 *    caption: string           — required
 *    platform: Platform        — "instagram" | "facebook" | "both"
 *    scheduledTime?: string    — ISO-8601; omit to publish immediately
 *  }
 *
 * Response: { success: true, postId: string, ... }
 * Error:    { success: false, error: string }
 */

import { NextRequest, NextResponse } from "next/server";
import {
  uploadImageToInstagram,
  publishInstagramContainer,
  scheduleInstagramPost,
  postToFacebook,
} from "@/lib/meta";
import { supabaseServer } from "@/lib/supabase";
import type { ScheduleRequest, ScheduleResponse } from "@/types";

export async function POST(
  req: NextRequest
): Promise<NextResponse<ScheduleResponse>> {
  try {
    const body = (await req.json()) as Partial<ScheduleRequest>;

    // ── Validate ──────────────────────────────────────────────────────────────

    if (!body.imageUrl) {
      return NextResponse.json(
        { success: false, error: "imageUrl is required." },
        { status: 400 }
      );
    }
    if (!body.caption) {
      return NextResponse.json(
        { success: false, error: "caption is required." },
        { status: 400 }
      );
    }
    if (!["instagram", "facebook", "both"].includes(body.platform ?? "")) {
      return NextResponse.json(
        { success: false, error: 'platform must be "instagram", "facebook", or "both".' },
        { status: 400 }
      );
    }

    const { imageUrl, caption, platform, scheduledTime } = body as ScheduleRequest;
    const isScheduled = Boolean(scheduledTime);

    // Validate that scheduled time is in the future (and far enough for Meta)
    if (scheduledTime) {
      const schedMs = new Date(scheduledTime).getTime();
      const nowMs = Date.now();
      const tenMinMs = 10 * 60 * 1000;

      if (isNaN(schedMs)) {
        return NextResponse.json(
          { success: false, error: "scheduledTime is not a valid ISO-8601 date." },
          { status: 400 }
        );
      }
      if (schedMs < nowMs + tenMinMs) {
        return NextResponse.json(
          {
            success: false,
            error:
              "scheduledTime must be at least 10 minutes in the future (Meta API requirement).",
          },
          { status: 400 }
        );
      }
    }

    // ── Publish / Schedule on Meta ────────────────────────────────────────────

    let instagramContainerId: string | undefined;
    let instagramPostId: string | undefined;
    let facebookPostId: string | undefined;

    // Instagram
    if (platform === "instagram" || platform === "both") {
      if (isScheduled && scheduledTime) {
        const { containerId } = await scheduleInstagramPost(
          imageUrl,
          caption,
          scheduledTime
        );
        instagramContainerId = containerId;
      } else {
        instagramContainerId = await uploadImageToInstagram(imageUrl, caption);
        instagramPostId = await publishInstagramContainer(instagramContainerId);
      }
    }

    // Facebook
    if (platform === "facebook" || platform === "both") {
      facebookPostId = await postToFacebook(
        null, // uses META_FACEBOOK_PAGE_ID env var
        imageUrl,
        caption,
        scheduledTime
      );
    }

    // ── Persist to Supabase ───────────────────────────────────────────────────

    const supabase = supabaseServer();

    const { data: postRecord, error: dbError } = await supabase
      .from("posts")
      .insert({
        image_url: imageUrl,
        caption,
        platform,
        status: isScheduled ? "scheduled" : "published",
        scheduled_at: scheduledTime ?? null,
        meta_instagram_container_id: instagramContainerId ?? null,
        meta_instagram_post_id: instagramPostId ?? null,
        meta_facebook_post_id: facebookPostId ?? null,
      })
      .select("id")
      .single();

    if (dbError) {
      // Log but don't fail — the post was already sent to Meta
      console.error("[schedule/route] Supabase insert error:", dbError);
    }

    return NextResponse.json(
      {
        success: true,
        postId: postRecord?.id,
        instagramContainerId,
        facebookPostId,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("[schedule/route] Error:", err);
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "Internal server error.",
      },
      { status: 500 }
    );
  }
}
