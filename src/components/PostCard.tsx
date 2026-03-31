"use client";

/**
 * PostCard
 *
 * Displays a single scheduled or published post with its image, caption,
 * target platform, publication status, and scheduled/created time.
 */

import Image from "next/image";
import { formatDistanceToNow, format } from "date-fns";
import type { Post, PostCardProps } from "@/types";

// ── Status badge ─────────────────────────────────────────────────────────────

const STATUS_STYLES: Record<Post["status"], string> = {
  draft:
    "bg-muted text-muted-foreground border border-border",
  scheduled:
    "bg-blue-500/15 text-blue-400 border border-blue-500/30",
  published:
    "bg-primary/15 text-primary border border-primary/30",
  failed:
    "bg-destructive/15 text-destructive border border-destructive/30",
};

const STATUS_LABELS: Record<Post["status"], string> = {
  draft: "Draft",
  scheduled: "Scheduled",
  published: "Published",
  failed: "Failed",
};

// ── Platform badge ────────────────────────────────────────────────────────────

const PLATFORM_ICONS: Record<Post["platform"], string> = {
  instagram: "📸",
  facebook: "📘",
  both: "📱",
};

const PLATFORM_LABELS: Record<Post["platform"], string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  both: "Instagram + Facebook",
};

// ── Component ─────────────────────────────────────────────────────────────────

export function PostCard({ post, onDelete }: PostCardProps) {
  const scheduledDate = post.scheduled_at ? new Date(post.scheduled_at) : null;
  const createdDate = new Date(post.created_at);

  return (
    <article className="glass-card overflow-hidden flex flex-col group hover:border-primary/30 transition-all duration-200">
      {/* Image */}
      <div className="relative w-full aspect-square bg-muted overflow-hidden">
        <Image
          src={post.image_url}
          alt="Post image"
          fill
          className="object-cover group-hover:scale-[1.02] transition-transform duration-300"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          unoptimized={
            // fal.ai URLs are dynamic — skip Next.js image optimization
            post.image_url.includes("fal.run")
          }
        />

        {/* Status overlay badge */}
        <div className="absolute top-2 left-2">
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[post.status]}`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                post.status === "published"
                  ? "bg-primary"
                  : post.status === "scheduled"
                  ? "bg-blue-400"
                  : post.status === "failed"
                  ? "bg-destructive"
                  : "bg-muted-foreground"
              }`}
            />
            {STATUS_LABELS[post.status]}
          </span>
        </div>

        {/* Platform badge */}
        <div className="absolute top-2 right-2">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-background/80 backdrop-blur-sm border border-border/50 text-foreground/80">
            {PLATFORM_ICONS[post.platform]}{" "}
            {PLATFORM_LABELS[post.platform]}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col gap-3">
        {/* Caption */}
        <p className="text-sm text-foreground/80 leading-relaxed line-clamp-4">
          {post.caption}
        </p>

        {/* Meta info */}
        <div className="mt-auto space-y-1 text-xs text-muted-foreground">
          {scheduledDate ? (
            <div className="flex items-center gap-1.5">
              <span>🗓</span>
              <span>
                Scheduled for{" "}
                <strong className="text-foreground/70">
                  {format(scheduledDate, "MMM d, yyyy 'at' h:mm a")}
                </strong>
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <span>✅</span>
              <span>
                Published{" "}
                {formatDistanceToNow(createdDate, { addSuffix: true })}
              </span>
            </div>
          )}

          <div className="flex items-center gap-1.5">
            <span>🕐</span>
            <span>Created {formatDistanceToNow(createdDate, { addSuffix: true })}</span>
          </div>

          {/* Meta IDs (collapsed) */}
          {(post.meta_instagram_post_id || post.meta_facebook_post_id) && (
            <details className="group/details mt-1">
              <summary className="cursor-pointer hover:text-foreground transition-colors list-none flex items-center gap-1">
                <span className="text-[10px] border border-border/50 px-1.5 py-0.5 rounded hover:bg-muted transition-colors">
                  Meta IDs
                </span>
              </summary>
              <div className="mt-1 space-y-0.5 font-mono text-[10px] text-muted-foreground/70">
                {post.meta_instagram_post_id && (
                  <p>IG: {post.meta_instagram_post_id}</p>
                )}
                {post.meta_facebook_post_id && (
                  <p>FB: {post.meta_facebook_post_id}</p>
                )}
              </div>
            </details>
          )}

          {/* Error message */}
          {post.status === "failed" && post.error_message && (
            <p className="text-destructive text-[11px] mt-1 bg-destructive/10 px-2 py-1 rounded">
              ⚠ {post.error_message}
            </p>
          )}
        </div>

        {/* Delete action */}
        {onDelete && (
          <button
            onClick={() => onDelete(post.id)}
            className="mt-2 text-xs text-muted-foreground hover:text-destructive transition-colors self-start"
            aria-label="Delete post"
          >
            Delete
          </button>
        )}
      </div>
    </article>
  );
}
