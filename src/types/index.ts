/**
 * Shared TypeScript types for the Blue Zones Nicoya Meta Automation dashboard.
 */

// ── Platform ──────────────────────────────────────────────────────────────────

export type Platform = "instagram" | "facebook" | "both";

// ── Post status ───────────────────────────────────────────────────────────────

export type PostStatus = "draft" | "scheduled" | "published" | "failed";

// ── Stored post record (mirrors the Supabase `posts` table) ──────────────────

export interface Post {
  id: string;
  /** Public URL of the image in Supabase Storage */
  image_url: string;
  caption: string;
  platform: Platform;
  status: PostStatus;
  /** ISO-8601 datetime string for when the post should go live */
  scheduled_at: string | null;
  /** ISO-8601 datetime string when the record was created */
  created_at: string;
  /** Meta container/post IDs returned by the Graph API */
  meta_instagram_container_id?: string | null;
  meta_instagram_post_id?: string | null;
  meta_facebook_post_id?: string | null;
  /** Optional user-supplied error message for failed posts */
  error_message?: string | null;
}

// ── API request / response bodies ────────────────────────────────────────────

export interface ScheduleRequest {
  imageUrl: string;
  caption: string;
  platform: Platform;
  /** ISO-8601 datetime. If omitted the post is published immediately. */
  scheduledTime?: string;
}

export interface ScheduleResponse {
  success: boolean;
  postId?: string;
  instagramContainerId?: string;
  facebookPostId?: string;
  error?: string;
}

export interface CaptionRequest {
  imageUrl: string;
  /** Extra brand or campaign context passed to Claude */
  brandContext?: string;
  /** "en" | "es" | "bilingual" */
  language?: "en" | "es" | "bilingual";
}

export interface CaptionResponse {
  caption: string;
  error?: string;
}

export interface VariationRequest {
  imageUrl: string;
  /** Freeform prompt describing the desired variation */
  prompt?: string;
}

export interface VariationResponse {
  variationUrls: string[];
  error?: string;
}

export interface UploadResponse {
  publicUrl: string;
  path: string;
  error?: string;
}

// ── Component prop types ──────────────────────────────────────────────────────

export interface PostCardProps {
  post: Post;
  onDelete?: (id: string) => void;
}

export interface ImageDropzoneProps {
  onFileSelected: (file: File) => void;
  isUploading?: boolean;
  accept?: string;
  maxSizeMB?: number;
}

export interface CaptionEditorProps {
  value: string;
  onChange: (value: string) => void;
  onGenerate?: (language: "en" | "es" | "bilingual") => void;
  isGenerating?: boolean;
}

export interface PlatformSelectorProps {
  value: Platform;
  onChange: (platform: Platform) => void;
}

// ── fal.ai result shape (partial — only fields we use) ────────────────────────

export interface FalImageResult {
  url: string;
  width?: number;
  height?: number;
  content_type?: string;
}

export interface FalFluxResult {
  images: FalImageResult[];
  timings?: Record<string, number>;
  seed?: number;
  has_nsfw_concepts?: boolean[];
}
