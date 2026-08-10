"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { GlassCard } from "@/components/shared/GlassCard";
import { MoodTracker } from "./MoodTracker";
import { HabitTracker } from "./HabitTracker";
import { PrayerConsistencyTracker } from "@/components/prayer/PrayerConsistencyTracker";
import { GratitudeNotes } from "./GratitudeNotes";
import { ReflectionJournal } from "./ReflectionJournal";
import { QuranMinutesTracker } from "./QuranMinutesTracker";
import { toDateKey } from "@/lib/calendar/gregorian";
import { useDayLogsStore } from "@/lib/stores/useDayLogsStore";
import { cn } from "@/lib/utils/cn";

interface DayProductivityPanelProps {
  selectedDate: Date | null;
}

/**
 * Unlike DayEventsList (which stays hidden until a day is picked),
 * habit/mood tracking is inherently a "today" concept — most people
 * expect to see today's checklist without first clicking a date. So
 * this defaults to today whenever nothing is explicitly selected.
 */
export function DayProductivityPanel({ selectedDate }: DayProductivityPanelProps) {
  const date = selectedDate ?? new Date();
  const dateKey = toDateKey(date);
  const label = selectedDate
    ? selectedDate.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })
    : "Today";

  const hasReflectionContent = useDayLogsStore((s) => {
    const log = s.logsByDate[dateKey];
    return !!(log?.journalEntry || log?.gratitude?.length || log?.quranMinutes);
  });
  const [isReflectionOpen, setIsReflectionOpen] = useState(hasReflectionContent);

  return (
    <GlassCard className="p-5 space-y-4">
      <div>
        <h2 className="text-sm font-medium text-text-primary mb-2">Mood — {label}</h2>
        <MoodTracker date={date} />
      </div>
      <div className="h-px bg-border" />
      <div>
        <h2 className="text-sm font-medium text-text-primary mb-2">Habits</h2>
        <HabitTracker date={date} />
      </div>
      <div className="h-px bg-border" />
      <div>
        <h2 className="text-sm font-medium text-text-primary mb-2">Prayers</h2>
        <PrayerConsistencyTracker date={date} />
      </div>
      <div className="h-px bg-border" />
      <div>
        <button
          type="button"
          onClick={() => setIsReflectionOpen((v) => !v)}
          aria-expanded={isReflectionOpen}
          className="flex w-full items-center justify-between text-sm font-medium text-text-primary"
        >
          Reflection
          <ChevronDown
            size={15}
            className={cn("text-text-faint transition-transform", isReflectionOpen && "rotate-180")}
          />
        </button>

        <AnimatePresence initial={false}>
          {isReflectionOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="overflow-hidden"
            >
              <div className="pt-3 space-y-3">
                <QuranMinutesTracker date={date} />
                <GratitudeNotes key={`gratitude-${dateKey}`} date={date} />
                <ReflectionJournal key={`journal-${dateKey}`} date={date} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </GlassCard>
  );
}
