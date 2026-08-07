"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { toDateKey } from "@/lib/calendar/gregorian";
import { useDayLogsStore } from "@/lib/stores/useDayLogsStore";
import { PRAYER_LABELS, TRACKED_PRAYERS } from "@/types/prayer";

interface PrayerConsistencyTrackerProps {
  date: Date;
}

export function PrayerConsistencyTracker({ date }: PrayerConsistencyTrackerProps) {
  const dateKey = toDateKey(date);
  const prayers = useDayLogsStore((s) => s.logsByDate[dateKey]?.prayers);
  const togglePrayer = useDayLogsStore((s) => s.togglePrayer);

  return (
    <div className="flex items-center justify-between gap-1.5">
      {TRACKED_PRAYERS.map((name) => {
        const isDone = !!prayers?.[name];
        return (
          <button
            key={name}
            type="button"
            role="checkbox"
            aria-checked={isDone}
            aria-label={PRAYER_LABELS[name]}
            onClick={() => togglePrayer(dateKey, name)}
            className="flex flex-1 flex-col items-center gap-1.5 rounded-md py-2 transition-colors hover:bg-surface-elevated"
          >
            <span
              className={cn(
                "flex h-6 w-6 items-center justify-center rounded-full border transition-colors",
                isDone ? "bg-accent border-transparent" : "border-border-strong"
              )}
            >
              {isDone && <Check size={13} className="text-on-accent" strokeWidth={3} />}
            </span>
            <span className="text-[10px] text-text-muted">{PRAYER_LABELS[name]}</span>
          </button>
        );
      })}
    </div>
  );
}
