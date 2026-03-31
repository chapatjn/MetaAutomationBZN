"use client";

/**
 * /posts
 *
 * Displays all scheduled and published posts loaded from the Supabase
 * `posts` table via GET /api/posts.
 *
 * Features:
 *  - Filter by status (All / Scheduled / Published / Failed)
 *  - Pagination (load more)
 *  - Refresh button
 *  - Empty state
 */

import { useCallback, useEffect, useState } from "react";
import { PostCard } from "@/components/PostCard";
import type { Post, PostStatus } from "@/types";

const PAGE_SIZE = 12;

type FilterStatus = PostStatus | "all";

const FILTER_OPTIONS: Array<{ value: FilterStatus; label: string; labelEs: string }> = [
  { value: "all", label: "All Posts", labelEs: "Todos" },
  { value: "scheduled", label: "Scheduled", labelEs: "Programados" },
  { value: "published", label: "Published", labelEs: "Publicados" },
  { value: "draft", label: "Drafts", labelEs: "Borradores" },
  { value: "failed", label: "Failed", labelEs: "Fallidos" },
];

export default function PostsPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [filter, setFilter] = useState<FilterStatus>("all");
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ── Fetch ──────────────────────────────────────────────────────────────────

  const fetchPosts = useCallback(
    async (newOffset: number, newFilter: FilterStatus, replace: boolean) => {
      const isInitial = newOffset === 0 && replace;
      if (isInitial) setIsLoading(true);
      else setIsLoadingMore(true);
      setError(null);

      try {
        const params = new URLSearchParams({
          limit: String(PAGE_SIZE),
          offset: String(newOffset),
          status: newFilter,
        });

        const res = await fetch(`/api/posts?${params.toString()}`);
        const data = await res.json();

        if (!res.ok || data.error) {
          setError(data.error ?? "Failed to load posts.");
          return;
        }

        const fetched = data.posts as Post[];
        setPosts((prev) => (replace ? fetched : [...prev, ...fetched]));
        setTotal(data.total as number);
        setOffset(newOffset + fetched.length);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Network error.");
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    },
    []
  );

  // Initial load and filter change
  useEffect(() => {
    fetchPosts(0, filter, true);
  }, [filter, fetchPosts]);

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleFilterChange = (value: FilterStatus) => {
    setFilter(value);
    setOffset(0);
  };

  const handleLoadMore = () => {
    fetchPosts(offset, filter, false);
  };

  const handleRefresh = () => {
    fetchPosts(0, filter, true);
    setOffset(0);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this post record? This will NOT remove it from Meta.")) return;
    // Optimistic UI update
    setPosts((prev) => prev.filter((p) => p.id !== id));
    setTotal((t) => Math.max(t - 1, 0));

    // TODO: Add DELETE /api/posts/:id endpoint to actually remove from Supabase
  };

  const hasMore = posts.length < total;

  // ── Render ───────────────────────────────────────────────────────────────

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Scheduled Posts
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {total > 0
              ? `${total} post${total !== 1 ? "s" : ""} total`
              : "No posts yet"}
            {filter !== "all" && (
              <span className="ml-1 italic">· filtered by {filter}</span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="/upload"
            className="px-3 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            + New Post
          </a>
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isLoading}
            title="Refresh"
            className="px-3 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-40 transition-colors"
          >
            ↻ Refresh
          </button>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1.5 flex-wrap">
        {FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => handleFilterChange(opt.value)}
            className={[
              "px-3 py-1.5 rounded-lg text-xs font-medium transition-all border",
              filter === opt.value
                ? "bg-primary text-primary-foreground border-primary"
                : "border-border text-muted-foreground hover:text-foreground hover:bg-muted",
            ].join(" ")}
          >
            {opt.label}
            <span className="ml-1 opacity-60 italic text-[10px] hidden sm:inline">
              {opt.labelEs}
            </span>
          </button>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div className="text-sm text-destructive bg-destructive/10 px-4 py-3 rounded-lg border border-destructive/20">
          ⚠ {error}
          <button
            type="button"
            onClick={handleRefresh}
            className="ml-2 underline hover:no-underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading skeleton */}
      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="glass-card overflow-hidden animate-pulse"
            >
              <div className="aspect-square bg-muted/50" />
              <div className="p-4 space-y-3">
                <div className="h-3 bg-muted rounded w-3/4" />
                <div className="h-3 bg-muted rounded w-1/2" />
                <div className="h-3 bg-muted rounded w-2/3" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Posts grid */}
      {!isLoading && posts.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} onDelete={handleDelete} />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!isLoading && posts.length === 0 && !error && (
        <div className="text-center py-16 space-y-4">
          <div className="text-5xl opacity-40">🌿</div>
          <h3 className="font-medium text-foreground/60">No posts yet</h3>
          <p className="text-sm text-muted-foreground max-w-xs mx-auto">
            {filter === "all"
              ? "Upload your first image and schedule a post to see it here."
              : `No ${filter} posts found. Try a different filter.`}
          </p>
          {filter === "all" && (
            <a
              href="/upload"
              className="inline-block mt-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
            >
              Upload Your First Post
            </a>
          )}
        </div>
      )}

      {/* Load more */}
      {!isLoading && hasMore && (
        <div className="flex justify-center pt-4">
          <button
            type="button"
            onClick={handleLoadMore}
            disabled={isLoadingMore}
            className="px-6 py-2.5 rounded-lg border border-border text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-40 transition-colors flex items-center gap-2"
          >
            {isLoadingMore ? (
              <>
                <span className="w-4 h-4 border-2 border-muted-foreground border-t-transparent rounded-full animate-spin" />
                Loading…
              </>
            ) : (
              `Load more (${total - posts.length} remaining)`
            )}
          </button>
        </div>
      )}
    </div>
  );
}
