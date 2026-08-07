"use client";

import { motion } from "framer-motion";
import { Frown, Meh, Smile, Laugh, CloudRain } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { toDateKey } from "@/lib/calendar/gregorian";
import { useDayLogsStore } from "@/lib/stores/useDayLogsStore";
import { MOOD_LABELS, type Mood } from "@/types/productivity";

interface MoodTrackerProps {
  date: Date;
}

const MOOD_ICONS: Record<Mood, typeof Smile> = {
  1: CloudRain,
  2: Frown,
  3: Meh,
  4: Smile,
  5: Laugh,
};

const MOODS: Mood[] = [1, 2, 3, 4, 5];

export function MoodTracker({ date }: MoodTrackerProps) {
  const dateKey = toDateKey(date);
  const log = useDayLogsStore((s) => s.logsByDate[dateKey]);
  const setMood = useDayLogsStore((s) => s.setMood);

  return (
    <div className="flex items-center justify-between gap-1">
      {MOODS.map((mood) => {
        const Icon = MOOD_ICONS[mood];
        const isSelected = log?.mood === mood;
        return (
          <button
            key={mood}
            type="button"
            aria-label={MOOD_LABELS[mood]}
            aria-pressed={isSelected}
            onClick={() => setMood(dateKey, mood)}
            className={cn(
              "relative flex flex-1 flex-col items-center gap-1 rounded-md py-2 transition-colors",
              isSelected ? "text-accent" : "text-text-faint hover:text-text-muted"
            )}
          >
            {isSelected && (
              <motion.div
                layoutId="mood-highlight"
                className="absolute inset-0 rounded-md bg-surface-elevated"
                transition={{ type: "spring", stiffness: 500, damping: 35 }}
              />
            )}
            <Icon size={18} className="relative z-10" />
            <span className="relative z-10 text-[10px]">{MOOD_LABELS[mood]}</span>
          </button>
        );
      })}
    </div>
  );
}
