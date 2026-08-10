import { getAllEvents, getAllHabits, getAllDayLogs, putEvent, putHabit, putDayLog } from "./db";
import type { CalendarEvent } from "@/types/event";
import type { Habit, DayLog } from "@/types/productivity";

/** localStorage keys written by the app's persisted Zustand stores. */
const PERSISTED_STORAGE_KEYS = ["hilal-settings", "hilal-location", "hilal-pomodoro"] as const;

const BACKUP_VERSION = 1;

export interface HilalBackup {
  version: number;
  exportedAt: string;
  events: CalendarEvent[];
  habits: Habit[];
  dayLogs: DayLog[];
  /** Raw localStorage values for each persisted store, keyed by storage key */
  localStorage: Record<string, string>;
}

export async function buildBackup(): Promise<HilalBackup> {
  const [events, habits, dayLogs] = await Promise.all([
    getAllEvents(),
    getAllHabits(),
    getAllDayLogs(),
  ]);

  const localStorageSnapshot: Record<string, string> = {};
  for (const key of PERSISTED_STORAGE_KEYS) {
    const value = typeof window !== "undefined" ? window.localStorage.getItem(key) : null;
    if (value !== null) localStorageSnapshot[key] = value;
  }

  return {
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    events,
    habits,
    dayLogs,
    localStorage: localStorageSnapshot,
  };
}

/** Triggers a browser download of the current data as a JSON file. */
export async function downloadBackup(): Promise<void> {
  const backup = await buildBackup();
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const dateStamp = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `hilal-backup-${dateStamp}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export class BackupValidationError extends Error {}

/** Structural validation only — not a full schema check, but enough to catch corrupted or unrelated files before writing anything. */
function assertValidBackup(data: unknown): asserts data is HilalBackup {
  if (typeof data !== "object" || data === null) {
    throw new BackupValidationError("This doesn't look like a Hilal backup file.");
  }
  const obj = data as Record<string, unknown>;
  if (typeof obj.version !== "number") {
    throw new BackupValidationError("Missing or invalid backup version.");
  }
  if (!Array.isArray(obj.events) || !Array.isArray(obj.habits) || !Array.isArray(obj.dayLogs)) {
    throw new BackupValidationError("Backup file is missing expected data.");
  }
  if (typeof obj.localStorage !== "object" || obj.localStorage === null) {
    throw new BackupValidationError("Backup file is missing settings data.");
  }
}

/**
 * Restores a backup: writes every record into IndexedDB, restores the
 * persisted store snapshots into localStorage, then reloads the page
 * so every Zustand store re-hydrates cleanly from the new state
 * rather than trying to reconcile it with whatever's already in
 * memory — much simpler and less error-prone than a live merge.
 */
export async function restoreBackup(file: File): Promise<void> {
  const text = await file.text();
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new BackupValidationError("That file isn't valid JSON.");
  }
  assertValidBackup(data);

  await Promise.all([
    ...data.events.map((event) => putEvent(event)),
    ...data.habits.map((habit) => putHabit(habit)),
    ...data.dayLogs.map((log) => putDayLog(log)),
  ]);

  for (const key of PERSISTED_STORAGE_KEYS) {
    const value = data.localStorage[key];
    if (typeof value === "string") {
      window.localStorage.setItem(key, value);
    }
  }
}
