"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { toDateKey } from "@/lib/calendar/gregorian";
import { useDayLogsStore } from "@/lib/stores/useDayLogsStore";

interface GratitudeNotesProps {
  date: Date;
}

const SLOT_COUNT = 3;

/**
 * Rendered with a `key` derived from the date by its parent
 * (DayProductivityPanel), so switching days remounts this component
 * fresh rather than needing a useEffect to resync local state — the
 * idiomatic React way to reset state when an identity changes, and it
 * sidesteps the cascading-render footgun of setState-in-effect
 * entirely. The key is prefixed (not just the bare date) because
 * ReflectionJournal sits right next to this component with the same
 * date — React requires keys to be unique across *all* siblings, not
 * just within one component type, so two bare `key={dateKey}` props
 * on sibling elements collide even though they're different components.
 */
export function GratitudeNotes({ date }: GratitudeNotesProps) {
  const dateKey = toDateKey(date);
  const stored = useDayLogsStore((s) => s.logsByDate[dateKey]?.gratitude);
  const setGratitude = useDayLogsStore((s) => s.setGratitude);

  const [draft, setDraft] = useState<string[]>(() => toSlots(stored));

  function commit(next: string[]) {
    const trimmed = next.map((s) => s.trim());
    setGratitude(dateKey, trimmed.filter(Boolean).length > 0 ? trimmed : []);
  }

  return (
    <div className="space-y-2" role="group" aria-label="Gratitude notes">
      {draft.map((value, i) => (
        <div key={i} className="flex items-center gap-2">
          <Sparkles size={13} className="text-text-faint shrink-0" aria-hidden="true" />
          <input
            value={value}
            onChange={(e) => {
              const next = [...draft];
              next[i] = e.target.value;
              setDraft(next);
            }}
            onBlur={() => commit(draft)}
            placeholder="Grateful for..."
            aria-label={`Grateful for, item ${i + 1} of ${SLOT_COUNT}`}
            className="w-full bg-transparent text-sm text-text-primary placeholder:text-text-faint outline-none border-b border-transparent focus:border-border pb-1"
          />
        </div>
      ))}
    </div>
  );
}

function toSlots(gratitude: string[] | undefined): string[] {
  const values = gratitude ?? [];
  return Array.from({ length: SLOT_COUNT }, (_, i) => values[i] ?? "");
}
