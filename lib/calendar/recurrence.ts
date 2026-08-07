import type { CalendarEvent } from "@/types/event";
import { addDays, addMonths, toDateKey } from "@/lib/calendar/gregorian";

/**
 * Expands a single event's recurrence rule into concrete date keys
 * that fall within [rangeStart, rangeEnd] (inclusive). Non-recurring
 * events just return their own date if it falls in range.
 *
 * Kept intentionally simple (daily/weekly/monthly/yearly, fixed
 * interval) rather than full RFC 5545 RRULE support — that's more
 * complexity than a portfolio calendar needs, and the UI never
 * promises anything beyond these four frequencies.
 */
export function expandRecurrence(
  event: CalendarEvent,
  rangeStart: Date,
  rangeEnd: Date
): string[] {
  const anchor = parseDateKey(event.date);
  const rule = event.recurrence;

  if (!rule || rule.frequency === "none") {
    return anchor >= rangeStart && anchor <= rangeEnd ? [event.date] : [];
  }

  const interval = Math.max(1, rule.interval ?? 1);
  const until = rule.until ? parseDateKey(rule.until) : null;
  const hardStop = until && until < rangeEnd ? until : rangeEnd;

  const occurrences: string[] = [];
  let cursor = anchor;
  let safetyCounter = 0;
  const MAX_OCCURRENCES = 400; // guards against pathological ranges

  while (cursor <= hardStop && safetyCounter < MAX_OCCURRENCES) {
    if (cursor >= rangeStart) {
      occurrences.push(toDateKey(cursor));
    }
    cursor = step(cursor, rule.frequency, interval);
    safetyCounter++;
  }

  return occurrences;
}

function step(date: Date, frequency: string, interval: number): Date {
  switch (frequency) {
    case "daily":
      return addDays(date, interval);
    case "weekly":
      return addDays(date, 7 * interval);
    case "monthly":
      return addMonths(date, interval);
    case "yearly":
      return addMonths(date, 12 * interval);
    default:
      return addDays(date, interval);
  }
}

function parseDateKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}
