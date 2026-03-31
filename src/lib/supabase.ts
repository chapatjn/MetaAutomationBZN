/**
 * Supabase client helpers.
 *
 * Two clients are exported:
 *  - `supabaseBrowser` — for use in Client Components (uses the public anon key).
 *  - `supabaseServer` — for use in Server Components and API Routes (uses the
 *    service-role key to bypass Row Level Security when needed).
 *
 * The Supabase Storage bucket expected by this app is named "posts".
 * Create it in the Supabase dashboard with public read access:
 *   Dashboard → Storage → New Bucket → name: "posts" → Public: ON
 *
 * The expected `posts` table schema (run in the SQL Editor):
 * ─────────────────────────────────────────────────────────────────────────────
 * create table public.posts (
 *   id                             uuid primary key default gen_random_uuid(),
 *   image_url                      text not null,
 *   caption                        text not null,
 *   platform                       text not null check (platform in ('instagram','facebook','both')),
 *   status                         text not null default 'draft'
 *                                    check (status in ('draft','scheduled','published','failed')),
 *   scheduled_at                   timestamptz,
 *   created_at                     timestamptz not null default now(),
 *   meta_instagram_container_id    text,
 *   meta_instagram_post_id         text,
 *   meta_facebook_post_id          text,
 *   error_message                  text
 * );
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// ── Environment variable validation ──────────────────────────────────────────

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing required environment variable: ${name}. ` +
        `Copy .env.local.example to .env.local and fill in the value.`
    );
  }
  return value;
}

// ── Browser client (singleton via module-level caching) ──────────────────────

let _browserClient: SupabaseClient | null = null;

/**
 * Returns a Supabase client safe to use in Client Components.
 * Uses `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
 * The anon key is intentionally public — protect data via Row Level Security.
 */
export function supabaseBrowser(): SupabaseClient {
  if (_browserClient) return _browserClient;

  _browserClient = createClient(
    requireEnv("NEXT_PUBLIC_SUPABASE_URL"),
    requireEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
    {
      auth: {
        persistSession: false, // internal tool — no user auth needed
      },
    }
  );

  return _browserClient;
}

// ── Server client ─────────────────────────────────────────────────────────────

/**
 * Returns a Supabase client for use in API Routes and Server Components.
 * Uses `SUPABASE_SERVICE_ROLE_KEY` which bypasses Row Level Security.
 *
 * NEVER expose this client or its key to the browser.
 */
export function supabaseServer(): SupabaseClient {
  return createClient(
    requireEnv("NEXT_PUBLIC_SUPABASE_URL"),
    requireEnv("SUPABASE_SERVICE_ROLE_KEY"),
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    }
  );
}

// ── Storage helpers ───────────────────────────────────────────────────────────

export const STORAGE_BUCKET = "posts";

/**
 * Builds the full public URL for a file stored in the "posts" bucket.
 */
export function getPublicUrl(path: string): string {
  const supabaseUrl = requireEnv("NEXT_PUBLIC_SUPABASE_URL");
  return `${supabaseUrl}/storage/v1/object/public/${STORAGE_BUCKET}/${path}`;
}
