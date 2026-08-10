"use client";

import { useState } from "react";
import { toDateKey } from "@/lib/calendar/gregorian";
import { useDayLogsStore } from "@/lib/stores/useDayLogsStore";

interface ReflectionJournalProps {
  date: Date;
}

/**
 * Rendered with a `key` derived from the date by its parent
 * (DayProductivityPanel) — see GratitudeNotes.tsx for why that
 * replaces a useEffect resync, and why the key is prefixed.
 */
export function ReflectionJournal({ date }: ReflectionJournalProps) {
  const dateKey = toDateKey(date);
  const stored = useDayLogsStore((s) => s.logsByDate[dateKey]?.journalEntry);
  const setJournalEntry = useDayLogsStore((s) => s.setJournalEntry);

  const [draft, setDraft] = useState(stored ?? "");

  return (
    <textarea
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => {
        if (draft !== (stored ?? "")) setJournalEntry(dateKey, draft);
      }}
      rows={3}
      placeholder="How did today go? Anything worth remembering..."
      aria-label="Journal entry for the day"
      className="w-full resize-none rounded-md border border-border bg-surface px-3 py-2 text-sm text-text-primary placeholder:text-text-faint outline-none transition-colors focus:border-accent"
    />
  );
}
