"use client";

import { MotionConfig } from "framer-motion";
import { useSettingsStore } from "@/lib/stores/useSettingsStore";

/**
 * Maps the Settings > Appearance > "Animation intensity" preference
 * onto Framer Motion's built-in reduced-motion handling:
 *  - "off"     -> "always"  (force reduced motion, ignore OS setting)
 *  - "full"    -> "never"   (user explicitly wants full motion)
 *  - "reduced" -> "user"    (defer to the OS's prefers-reduced-motion)
 *
 * Framer Motion automatically restricts every motion.* component to
 * opacity-only transitions under "always"/"user"-reduced, so this one
 * wrapper is enough to make the setting meaningful app-wide — no
 * per-component changes needed.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  const animationIntensity = useSettingsStore((s) => s.animationIntensity);

  const reducedMotion =
    animationIntensity === "off"
      ? "always"
      : animationIntensity === "full"
        ? "never"
        : "user";

  return <MotionConfig reducedMotion={reducedMotion}>{children}</MotionConfig>;
}
