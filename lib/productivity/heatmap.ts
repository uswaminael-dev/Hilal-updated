import type { DayLog, Habit } from "@/types/productivity";
import { toDateKey, addDays } from "@/lib/calendar/gregorian";

export interface HeatmapDay {
  date: Date;
  key: string;
  /** 0 (nothing done) .. 1 (every active habit done) */
  intensity: number;
  completedCount: number;
  totalCount: number;
}

/**
 * Builds one entry per day in [start, end] (inclusive), each carrying
 * how much of that day's habit checklist was completed. Habits that
 * didn't exist yet on a given day are excluded from that day's total
 * so the ratio isn't unfairly diluted by habits added later.
 */
export function buildHeatmapDays(
  start: Date,
  end: Date,
  habits: Habit[],
  dayLogs: Record<string, DayLog>
): HeatmapDay[] {
  const days: HeatmapDay[] = [];
  let cursor = new Date(start);

  while (cursor <= end) {
    const key = toDateKey(cursor);
    const habitsExistingByThen = habits.filter(
      (h) => new Date(h.createdAt) <= cursor && (!h.archivedAt || new Date(h.archivedAt) > cursor)
    );
    const log = dayLogs[key];
    const completedCount = habitsExistingByThen.filter((h) => log?.habits[h.id]).length;
    const totalCount = habitsExistingByThen.length;

    days.push({
      date: new Date(cursor),
      key,
      intensity: totalCount === 0 ? 0 : completedCount / totalCount,
      completedCount,
      totalCount,
    });

    cursor = addDays(cursor, 1);
  }

  return days;
}
