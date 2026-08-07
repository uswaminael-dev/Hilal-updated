import type { EventColor } from "./event";
import type { PrayerName } from "./prayer";

export interface Habit {
  id: string;
  name: string;
  /** Lucide icon name, e.g. "BookOpen", "Dumbbell" — resolved via a small lookup map in the UI layer */
  icon: string;
  color: EventColor;
  createdAt: string;
  /** Soft-delete so historical DayLog completions still make sense in the heatmap/streak math */
  archivedAt?: string;
}

export type Mood = 1 | 2 | 3 | 4 | 5;

export interface DayLog {
  /** ISO "yyyy-MM-dd", also the IndexedDB key */
  date: string;
  mood?: Mood;
  /** habitId -> completed */
  habits: Record<string, boolean>;
  /** Free-form reflection for the day */
  journalEntry?: string;
  /** Short "grateful for..." notes, 1-3 typical but not enforced */
  gratitude?: string[];
  /** Minutes spent reading Quran that day */
  quranMinutes?: number;
  /** Minutes of focused study/work logged via the Pomodoro timer */
  studyMinutes?: number;
  /** Which of the 5 daily prayers were completed */
  prayers?: Partial<Record<PrayerName, boolean>>;
  updatedAt: string;
}

export interface StreakInfo {
  current: number;
  best: number;
}

export interface AchievementBadge {
  id: string;
  label: string;
  description: string;
  /** Which habit earned it, for display grouping */
  habitId: string;
  habitName: string;
  /** Streak length threshold that unlocked this badge */
  threshold: number;
}

export const MOOD_LABELS: Record<Mood, string> = {
  1: "Rough",
  2: "Low",
  3: "Okay",
  4: "Good",
  5: "Great",
};
