"use client";

import { cn } from "@/lib/utils/cn";
import { useSettingsStore } from "@/lib/stores/useSettingsStore";
import type { EventColor } from "@/types/event";

const ACCENT_OPTIONS: { value: EventColor; label: string; swatchClass: string }[] = [
  { value: "gold", label: "Gold", swatchClass: "bg-gold" },
  { value: "emerald", label: "Emerald", swatchClass: "bg-emerald" },
  { value: "violet", label: "Violet", swatchClass: "bg-violet" },
  { value: "teal", label: "Teal", swatchClass: "bg-teal" },
  { value: "rose", label: "Rose", swatchClass: "bg-rose" },
];

export function AccentColorPicker() {
  const accentColor = useSettingsStore((s) => s.accentColor);
  const setAccentColor = useSettingsStore((s) => s.setAccentColor);

  return (
    <div role="radiogroup" aria-label="Accent color" className="flex items-center gap-2">
      {ACCENT_OPTIONS.map((opt) => (
        <button
          key={opt.value}
          type="button"
          role="radio"
          aria-checked={accentColor === opt.value}
          aria-label={opt.label}
          onClick={() => setAccentColor(opt.value)}
          className={cn(
            "h-7 w-7 rounded-full transition-transform",
            opt.swatchClass,
            accentColor === opt.value
              ? "ring-2 ring-offset-2 ring-offset-surface ring-text-primary scale-110"
              : "opacity-60 hover:opacity-100"
          )}
        />
      ))}
    </div>
  );
}
