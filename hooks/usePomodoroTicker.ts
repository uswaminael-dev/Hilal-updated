"use client";

import { useEffect } from "react";
import { usePomodoroStore } from "@/lib/stores/usePomodoroStore";

/**
 * Mounted once (in PomodoroTimer). Ticks the store every second while
 * a segment is running so `tick()` can notice when `endAt` has
 * passed and transition modes — the actual countdown *display* is
 * still derived fresh from `endAt - Date.now()` wherever it's shown,
 * this interval just triggers the re-check.
 */
export function usePomodoroTicker() {
  const isRunning = usePomodoroStore((s) => s.isRunning);
  const tick = usePomodoroStore((s) => s.tick);

  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [isRunning, tick]);
}
