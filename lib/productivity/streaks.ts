import type { DayLog, StreakInfo } from "@/types/productivity";
import { toDateKey, addDays } from "@/lib/calendar/gregorian";

/**
 * Computes the current streak (consecutive completed days ending
 * today or yesterday — yesterday still counts as "current" so the
 * streak doesn't visually reset the instant midnight passes before
 * the user has had a chance to check today's box) and the best
 * streak ever recorded, for a single habit.
 */
export function computeStreak(habitId: string, dayLogs: DayLog[]): StreakInfo {
  const completedDates = new Set(
    dayLogs.filter((log) => log.habits[habitId]).map((log) => log.date)
  );

  if (completedDates.size === 0) return { current: 0, best: 0 };

  // Best streak: walk all completed dates in sorted order, measuring
  // consecutive runs.
  const sortedDates = Array.from(completedDates).sort();
  let best = 1;
  let run = 1;
  for (let i = 1; i < sortedDates.length; i++) {
    const prev = parseDateKey(sortedDates[i - 1]);
    const curr = parseDateKey(sortedDates[i]);
    const isConsecutive = toDateKey(addDays(prev, 1)) === toDateKey(curr);
    run = isConsecutive ? run + 1 : 1;
    best = Math.max(best, run);
  }

  // Current streak: count backward from today (or yesterday, so a
  // not-yet-checked-off "today" doesn't zero out an ongoing streak).
  const today = new Date();
  let cursor = completedDates.has(toDateKey(today)) ? today : addDays(today, -1);
  let current = 0;
  while (completedDates.has(toDateKey(cursor))) {
    current++;
    cursor = addDays(cursor, -1);
  }

  return { current, best };
}

function parseDateKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}
