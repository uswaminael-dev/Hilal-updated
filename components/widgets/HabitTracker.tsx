"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Plus, X } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { toDateKey } from "@/lib/calendar/gregorian";
import { useHabitsStore, useActiveHabits } from "@/lib/stores/useHabitsStore";
import { useDayLogsStore } from "@/lib/stores/useDayLogsStore";
import { computeStreak } from "@/lib/productivity/streaks";
import { StreakBadge } from "./StreakBadge";
import { AddHabitForm } from "./AddHabitForm";
import type { EventColor } from "@/types/event";

interface HabitTrackerProps {
  date: Date;
}

const CHECK_BG_CLASS: Record<EventColor, string> = {
  gold: "bg-gold",
  emerald: "bg-emerald",
  violet: "bg-violet",
  teal: "bg-teal",
  rose: "bg-rose",
};

export function HabitTracker({ date }: HabitTrackerProps) {
  const dateKey = toDateKey(date);
  const activeHabits = useActiveHabits();
  const archiveHabit = useHabitsStore((s) => s.archiveHabit);
  const log = useDayLogsStore((s) => s.logsByDate[dateKey]);
  const toggleHabit = useDayLogsStore((s) => s.toggleHabit);
  const dayLogs = useDayLogsStore((s) => s.logsByDate);
  const [isAdding, setIsAdding] = useState(false);

  const allDayLogs = useMemo(() => Object.values(dayLogs), [dayLogs]);

  if (activeHabits.length === 0 && !isAdding) {
    return (
      <div className="text-center py-4">
        <p className="text-sm text-text-faint mb-3">No habits tracked yet.</p>
        <button
          type="button"
          onClick={() => setIsAdding(true)}
          className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs text-text-muted hover:text-accent hover:border-border-strong transition-colors"
        >
          <Plus size={13} />
          Add your first habit
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <AnimatePresence initial={false}>
        {activeHabits.map((habit) => {
          const isDone = !!log?.habits[habit.id];
          const streak = computeStreak(habit.id, allDayLogs);
          return (
            <motion.div
              key={habit.id}
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="group flex items-center gap-3 rounded-md px-2 py-1.5 hover:bg-surface-elevated transition-colors"
            >
              <button
                type="button"
                role="checkbox"
                aria-checked={isDone}
                aria-label={habit.name}
                onClick={() => toggleHabit(dateKey, habit.id)}
                className={cn(
                  "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                  isDone
                    ? cn(CHECK_BG_CLASS[habit.color], "border-transparent")
                    : "border-border-strong"
                )}
              >
                {isDone && <Check size={12} className="text-on-accent" strokeWidth={3} />}
              </button>

              <span
                className={cn(
                  "flex-1 text-sm truncate",
                  isDone ? "text-text-muted line-through decoration-text-faint" : "text-text-primary"
                )}
              >
                {habit.name}
              </span>

              <StreakBadge days={streak.current} />

              <button
                type="button"
                aria-label={`Remove ${habit.name}`}
                onClick={() => archiveHabit(habit.id)}
                className="shrink-0 opacity-0 group-hover:opacity-100 text-text-faint hover:text-rose transition-opacity"
              >
                <X size={13} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>

      {isAdding ? (
        <div className="pt-1">
          <AddHabitForm onDone={() => setIsAdding(false)} />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-1.5 px-2 py-1.5 text-xs text-text-faint hover:text-accent transition-colors"
        >
          <Plus size={13} />
          Add habit
        </button>
      )}
    </div>
  );
}
