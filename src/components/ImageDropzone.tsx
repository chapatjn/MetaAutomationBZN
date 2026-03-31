"use client";

/**
 * ImageDropzone
 *
 * Drag-and-drop file upload zone that accepts image files.
 * Falls back to a click-to-browse interaction on touch/non-pointer devices.
 *
 * Uses native HTML5 drag events — no external DnD library required.
 */

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import type { ImageDropzoneProps } from "@/types";

export function ImageDropzone({
  onFileSelected,
  isUploading = false,
  accept = "image/jpeg,image/png,image/webp,image/gif",
  maxSizeMB = 10,
}: ImageDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // ── Validation ──────────────────────────────────────────────────────────────

  const validateAndSelect = useCallback(
    (file: File) => {
      setError(null);

      const allowedTypes = accept.split(",").map((t) => t.trim());
      if (!allowedTypes.includes(file.type)) {
        setError(
          `Unsupported file type: ${file.type}. Please use JPEG, PNG, WebP, or GIF.`
        );
        return;
      }

      const maxBytes = maxSizeMB * 1024 * 1024;
      if (file.size > maxBytes) {
        setError(`File is too large. Maximum size is ${maxSizeMB} MB.`);
        return;
      }

      // Generate an object URL for the preview thumbnail
      const objectUrl = URL.createObjectURL(file);
      setPreview(objectUrl);
      onFileSelected(file);
    },
    [accept, maxSizeMB, onFileSelected]
  );

  // ── Drag events ─────────────────────────────────────────────────────────────

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) validateAndSelect(file);
  };

  // ── Input change ─────────────────────────────────────────────────────────────

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) validateAndSelect(file);
  };

  // ── Click to browse ───────────────────────────────────────────────────────────

  const handleClick = () => {
    if (!isUploading) inputRef.current?.click();
  };

  // ── Render ────────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-3">
      {/* Drop zone */}
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload image — click or drag and drop"
        onClick={handleClick}
        onKeyDown={(e) => e.key === "Enter" && handleClick()}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className={[
          "relative flex flex-col items-center justify-center gap-3",
          "w-full min-h-[200px] rounded-xl border-2 border-dashed",
          "cursor-pointer transition-all duration-200 select-none",
          isDragging
            ? "border-primary bg-primary/5 scale-[1.01]"
            : "border-border/60 hover:border-primary/50 hover:bg-muted/30",
          isUploading ? "opacity-50 cursor-not-allowed" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {/* Hidden file input */}
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleInputChange}
          className="sr-only"
          disabled={isUploading}
          aria-hidden="true"
        />

        {preview ? (
          /* Preview thumbnail */
          <div className="relative w-full h-48 overflow-hidden rounded-lg">
            <Image
              src={preview}
              alt="Selected image preview"
              fill
              className="object-contain"
              unoptimized // local object URL — skip Next.js optimization
            />
            {/* Change overlay */}
            <div className="absolute inset-0 bg-background/60 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
              <span className="text-sm font-medium text-foreground">
                Click to change image
              </span>
            </div>
          </div>
        ) : (
          /* Empty state */
          <>
            <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center text-3xl">
              {isDragging ? "⬇" : "📁"}
            </div>
            <div className="text-center px-4">
              <p className="text-sm font-medium text-foreground/80">
                {isDragging
                  ? "Release to upload"
                  : "Drop your image here, or click to browse"}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                JPEG · PNG · WebP · GIF &nbsp;·&nbsp; max {maxSizeMB} MB
              </p>
            </div>
          </>
        )}

        {/* Uploading spinner overlay */}
        {isUploading && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/70 rounded-xl">
            <div className="flex flex-col items-center gap-2">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              <span className="text-xs text-muted-foreground">Uploading…</span>
            </div>
          </div>
        )}
      </div>

      {/* Error message */}
      {error && (
        <p className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-md border border-destructive/20">
          ⚠ {error}
        </p>
      )}
    </div>
  );
}
