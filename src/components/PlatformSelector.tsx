"use client";

/**
 * PlatformSelector
 *
 * Toggle button group for selecting the target social platform:
 *  - Instagram only
 *  - Facebook only
 *  - Both
 */

import type { Platform, PlatformSelectorProps } from "@/types";

const OPTIONS: Array<{
  value: Platform;
  label: string;
  labelEs: string;
  icon: string;
}> = [
  {
    value: "instagram",
    label: "Instagram",
    labelEs: "Instagram",
    icon: "📸",
  },
  {
    value: "facebook",
    label: "Facebook",
    labelEs: "Facebook",
    icon: "📘",
  },
  {
    value: "both",
    label: "Both",
    labelEs: "Ambas",
    icon: "📱",
  },
];

export function PlatformSelector({ value, onChange }: PlatformSelectorProps) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-foreground/80">
        Platform
        <span className="ml-1.5 text-xs text-muted-foreground italic font-normal">
          Plataforma
        </span>
      </label>

      <div
        role="radiogroup"
        aria-label="Select target platform"
        className="flex gap-2 flex-wrap"
      >
        {OPTIONS.map((opt) => {
          const isSelected = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onChange(opt.value)}
              className={[
                "flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium",
                "border transition-all duration-150 select-none focus:outline-none",
                "focus-visible:ring-2 focus-visible:ring-ring",
                isSelected
                  ? "bg-primary text-primary-foreground border-primary shadow-sm shadow-primary/20"
                  : "bg-background text-muted-foreground border-border hover:border-primary/40 hover:text-foreground hover:bg-muted/30",
              ].join(" ")}
            >
              <span aria-hidden="true">{opt.icon}</span>
              <span>{opt.label}</span>
              {isSelected && (
                <span className="ml-0.5 text-[10px] opacity-80 italic font-normal">
                  {opt.labelEs}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Helper text */}
      <p className="text-xs text-muted-foreground">
        {value === "instagram" &&
          "Will publish to your Instagram Business Account only."}
        {value === "facebook" &&
          "Will publish to your Facebook Page only."}
        {value === "both" &&
          "Will publish to both Instagram and Facebook simultaneously."}
      </p>
    </div>
  );
}
