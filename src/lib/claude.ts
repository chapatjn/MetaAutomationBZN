/**
 * Claude caption generation helper.
 *
 * Uses claude-sonnet-4-20250514 with a brand-specific system prompt for
 * Blue Zones Nicoya. Supports English, Spanish, and bilingual captions.
 */

import Anthropic from "@anthropic-ai/sdk";

// ── Client (server-side only — ANTHROPIC_API_KEY is never exposed to browser) ─

let _client: Anthropic | null = null;

function getClient(): Anthropic {
  if (_client) return _client;
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY is not set.");
  _client = new Anthropic({ apiKey });
  return _client;
}

// ── Brand system prompt ───────────────────────────────────────────────────────

const BRAND_SYSTEM_PROMPT = `
You are the social media copywriter for Blue Zones Nicoya (BZN), a wellness and
longevity brand rooted in the Nicoya Peninsula of Costa Rica — one of the world's
five original Blue Zones, where people routinely live active, healthy lives past 100.

BRAND VOICE & VALUES:
• Longevity & wellness — celebrate the lifestyle habits (diet, movement, community,
  purpose) that contribute to a long, healthy life.
• Natural living — emphasize organic, plant-based foods; clean water; time in nature;
  sunrise rituals; farm-to-table eating.
• Community & connection — the Nicoyan "moai" (tight-knit social circles) and the
  "plan de vida" (sense of purpose). Warmth, belonging, togetherness.
• Nicoya Peninsula, Costa Rica — reference the stunning landscapes: the Pacific coast,
  dry tropical forest, volcanic soil, local fruits (cas, nance, jocote, maracuyá),
  traditional foods (gallo pinto, tortillas de maíz, chayote).
• Pura vida philosophy — simple joy, gratitude, resilience, slow living.
• Authenticity — no corporate speak. Speak like a knowledgeable, warm local guide.

CAPTION GUIDELINES:
• Length: 2–4 sentences for the main caption, followed by a blank line, then 5–8
  relevant hashtags.
• Tone: Warm, inspiring, educational. Never salesy or hyperbolic.
• Always end with an open-ended question or gentle call to action to drive engagement.
• Hashtags: mix branded (#BlueZonesNicoya #NicoyaPeninsula #PuraVida #Longevidad)
  with topic-specific tags.
• When generating bilingual content: write the English paragraph first, then a blank
  line, then the Spanish paragraph, then hashtags.

FORMAT (bilingual example):
<english paragraph>

<spanish paragraph>

#BlueZonesNicoya #NicoyaPeninsula #PuraVida ...
`.trim();

// ── Main export ───────────────────────────────────────────────────────────────

/**
 * Generates a social media caption for the given image using Claude.
 *
 * @param imageUrl     Publicly accessible URL of the image to caption.
 * @param brandContext Optional extra context (e.g. campaign name, product name,
 *                     specific theme to emphasize).
 * @param language     "en" | "es" | "bilingual" (default: "bilingual").
 * @returns            The generated caption string.
 */
export async function generateCaption(
  imageUrl: string,
  brandContext?: string,
  language: "en" | "es" | "bilingual" = "bilingual"
): Promise<string> {
  const client = getClient();

  const languageInstruction =
    language === "en"
      ? "Write the caption in English only."
      : language === "es"
      ? "Escribe el pie de foto solo en español."
      : "Write a bilingual caption: English paragraph first, then the Spanish translation, then hashtags.";

  const userPrompt = [
    "Please write a social media caption for the image at the URL below.",
    "",
    `Image URL: ${imageUrl}`,
    "",
    languageInstruction,
    brandContext
      ? `\nAdditional context from the content team: ${brandContext}`
      : "",
    "",
    "Follow the brand guidelines in your system prompt exactly.",
  ]
    .join("\n")
    .trim();

  const message = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 512,
    system: BRAND_SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: userPrompt,
      },
    ],
  });

  // Extract the text content from the first content block
  const block = message.content[0];
  if (block.type !== "text") {
    throw new Error("Unexpected response type from Claude API.");
  }

  return block.text.trim();
}
