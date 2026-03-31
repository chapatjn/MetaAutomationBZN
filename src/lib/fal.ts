/**
 * fal.ai image variation helper.
 *
 * Uses the fal.ai `fal-ai/flux/dev/image-to-image` model to generate
 * stylistically varied versions of an input image.
 *
 * The @fal-ai/client package handles authentication via the FAL_KEY
 * environment variable automatically when set.
 *
 * Docs: https://fal.ai/models/fal-ai/flux/dev/image-to-image
 */

import { fal } from "@fal-ai/client";
import type { FalFluxResult } from "@/types";

// ── Model ID ──────────────────────────────────────────────────────────────────

const FLUX_IMAGE_TO_IMAGE_MODEL = "fal-ai/flux/dev/image-to-image";

// ── Default prompt ────────────────────────────────────────────────────────────

const DEFAULT_VARIATION_PROMPT =
  "Enhance the photo with warm golden hour lighting. " +
  "Preserve the subject and composition but add lush tropical greenery, " +
  "vibrant colors, and a lifestyle wellness aesthetic fitting the " +
  "Nicoya Peninsula of Costa Rica.";

// ── Main export ───────────────────────────────────────────────────────────────

/**
 * Generates one or more stylistic variations of an image using fal.ai Flux.
 *
 * @param imageUrl  Publicly accessible URL of the source image.
 * @param prompt    Optional text prompt describing the desired variation.
 *                  Falls back to the Blue Zones Nicoya default prompt.
 * @param numImages Number of variations to generate (default: 2).
 * @returns         Array of public URLs for the generated variation images.
 */
export async function generateImageVariation(
  imageUrl: string,
  prompt?: string,
  numImages: number = 2
): Promise<string[]> {
  const apiKey = process.env.FAL_KEY;
  if (!apiKey) throw new Error("FAL_KEY environment variable is not set.");

  // The fal client reads FAL_KEY from env automatically, but we validate early
  // to give a clear error message.
  fal.config({ credentials: apiKey });

  const result = await fal.subscribe(FLUX_IMAGE_TO_IMAGE_MODEL, {
    input: {
      image_url: imageUrl,
      prompt: prompt?.trim() || DEFAULT_VARIATION_PROMPT,
      num_images: numImages,
      // Strength controls how much the output deviates from the input.
      // 0 = identical, 1 = completely new. 0.65 gives a strong variation
      // while preserving the core composition.
      strength: 0.65,
      num_inference_steps: 28,
      guidance_scale: 3.5,
      enable_safety_checker: true,
    },
    logs: false,
  });

  const output = result.data as FalFluxResult;

  if (!output?.images?.length) {
    throw new Error("fal.ai returned no images. Check your input and prompt.");
  }

  return output.images.map((img) => img.url);
}
