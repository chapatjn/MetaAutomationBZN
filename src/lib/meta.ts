/**
 * Meta Graph API helpers.
 *
 * Covers:
 *  - Instagram Content Publishing API (v19.0)
 *  - Facebook Pages API for photo/link posts
 *
 * Required app permissions:
 *  instagram_basic, instagram_content_publish,
 *  pages_manage_posts, pages_read_engagement
 *
 * All functions throw on non-2xx responses so callers can wrap in try/catch.
 */

const GRAPH_API_VERSION = "v19.0";
const GRAPH_BASE = `https://graph.facebook.com/${GRAPH_API_VERSION}`;

// ── Env helpers ───────────────────────────────────────────────────────────────

function getToken(): string {
  const token = process.env.META_PAGE_ACCESS_TOKEN;
  if (!token) throw new Error("META_PAGE_ACCESS_TOKEN is not set.");
  return token;
}

function getIgAccountId(): string {
  const id = process.env.META_INSTAGRAM_BUSINESS_ACCOUNT_ID;
  if (!id) throw new Error("META_INSTAGRAM_BUSINESS_ACCOUNT_ID is not set.");
  return id;
}

function getFbPageId(): string {
  const id = process.env.META_FACEBOOK_PAGE_ID;
  if (!id) throw new Error("META_FACEBOOK_PAGE_ID is not set.");
  return id;
}

// ── Generic request helper ────────────────────────────────────────────────────

async function graphRequest<T = unknown>(
  endpoint: string,
  method: "GET" | "POST",
  body?: Record<string, string | number | boolean>
): Promise<T> {
  const url = `${GRAPH_BASE}/${endpoint}`;

  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    // Next.js fetch cache — opt out for mutations
    cache: "no-store",
  });

  const json = (await res.json()) as T & { error?: { message: string } };

  if (!res.ok || (json as { error?: { message: string } }).error) {
    const msg =
      (json as { error?: { message: string } }).error?.message ??
      `Graph API error: HTTP ${res.status}`;
    throw new Error(msg);
  }

  return json;
}

// ── Instagram ─────────────────────────────────────────────────────────────────

/**
 * Step 1 of 2 for Instagram publishing.
 * Creates a media container and returns its ID.
 *
 * @param imageUrl  Publicly accessible URL of the image (HTTPS required).
 * @param caption   Post caption (hashtags, emojis, line breaks all supported).
 */
export async function uploadImageToInstagram(
  imageUrl: string,
  caption: string
): Promise<string> {
  const igAccountId = getIgAccountId();

  const data = await graphRequest<{ id: string }>(
    `${igAccountId}/media`,
    "POST",
    {
      image_url: imageUrl,
      caption,
      access_token: getToken(),
    }
  );

  return data.id;
}

/**
 * Step 2 of 2 for Instagram publishing.
 * Publishes a previously created media container immediately.
 *
 * @param containerId  ID returned by `uploadImageToInstagram`.
 */
export async function publishInstagramContainer(
  containerId: string
): Promise<string> {
  const igAccountId = getIgAccountId();

  const data = await graphRequest<{ id: string }>(
    `${igAccountId}/media_publish`,
    "POST",
    {
      creation_id: containerId,
      access_token: getToken(),
    }
  );

  return data.id; // published media ID
}

/**
 * Creates a scheduled Instagram post.
 * The Meta API requires `scheduled_publish_time` to be at least 10 minutes
 * and at most 75 days in the future (Unix timestamp).
 *
 * @param imageUrl       Publicly accessible image URL.
 * @param caption        Post caption.
 * @param scheduledTime  ISO-8601 datetime string for the desired publish time.
 * @returns              The media container ID (stored for reference).
 */
export async function scheduleInstagramPost(
  imageUrl: string,
  caption: string,
  scheduledTime: string
): Promise<{ containerId: string }> {
  const igAccountId = getIgAccountId();
  const scheduledTimestamp = Math.floor(new Date(scheduledTime).getTime() / 1000);

  // Create the container with scheduling enabled
  const container = await graphRequest<{ id: string }>(
    `${igAccountId}/media`,
    "POST",
    {
      image_url: imageUrl,
      caption,
      published: false,
      scheduled_publish_time: scheduledTimestamp,
      access_token: getToken(),
    }
  );

  return { containerId: container.id };
}

// ── Facebook ──────────────────────────────────────────────────────────────────

/**
 * Publishes or schedules a photo post to the configured Facebook Page.
 *
 * @param pageId         Facebook Page ID (defaults to META_FACEBOOK_PAGE_ID).
 * @param imageUrl       Publicly accessible image URL.
 * @param caption        Post message / caption.
 * @param scheduledTime  Optional ISO-8601 datetime. If provided, the post is
 *                       scheduled rather than published immediately.
 * @returns              The created post ID.
 */
export async function postToFacebook(
  pageId: string | null,
  imageUrl: string,
  caption: string,
  scheduledTime?: string
): Promise<string> {
  const resolvedPageId = pageId ?? getFbPageId();

  const body: Record<string, string | number | boolean> = {
    url: imageUrl,
    caption,
    access_token: getToken(),
  };

  if (scheduledTime) {
    body.published = false;
    body.scheduled_publish_time = Math.floor(
      new Date(scheduledTime).getTime() / 1000
    );
  }

  const data = await graphRequest<{ id: string; post_id?: string }>(
    `${resolvedPageId}/photos`,
    "POST",
    body
  );

  // `/photos` returns `post_id` for the feed post and `id` for the photo object.
  return data.post_id ?? data.id;
}

// ── Polling helper (optional — used to check container status) ────────────────

export type ContainerStatus =
  | "EXPIRED"
  | "ERROR"
  | "FINISHED"
  | "IN_PROGRESS"
  | "PUBLISHED";

/**
 * Polls the status of an Instagram media container.
 * Useful when publishing video or carousel content that takes time to process.
 */
export async function getContainerStatus(
  containerId: string
): Promise<ContainerStatus> {
  const data = await graphRequest<{ status_code: ContainerStatus }>(
    `${containerId}?fields=status_code&access_token=${getToken()}`,
    "GET"
  );
  return data.status_code;
}
