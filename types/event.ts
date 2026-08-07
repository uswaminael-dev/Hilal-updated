export type EventColor = "gold" | "emerald" | "violet" | "teal" | "rose";

export type EventCategory =
  | "personal"
  | "islamic"
  | "birthday"
  | "task"
  | "study";

export type EventPriority = "low" | "medium" | "high";

export type RecurrenceFrequency = "none" | "daily" | "weekly" | "monthly" | "yearly";

export interface RecurrenceRule {
  frequency: RecurrenceFrequency;
  /** Repeat every N units (e.g. every 2 weeks). Defaults to 1. */
  interval?: number;
  /** ISO date string; recurrence stops on or before this date if set */
  until?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  /** ISO "yyyy-MM-dd" — the anchor date; recurrence expands from here */
  date: string;
  time?: string; // "HH:mm", optional (all-day if omitted)
  color: EventColor;
  category: EventCategory;
  priority: EventPriority;
  recurrence?: RecurrenceRule;
  createdAt: string;
  updatedAt: string;
}

export const EVENT_COLOR_OPTIONS: { value: EventColor; label: string }[] = [
  { value: "gold", label: "Gold" },
  { value: "emerald", label: "Emerald" },
  { value: "violet", label: "Violet" },
  { value: "teal", label: "Teal" },
  { value: "rose", label: "Rose" },
];

export const EVENT_CATEGORY_OPTIONS: { value: EventCategory; label: string }[] = [
  { value: "personal", label: "Personal" },
  { value: "islamic", label: "Islamic" },
  { value: "birthday", label: "Birthday" },
  { value: "task", label: "Task" },
  { value: "study", label: "Study" },
];

export const EVENT_PRIORITY_OPTIONS: { value: EventPriority; label: string }[] = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];
