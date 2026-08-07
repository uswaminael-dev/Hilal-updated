import type { CalendarEvent } from "@/types/event";
import type { DayLog, Habit } from "@/types/productivity";
import { addDays, toDateKey } from "@/lib/calendar/gregorian";
import { buildHeatmapDays } from "./heatmap";

export interface TrendPoint {
  date: string;
  label: string;
  value: number;
}

function lastNDays(days: number): Date[] {
  const today = new Date();
  return Array.from({ length: days }, (_, i) => addDays(today, -(days - 1 - i)));
}

function shortLabel(date: Date): string {
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function getMoodTrend(dayLogs: Record<string, DayLog>, days: number): TrendPoint[] {
  return lastNDays(days).map((date) => {
    const key = toDateKey(date);
    return { date: key, label: shortLabel(date), value: dayLogs[key]?.mood ?? 0 };
  });
}

export function getMinutesTrend(
  dayLogs: Record<string, DayLog>,
  days: number,
  field: "studyMinutes" | "quranMinutes"
): TrendPoint[] {
  return lastNDays(days).map((date) => {
    const key = toDateKey(date);
    return { date: key, label: shortLabel(date), value: dayLogs[key]?.[field] ?? 0 };
  });
}

export function getHabitCompletionTrend(
  habits: Habit[],
  dayLogs: Record<string, DayLog>,
  days: number
): TrendPoint[] {
  const range = lastNDays(days);
  const start = range[0];
  const end = range[range.length - 1];
  return buildHeatmapDays(start, end, habits, dayLogs).map((day) => ({
    date: day.key,
    label: shortLabel(day.date),
    value: Math.round(day.intensity * 100),
  }));
}

export function getEventDensityTrend(
  eventsByDate: Record<string, CalendarEvent[]>,
  days: number
): TrendPoint[] {
  return lastNDays(days).map((date) => {
    const key = toDateKey(date);
    return { date: key, label: shortLabel(date), value: eventsByDate[key]?.length ?? 0 };
  });
}
