"use client";

/**
 * /upload
 *
 * Full upload & scheduling workflow:
 *  1. Drop/select an image
 *  2. Image is uploaded to Supabase → public URL returned
 *  3. Optionally generate AI image variations (fal.ai)
 *  4. Generate caption with Claude (bilingual / EN / ES)
 *  5. Select platform + optional schedule time
 *  6. Preview, then publish or schedule via Meta Graph API
 */

import { useState, useCallback } from "react";
import Image from "next/image";
import { ImageDropzone } from "@/components/ImageDropzone";
import { CaptionEditor } from "@/components/CaptionEditor";
import { PlatformSelector } from "@/components/PlatformSelector";
import type { Platform } from "@/types";

// ── Types ─────────────────────────────────────────────────────────────────────

type Step = "upload" | "edit" | "preview" | "done";

interface ScheduleState {
  useSchedule: boolean;
  datetime: string; // ISO-8601 string from datetime-local input
}

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Returns a datetime string rounded up to the next half hour, then + 15 min */
function defaultScheduleTime(): string {
  const d = new Date();
  d.setMinutes(d.getMinutes() + 15);
  d.setSeconds(0, 0);
  // Round to nearest 15 min
  const mins = Math.ceil(d.getMinutes() / 15) * 15;
  d.setMinutes(mins);
  // Format as `YYYY-MM-DDTHH:mm` for <input type="datetime-local">
  return d.toISOString().slice(0, 16);
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function UploadPage() {
  // ── State ───────────────────────────────────────────────────────────────────

  const [step, setStep] = useState<Step>("upload");

  // File / image
  const [file, setFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string>("");
  const [isUploading, setIsUploading] = useState(false);

  // Variations
  const [variations, setVariations] = useState<string[]>([]);
  const [selectedImageUrl, setSelectedImageUrl] = useState<string>("");
  const [variationPrompt, setVariationPrompt] = useState<string>("");
  const [isGeneratingVariations, setIsGeneratingVariations] = useState(false);

  // Caption
  const [caption, setCaption] = useState<string>("");
  const [brandContext, setBrandContext] = useState<string>("");
  const [isGeneratingCaption, setIsGeneratingCaption] = useState(false);

  // Platform & schedule
  const [platform, setPlatform] = useState<Platform>("both");
  const [schedule, setSchedule] = useState<ScheduleState>({
    useSchedule: false,
    datetime: defaultScheduleTime(),
  });

  // Submission
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  // Errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  // ── Handlers ────────────────────────────────────────────────────────────────

  /** Step 1: file selected in dropzone → upload to Supabase */
  const handleFileSelected = useCallback(async (selectedFile: File) => {
    setFile(selectedFile);
    setErrors({});
    setIsUploading(true);

    try {
      const form = new FormData();
      form.append("file", selectedFile);

      const res = await fetch("/api/upload", { method: "POST", body: form });
      const data = await res.json();

      if (!res.ok || data.error) {
        setErrors({ upload: data.error ?? "Upload failed." });
        return;
      }

      setImageUrl(data.publicUrl);
      setSelectedImageUrl(data.publicUrl);
      setStep("edit");
    } catch (err) {
      setErrors({
        upload: err instanceof Error ? err.message : "Upload failed.",
      });
    } finally {
      setIsUploading(false);
    }
  }, []);

  /** Generate image variations via fal.ai */
  const handleGenerateVariations = async () => {
    if (!imageUrl) return;
    setIsGeneratingVariations(true);
    setErrors((e) => ({ ...e, variations: "" }));

    try {
      const res = await fetch("/api/variations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageUrl,
          prompt: variationPrompt || undefined,
          numImages: 2,
        }),
      });
      const data = await res.json();

      if (!res.ok || data.error) {
        setErrors((e) => ({
          ...e,
          variations: data.error ?? "Variation generation failed.",
        }));
        return;
      }

      setVariations(data.variationUrls as string[]);
    } catch (err) {
      setErrors((e) => ({
        ...e,
        variations: err instanceof Error ? err.message : "Unknown error.",
      }));
    } finally {
      setIsGeneratingVariations(false);
    }
  };

  /** Generate caption via Claude */
  const handleGenerateCaption = async (
    lang: "en" | "es" | "bilingual"
  ) => {
    if (!selectedImageUrl) return;
    setIsGeneratingCaption(true);
    setErrors((e) => ({ ...e, caption: "" }));

    try {
      const res = await fetch("/api/caption", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageUrl: selectedImageUrl,
          brandContext: brandContext || undefined,
          language: lang,
        }),
      });
      const data = await res.json();

      if (!res.ok || data.error) {
        setErrors((e) => ({
          ...e,
          caption: data.error ?? "Caption generation failed.",
        }));
        return;
      }

      setCaption(data.caption as string);
    } catch (err) {
      setErrors((e) => ({
        ...e,
        caption: err instanceof Error ? err.message : "Unknown error.",
      }));
    } finally {
      setIsGeneratingCaption(false);
    }
  };

  /** Final submission — publish or schedule */
  const handleSubmit = async () => {
    if (!selectedImageUrl || !caption) {
      setErrors((e) => ({
        ...e,
        submit: "Please select an image and write a caption.",
      }));
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    try {
      const body = {
        imageUrl: selectedImageUrl,
        caption,
        platform,
        scheduledTime: schedule.useSchedule ? schedule.datetime : undefined,
      };

      const res = await fetch("/api/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrors({ submit: data.error ?? "Scheduling failed." });
        setIsSubmitting(false);
        return;
      }

      setSubmitResult({
        success: true,
        message: schedule.useSchedule
          ? `Post scheduled for ${new Date(schedule.datetime).toLocaleString()}!`
          : "Post published successfully!",
      });
      setStep("done");
    } catch (err) {
      setErrors({
        submit: err instanceof Error ? err.message : "Unknown error.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  /** Reset to start a new post */
  const handleReset = () => {
    setStep("upload");
    setFile(null);
    setImageUrl("");
    setSelectedImageUrl("");
    setVariations([]);
    setCaption("");
    setBrandContext("");
    setVariationPrompt("");
    setSubmitResult(null);
    setErrors({});
    setPlatform("both");
    setSchedule({ useSchedule: false, datetime: defaultScheduleTime() });
  };

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Upload &amp; Schedule
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Upload an image, generate AI captions and variations, then publish to
          Instagram and Facebook.
        </p>
      </div>

      {/* Step indicator */}
      <StepIndicator step={step} />

      {/* ── Step: Upload ──────────────────────────────────────────────────── */}
      {step === "upload" && (
        <section className="glass-card p-6 space-y-4">
          <h2 className="font-semibold text-foreground/80">
            1. Select Image
          </h2>
          <ImageDropzone
            onFileSelected={handleFileSelected}
            isUploading={isUploading}
          />
          {errors.upload && (
            <ErrorAlert message={errors.upload} />
          )}
        </section>
      )}

      {/* ── Step: Edit ────────────────────────────────────────────────────── */}
      {(step === "edit" || step === "preview") && (
        <div className="space-y-6">
          {/* Image section */}
          <section className="glass-card p-6 space-y-4">
            <h2 className="font-semibold text-foreground/80">
              2. Image &amp; Variations
            </h2>

            {/* Original + variations row */}
            <div className="grid grid-cols-3 gap-3">
              {/* Original */}
              <button
                type="button"
                onClick={() => setSelectedImageUrl(imageUrl)}
                className={[
                  "relative aspect-square rounded-lg overflow-hidden border-2 transition-all",
                  selectedImageUrl === imageUrl
                    ? "border-primary shadow-sm shadow-primary/20"
                    : "border-transparent hover:border-primary/40",
                ].join(" ")}
              >
                <Image
                  src={imageUrl}
                  alt="Original uploaded image"
                  fill
                  className="object-cover"
                  unoptimized
                />
                <span className="absolute bottom-1 left-1/2 -translate-x-1/2 text-[10px] bg-background/80 px-1.5 py-0.5 rounded text-foreground/70">
                  Original
                </span>
              </button>

              {/* Variations */}
              {variations.map((url, i) => (
                <button
                  key={url}
                  type="button"
                  onClick={() => setSelectedImageUrl(url)}
                  className={[
                    "relative aspect-square rounded-lg overflow-hidden border-2 transition-all",
                    selectedImageUrl === url
                      ? "border-primary shadow-sm shadow-primary/20"
                      : "border-transparent hover:border-primary/40",
                  ].join(" ")}
                >
                  <Image
                    src={url}
                    alt={`Variation ${i + 1}`}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                  <span className="absolute bottom-1 left-1/2 -translate-x-1/2 text-[10px] bg-background/80 px-1.5 py-0.5 rounded text-foreground/70">
                    Variation {i + 1}
                  </span>
                </button>
              ))}

              {/* Placeholder slots */}
              {variations.length < 2 &&
                Array.from({ length: 2 - variations.length }).map((_, i) => (
                  <div
                    key={`placeholder-${i}`}
                    className="aspect-square rounded-lg border border-dashed border-border/40 bg-muted/20 flex items-center justify-center"
                  >
                    <span className="text-2xl opacity-30">✨</span>
                  </div>
                ))}
            </div>

            {/* Variation prompt */}
            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">
                Variation prompt (optional) — describe the style you want
              </label>
              <input
                type="text"
                value={variationPrompt}
                onChange={(e) => setVariationPrompt(e.target.value)}
                placeholder="e.g. warm golden hour, lush jungle, vibrant tropical colors"
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <button
              type="button"
              onClick={handleGenerateVariations}
              disabled={isGeneratingVariations}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-accent-foreground text-sm font-medium hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isGeneratingVariations ? (
                <>
                  <span className="w-4 h-4 border-2 border-accent-foreground border-t-transparent rounded-full animate-spin" />
                  Generating variations…
                </>
              ) : (
                <>✨ Generate Variations</>
              )}
            </button>

            {errors.variations && <ErrorAlert message={errors.variations} />}
          </section>

          {/* Caption section */}
          <section className="glass-card p-6 space-y-4">
            <h2 className="font-semibold text-foreground/80">
              3. Caption
            </h2>

            {/* Brand context */}
            <div className="space-y-1.5">
              <label className="text-xs text-muted-foreground">
                Campaign context (optional) — guides Claude's caption
              </label>
              <input
                type="text"
                value={brandContext}
                onChange={(e) => setBrandContext(e.target.value)}
                placeholder="e.g. Celebrating our seasonal harvest, promoting the longevity retreat…"
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <CaptionEditor
              value={caption}
              onChange={setCaption}
              onGenerate={handleGenerateCaption}
              isGenerating={isGeneratingCaption}
            />

            {errors.caption && <ErrorAlert message={errors.caption} />}
          </section>

          {/* Platform + Schedule section */}
          <section className="glass-card p-6 space-y-6">
            <h2 className="font-semibold text-foreground/80">
              4. Platform &amp; Schedule
            </h2>

            <PlatformSelector value={platform} onChange={setPlatform} />

            {/* Schedule toggle */}
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  role="switch"
                  aria-checked={schedule.useSchedule}
                  onClick={() =>
                    setSchedule((s) => ({ ...s, useSchedule: !s.useSchedule }))
                  }
                  className={[
                    "relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    schedule.useSchedule ? "bg-primary" : "bg-muted",
                  ].join(" ")}
                >
                  <span
                    className={[
                      "inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-sm transition-transform",
                      schedule.useSchedule ? "translate-x-4" : "translate-x-1",
                    ].join(" ")}
                  />
                </button>
                <label className="text-sm text-foreground/80 cursor-pointer select-none">
                  Schedule for later
                  <span className="ml-1.5 text-muted-foreground italic font-normal text-xs">
                    Programar para después
                  </span>
                </label>
              </div>

              {schedule.useSchedule && (
                <div className="space-y-1.5">
                  <label className="text-xs text-muted-foreground">
                    Schedule date &amp; time (must be at least 10 minutes from now)
                  </label>
                  <input
                    type="datetime-local"
                    value={schedule.datetime}
                    onChange={(e) =>
                      setSchedule((s) => ({ ...s, datetime: e.target.value }))
                    }
                    min={defaultScheduleTime()}
                    className="rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring text-foreground"
                  />
                </div>
              )}
            </div>
          </section>

          {/* Action buttons */}
          <section className="flex gap-3 flex-wrap">
            <button
              type="button"
              onClick={() => setStep(step === "preview" ? "edit" : "preview")}
              disabled={!caption}
              className="flex-1 px-4 py-2.5 rounded-lg border border-border text-sm font-medium text-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {step === "preview" ? "← Back to Edit" : "Preview Post →"}
            </button>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting || !caption || !selectedImageUrl}
              className="flex-1 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                  {schedule.useSchedule ? "Scheduling…" : "Publishing…"}
                </>
              ) : schedule.useSchedule ? (
                "📅 Schedule Post"
              ) : (
                "🚀 Publish Now"
              )}
            </button>
          </section>

          {/* Preview modal-like section */}
          {step === "preview" && (
            <section className="glass-card p-6 space-y-4 border-primary/30">
              <h2 className="font-semibold text-foreground/80">Post Preview</h2>
              <div className="flex gap-4 flex-wrap md:flex-nowrap">
                <div className="relative w-full md:w-48 h-48 flex-shrink-0 rounded-lg overflow-hidden">
                  <Image
                    src={selectedImageUrl}
                    alt="Post preview"
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2 flex-wrap text-xs text-muted-foreground">
                    <span className="bg-muted px-2 py-0.5 rounded capitalize">
                      {platform}
                    </span>
                    {schedule.useSchedule && schedule.datetime && (
                      <span className="bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded">
                        📅{" "}
                        {new Date(schedule.datetime).toLocaleString(undefined, {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </span>
                    )}
                    {!schedule.useSchedule && (
                      <span className="bg-primary/10 text-primary px-2 py-0.5 rounded">
                        Publish immediately
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-wrap">
                    {caption}
                  </p>
                </div>
              </div>
            </section>
          )}

          {errors.submit && <ErrorAlert message={errors.submit} />}
        </div>
      )}

      {/* ── Step: Done ────────────────────────────────────────────────────── */}
      {step === "done" && submitResult && (
        <section className="glass-card p-8 text-center space-y-4">
          <div className="text-5xl">{submitResult.success ? "🌿" : "⚠"}</div>
          <h2 className="text-xl font-semibold text-foreground">
            {submitResult.success ? "Success!" : "Something went wrong"}
          </h2>
          <p className="text-muted-foreground">{submitResult.message}</p>
          <div className="flex gap-3 justify-center mt-4">
            <a
              href="/posts"
              className="px-4 py-2 rounded-lg bg-muted text-foreground text-sm font-medium hover:bg-muted/70 transition-colors"
            >
              View Posts
            </a>
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
            >
              Upload Another
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

// ── Sub-components ─────────────────────────────────────────────────────────────

function StepIndicator({ step }: { step: Step }) {
  const steps: Array<{ id: Step; label: string }> = [
    { id: "upload", label: "Upload" },
    { id: "edit", label: "Edit" },
    { id: "preview", label: "Preview" },
    { id: "done", label: "Done" },
  ];

  const currentIndex = steps.findIndex((s) => s.id === step);

  return (
    <div className="flex items-center gap-2" role="progressbar" aria-valuenow={currentIndex + 1} aria-valuemax={steps.length}>
      {steps.map((s, i) => (
        <div key={s.id} className="flex items-center gap-2">
          <div
            className={[
              "flex items-center gap-1.5 text-xs font-medium transition-colors",
              i <= currentIndex ? "text-primary" : "text-muted-foreground",
            ].join(" ")}
          >
            <span
              className={[
                "w-5 h-5 rounded-full flex items-center justify-center text-[11px] border transition-colors",
                i < currentIndex
                  ? "bg-primary border-primary text-primary-foreground"
                  : i === currentIndex
                  ? "border-primary text-primary"
                  : "border-border text-muted-foreground",
              ].join(" ")}
            >
              {i < currentIndex ? "✓" : i + 1}
            </span>
            <span className="hidden sm:inline">{s.label}</span>
          </div>
          {i < steps.length - 1 && (
            <div
              className={[
                "flex-1 h-px w-8 transition-colors",
                i < currentIndex ? "bg-primary" : "bg-border",
              ].join(" ")}
            />
          )}
        </div>
      ))}
    </div>
  );
}

function ErrorAlert({ message }: { message: string }) {
  return (
    <div className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-md border border-destructive/20">
      ⚠ {message}
    </div>
  );
}
