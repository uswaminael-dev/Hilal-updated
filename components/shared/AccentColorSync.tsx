"use client";

import { useEffect } from "react";
import { useSettingsStore } from "@/lib/stores/useSettingsStore";

/**
 * Applies `data-accent="<color>"` to <html> so the CSS accent system
 * in globals.css (`[data-accent="emerald"] { --accent-active: ... }`)
 * picks up the user's Settings > Appearance choice. Kept as a tiny
 * standalone effect rather than folded into ThemeProvider so accent
 * and light/dark theme stay independently swappable.
 */
export function AccentColorSync() {
  const accentColor = useSettingsStore((s) => s.accentColor);

  useEffect(() => {
    document.documentElement.dataset.accent = accentColor;
  }, [accentColor]);

  return null;
}
