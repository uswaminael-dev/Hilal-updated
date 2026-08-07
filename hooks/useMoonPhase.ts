"use client";

import { useEffect, useState } from "react";
import { getMoonPhase, type MoonPhaseInfo } from "@/lib/calendar/moonPhase";

/**
 * Returns the current moon phase and keeps it fresh. Phase changes
 * slowly (a full cycle is ~29.5 days) so an hourly recompute is
 * more than enough — this just guards against a tab staying open
 * across a day boundary.
 *
 * Deliberately returns `null` until the first effect runs on the
 * client. Moon phase is derived from `new Date()`, which resolves to
 * a slightly different millisecond on the server than at hydration
 * time — enough to shift the computed illumination fraction and
 * therefore the rendered SVG path, which React's hydration check
 * flags as a mismatch. Seeding state with `null` on both the server
 * render and the client's first (pre-effect) render guarantees an
 * identical initial paint; the real value is filled in immediately
 * after via a normal client-side update.
 */
export function useMoonPhase(): MoonPhaseInfo | null {
  const [phase, setPhase] = useState<MoonPhaseInfo | null>(null);

  useEffect(() => {
    // Deliberate client-only computation to avoid the hydration
    // mismatch described above — this is the same mount-detection
    // escape hatch used in ThemeToggle.tsx, not a case the lint rule
    // is meant to catch (there's no way to compute this value safely
    // during the render that must match SSR).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPhase(getMoonPhase());
    const interval = setInterval(() => setPhase(getMoonPhase()), 60 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  return phase;
}
