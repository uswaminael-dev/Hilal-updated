"use client";

import { useSettingsStore } from "@/lib/stores/useSettingsStore";
import { cn } from "@/lib/utils/cn";

/**
 * A small segmented control for the Hijri date source. Lives inline
 * on the calendar page for now; the full Settings page (later phase)
 * will surface the same store field alongside the other Hijri
 * preferences (manual adjustment, show/hide) without any change here.
 */
export function HijriSourceToggle() {
  const hijriSource = useSettingsStore((s) => s.hijriSource);
  const setHijriSource = useSettingsStore((s) => s.setHijriSource);

  return (
    <div
      role="radiogroup"
      aria-label="Hijri date source"
      className="flex items-center rounded-full border border-border p-0.5 text-xs"
    >
      {(
        [
          { value: "calculated", label: "Calculated" },
          { value: "api", label: "Live" },
        ] as const
      ).map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={hijriSource === option.value}
          onClick={() => setHijriSource(option.value)}
          className={cn(
            "px-2.5 py-1 rounded-full transition-colors",
            hijriSource === option.value
              ? "bg-accent text-on-accent font-medium"
              : "text-text-muted hover:text-text-primary"
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
