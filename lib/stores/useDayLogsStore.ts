"use client";

import { create } from "zustand";
import { toast } from "sonner";
import type { DayLog, Mood } from "@/types/productivity";
import type { PrayerName } from "@/types/prayer";
import { getAllDayLogs, putDayLog } from "@/lib/storage/db";

interface DayLogsState {
  /** date key -> log */
  logsByDate: Record<string, DayLog>;
  isLoaded: boolean;
  loadDayLogs: () => Promise<void>;
  setMood: (dateKey: string, mood: Mood) => Promise<void>;
  toggleHabit: (dateKey: string, habitId: string) => Promise<void>;
  togglePrayer: (dateKey: string, prayer: PrayerName) => Promise<void>;
  setJournalEntry: (dateKey: string, entry: string) => Promise<void>;
  setGratitude: (dateKey: string, gratitude: string[]) => Promise<void>;
  setQuranMinutes: (dateKey: string, minutes: number) => Promise<void>;
  addStudyMinutes: (dateKey: string, minutes: number) => Promise<void>;
  getLog: (dateKey: string) => DayLog | undefined;
}

function emptyLog(dateKey: string): DayLog {
  return { date: dateKey, habits: {}, updatedAt: new Date().toISOString() };
}

export const useDayLogsStore = create<DayLogsState>((set, get) => ({
  logsByDate: {},
  isLoaded: false,

  loadDayLogs: async () => {
    try {
      const logs = await getAllDayLogs();
      const logsByDate = Object.fromEntries(logs.map((log) => [log.date, log]));
      set({ logsByDate, isLoaded: true });
    } catch (err) {
      console.error("Failed to load day logs from IndexedDB", err);
      set({ logsByDate: {}, isLoaded: true });
    }
  },

  setMood: async (dateKey, mood) => {
    const existing = get().logsByDate[dateKey] ?? emptyLog(dateKey);
    const updated: DayLog = { ...existing, mood, updatedAt: new Date().toISOString() };
    set((state) => ({ logsByDate: { ...state.logsByDate, [dateKey]: updated } }));
    try {
      await putDayLog(updated);
    } catch (err) {
      console.error("Failed to save mood", err);
      toast.error("Couldn't save your mood entry.");
    }
  },

  toggleHabit: async (dateKey, habitId) => {
    const existing = get().logsByDate[dateKey] ?? emptyLog(dateKey);
    const updated: DayLog = {
      ...existing,
      habits: { ...existing.habits, [habitId]: !existing.habits[habitId] },
      updatedAt: new Date().toISOString(),
    };
    set((state) => ({ logsByDate: { ...state.logsByDate, [dateKey]: updated } }));
    try {
      await putDayLog(updated);
    } catch (err) {
      console.error("Failed to save habit completion", err);
      toast.error("Couldn't save that habit check-in.");
    }
  },

  togglePrayer: async (dateKey, prayer) => {
    const existing = get().logsByDate[dateKey] ?? emptyLog(dateKey);
    const updated: DayLog = {
      ...existing,
      prayers: { ...existing.prayers, [prayer]: !existing.prayers?.[prayer] },
      updatedAt: new Date().toISOString(),
    };
    set((state) => ({ logsByDate: { ...state.logsByDate, [dateKey]: updated } }));
    try {
      await putDayLog(updated);
    } catch (err) {
      console.error("Failed to save prayer check-in", err);
      toast.error("Couldn't save that prayer check-in.");
    }
  },

  setJournalEntry: async (dateKey, entry) => {
    const existing = get().logsByDate[dateKey] ?? emptyLog(dateKey);
    const updated: DayLog = { ...existing, journalEntry: entry, updatedAt: new Date().toISOString() };
    set((state) => ({ logsByDate: { ...state.logsByDate, [dateKey]: updated } }));
    try {
      await putDayLog(updated);
    } catch (err) {
      console.error("Failed to save journal entry", err);
      toast.error("Couldn't save your journal entry.");
    }
  },

  setGratitude: async (dateKey, gratitude) => {
    const existing = get().logsByDate[dateKey] ?? emptyLog(dateKey);
    const updated: DayLog = { ...existing, gratitude, updatedAt: new Date().toISOString() };
    set((state) => ({ logsByDate: { ...state.logsByDate, [dateKey]: updated } }));
    try {
      await putDayLog(updated);
    } catch (err) {
      console.error("Failed to save gratitude notes", err);
      toast.error("Couldn't save your gratitude notes.");
    }
  },

  setQuranMinutes: async (dateKey, minutes) => {
    const existing = get().logsByDate[dateKey] ?? emptyLog(dateKey);
    const updated: DayLog = {
      ...existing,
      quranMinutes: Math.max(0, minutes),
      updatedAt: new Date().toISOString(),
    };
    set((state) => ({ logsByDate: { ...state.logsByDate, [dateKey]: updated } }));
    try {
      await putDayLog(updated);
    } catch (err) {
      console.error("Failed to save Quran minutes", err);
      toast.error("Couldn't save your reading time.");
    }
  },

  addStudyMinutes: async (dateKey, minutes) => {
    const existing = get().logsByDate[dateKey] ?? emptyLog(dateKey);
    const updated: DayLog = {
      ...existing,
      studyMinutes: Math.max(0, (existing.studyMinutes ?? 0) + minutes),
      updatedAt: new Date().toISOString(),
    };
    set((state) => ({ logsByDate: { ...state.logsByDate, [dateKey]: updated } }));
    try {
      await putDayLog(updated);
    } catch (err) {
      console.error("Failed to save study minutes", err);
      toast.error("Couldn't save your focus session.");
    }
  },

  getLog: (dateKey) => get().logsByDate[dateKey],
}));
