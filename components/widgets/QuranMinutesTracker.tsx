"use client";

import { BookOpen, Minus, Plus } from "lucide-react";
import { toDateKey } from "@/lib/calendar/gregorian";
import { useDayLogsStore } from "@/lib/stores/useDayLogsStore";

interface QuranMinutesTrackerProps {
  date: Date;
}

const STEP = 5;

export function QuranMinutesTracker({ date }: QuranMinutesTrackerProps) {
  const dateKey = toDateKey(date);
  const minutes = useDayLogsStore((s) => s.logsByDate[dateKey]?.quranMinutes ?? 0);
  const setQuranMinutes = useDayLogsStore((s) => s.setQuranMinutes);

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 text-sm text-text-primary">
        <BookOpen size={15} className="text-text-faint" />
        Quran reading
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Decrease minutes"
          onClick={() => setQuranMinutes(dateKey, minutes - STEP)}
          disabled={minutes <= 0}
          className="flex h-7 w-7 items-center justify-center rounded-full border border-border text-text-muted hover:text-accent hover:border-border-strong transition-colors disabled:opacity-30 disabled:pointer-events-none"
        >
          <Minus size={13} />
        </button>
        <span className="w-16 text-center text-sm tabular-nums text-text-primary">
          {minutes} min
        </span>
        <button
          type="button"
          aria-label="Increase minutes"
          onClick={() => setQuranMinutes(dateKey, minutes + STEP)}
          className="flex h-7 w-7 items-center justify-center rounded-full border border-border text-text-muted hover:text-accent hover:border-border-strong transition-colors"
        >
          <Plus size={13} />
        </button>
      </div>
    </div>
  );
}
