"use client";

import { useEffect } from "react";
import { useEventsStore } from "@/lib/stores/useEventsStore";

/**
 * Mounted once near the root of the calendar page. IndexedDB reads
 * are async and unavailable during SSR, so events start as an empty
 * array and get populated client-side on first paint.
 */
export function EventsInitializer() {
  const loadEvents = useEventsStore((s) => s.loadEvents);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  return null;
}
