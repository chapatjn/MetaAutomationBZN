"use client";

/**
 * CaptionEditor
 *
 * Textarea with:
 *  - Live word/character count
 *  - Copy to clipboard button
 *  - Language selector (EN / ES / Bilingual)
 *  - Generate caption button
 */

import { useRef, useState } from "react";
import type { CaptionEditorProps } from "@/types";

const LANGUAGE_OPTIONS = [
  { value: "bilingual" as const, label: "EN + ES", labelFull: "Bilingual" },
  { value: "en" as const, label: "EN", labelFull: "English only" },
  { value: "es" as const, label: "ES", labelFull: "Solo español" },
];

/** Instagram caption limit */
const IG_MAX_CHARS = 2200;

export function CaptionEditor({
  value,
  onChange,
  onGenerate,
  isGenerating = false,
}: CaptionEditorProps) {
  const [language, setLanguage] = useState<"en" | "es" | "bilingual">("bilingual");
  const [copied, setCopied] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const charCount = value.length;
  const wordCount = value.trim() ? value.trim().split(/\s+/).length : 0;
  const isOverLimit = charCount > IG_MAX_CHARS;

  // ── Copy handler ────────────────────────────────────────────────────────────

  const handleCopy = async () => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API not available (e.g. HTTP context)
      textareaRef.current?.select();
    }
  };

  // ── Generate handler ─────────────────────────────────────────────────────────

  const handleGenerate = () => {
    if (!isGenerating && onGenerate) {
      onGenerate(language);
    }
  };

  return (
    <div className="space-y-2">
      {/* Header row */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <label className="text-sm font-medium text-foreground/80">
          Caption
        </label>

        {/* Language selector */}
        <div className="flex items-center gap-1 rounded-lg bg-muted p-0.5">
          {LANGUAGE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              title={opt.labelFull}
              onClick={() => setLanguage(opt.value)}
              className={[
                "px-2.5 py-1 text-xs font-medium rounded-md transition-all",
                language === opt.value
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              ].join(" ")}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Textarea */}
      <div className="relative">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={
            language === "es"
              ? "El pie de foto aparecerá aquí…"
              : language === "bilingual"
              ? "Your bilingual caption will appear here…\nEl pie de foto bilingüe aparecerá aquí…"
              : "Your caption will appear here…"
          }
          rows={6}
          className={[
            "w-full rounded-lg border bg-background px-3 py-2.5 text-sm",
            "resize-y leading-relaxed placeholder:text-muted-foreground",
            "focus:outline-none focus:ring-2 focus:ring-ring transition-colors",
            isOverLimit ? "border-destructive" : "border-input",
          ].join(" ")}
          aria-describedby="caption-count"
        />

        {/* Copy button — shown when there's content */}
        {value && (
          <button
            type="button"
            onClick={handleCopy}
            title="Copy to clipboard"
            className={[
              "absolute top-2 right-2 px-2 py-1 rounded text-xs font-medium transition-all",
              copied
                ? "bg-primary/20 text-primary"
                : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground",
            ].join(" ")}
          >
            {copied ? "✓ Copied" : "Copy"}
          </button>
        )}
      </div>

      {/* Footer row */}
      <div
        id="caption-count"
        className="flex items-center justify-between text-xs text-muted-foreground"
      >
        <div className="flex items-center gap-3">
          <span>{wordCount} words</span>
          <span
            className={isOverLimit ? "text-destructive font-medium" : ""}
          >
            {charCount.toLocaleString()} / {IG_MAX_CHARS.toLocaleString()} chars
          </span>
          {isOverLimit && (
            <span className="text-destructive">
              ⚠ Over Instagram limit
            </span>
          )}
        </div>

        {/* Generate button */}
        {onGenerate && (
          <button
            type="button"
            onClick={handleGenerate}
            disabled={isGenerating}
            className={[
              "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all",
              "border border-primary/40 text-primary hover:bg-primary/10",
              "disabled:opacity-50 disabled:cursor-not-allowed",
            ].join(" ")}
          >
            {isGenerating ? (
              <>
                <span className="w-3 h-3 border border-primary border-t-transparent rounded-full animate-spin" />
                Generating…
              </>
            ) : (
              <>✨ Generate Caption</>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
