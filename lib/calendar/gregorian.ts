/**
 * Pure Gregorian date utilities. No Hijri logic here — that lives in
 * hijri.ts (Phase 4) and gets merged in at the component layer so
 * this file stays trivially testable and dependency-free.
 */

export interface CalendarDay {
  date: Date;
  /** ISO "yyyy-MM-dd", used as a stable key for storage lookups */
  key: string;
  isCurrentMonth: boolean;
  isToday: boolean;
  isWeekend: boolean;
}

export type WeekStart = 0 | 1 | 6; // Sunday, Monday, Saturday

/** Format a Date as a stable local ISO date key, independent of timezone. */
export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function addMonths(date: Date, delta: number): Date {
  const next = new Date(date);
  next.setDate(1); // avoid month-length overflow (e.g. Jan 31 + 1mo)
  next.setMonth(next.getMonth() + delta);
  return next;
}

export function addDays(date: Date, delta: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + delta);
  return next;
}

/**
 * Builds a full 6-row x 7-col grid for the month containing `monthDate`,
 * padded with the trailing days of the previous month and the leading
 * days of the next month so every week row is complete.
 */
export function getMonthGrid(
  monthDate: Date,
  weekStartsOn: WeekStart = 1
): CalendarDay[][] {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const today = new Date();

  const firstOfMonth = new Date(year, month, 1);
  const firstWeekday = firstOfMonth.getDay(); // 0=Sun..6=Sat
  const leadingCount = (firstWeekday - weekStartsOn + 7) % 7;

  const gridStart = addDays(firstOfMonth, -leadingCount);

  const totalCells = 42; // 6 weeks, always — keeps grid height stable across months
  const days: CalendarDay[] = [];

  for (let i = 0; i < totalCells; i++) {
    const date = addDays(gridStart, i);
    const dayOfWeek = date.getDay();
    days.push({
      date,
      key: toDateKey(date),
      isCurrentMonth: date.getMonth() === month,
      isToday: isSameDay(date, today),
      isWeekend: dayOfWeek === 0 || dayOfWeek === 6,
    });
  }

  const weeks: CalendarDay[][] = [];
  for (let i = 0; i < totalCells; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }
  return weeks;
}

const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function getWeekdayLabels(weekStartsOn: WeekStart = 1): string[] {
  return Array.from(
    { length: 7 },
    (_, i) => WEEKDAY_LABELS[(weekStartsOn + i) % 7]
  );
}

export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/**
 * Events are always stored as 24-hour "HH:mm" (native <input type="time">
 * value format). This only affects how that value is *displayed*,
 * driven by Settings > Calendar > "24-hour clock".
 */
export function formatTimeLabel(time: string, use24Hour: boolean): string {
  const [hourStr, minuteStr] = time.split(":");
  const hour = Number(hourStr);
  if (use24Hour) return `${hourStr.padStart(2, "0")}:${minuteStr}`;

  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${displayHour}:${minuteStr} ${period}`;
}
