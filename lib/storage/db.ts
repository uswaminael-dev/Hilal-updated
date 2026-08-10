import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { CalendarEvent } from "@/types/event";
import type { Habit, DayLog } from "@/types/productivity";

interface HilalDB extends DBSchema {
  events: {
    key: string;
    value: CalendarEvent;
    indexes: { "by-date": string };
  };
  habits: {
    key: string;
    value: Habit;
  };
  dayLogs: {
    key: string; // date "yyyy-MM-dd"
    value: DayLog;
  };
}

const DB_NAME = "hilal-db";
const DB_VERSION = 2;

let dbPromise: Promise<IDBPDatabase<HilalDB>> | null = null;

function getDB(): Promise<IDBPDatabase<HilalDB>> {
  // IndexedDB doesn't exist during SSR — callers must only invoke this
  // from client components/effects, but guard anyway for safety.
  if (typeof indexedDB === "undefined") {
    return Promise.reject(new Error("IndexedDB is not available in this environment"));
  }
  if (!dbPromise) {
    dbPromise = openDB<HilalDB>(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion) {
        if (oldVersion < 1) {
          const store = db.createObjectStore("events", { keyPath: "id" });
          store.createIndex("by-date", "date");
        }
        if (oldVersion < 2) {
          db.createObjectStore("habits", { keyPath: "id" });
          db.createObjectStore("dayLogs", { keyPath: "date" });
        }
      },
    });
  }
  return dbPromise;
}

export async function getAllEvents(): Promise<CalendarEvent[]> {
  const db = await getDB();
  return db.getAll("events");
}

export async function putEvent(event: CalendarEvent): Promise<void> {
  const db = await getDB();
  await db.put("events", event);
}

export async function deleteEvent(id: string): Promise<void> {
  const db = await getDB();
  await db.delete("events", id);
}

export async function getEventsByDate(dateKey: string): Promise<CalendarEvent[]> {
  const db = await getDB();
  return db.getAllFromIndex("events", "by-date", dateKey);
}

export async function getAllHabits(): Promise<Habit[]> {
  const db = await getDB();
  return db.getAll("habits");
}

export async function putHabit(habit: Habit): Promise<void> {
  const db = await getDB();
  await db.put("habits", habit);
}

export async function deleteHabit(id: string): Promise<void> {
  const db = await getDB();
  await db.delete("habits", id);
}

export async function getAllDayLogs(): Promise<DayLog[]> {
  const db = await getDB();
  return db.getAll("dayLogs");
}

export async function putDayLog(log: DayLog): Promise<void> {
  const db = await getDB();
  await db.put("dayLogs", log);
}

/** Wipes every IndexedDB record. Used by the "reset all data" settings action — callers are responsible for confirming with the user first. */
export async function clearAllData(): Promise<void> {
  const db = await getDB();
  await Promise.all([
    db.clear("events"),
    db.clear("habits"),
    db.clear("dayLogs"),
  ]);
}
