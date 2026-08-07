"use client";

import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";
import { toast } from "sonner";
import type { Habit } from "@/types/productivity";
import { getAllHabits, putHabit } from "@/lib/storage/db";

interface HabitsState {
  habits: Habit[];
  isLoaded: boolean;
  loadHabits: () => Promise<void>;
  createHabit: (draft: Omit<Habit, "id" | "createdAt">) => Promise<void>;
  archiveHabit: (id: string) => Promise<void>;
}

function generateId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `habit_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export const useHabitsStore = create<HabitsState>((set, get) => ({
  habits: [],
  isLoaded: false,

  loadHabits: async () => {
    try {
      const habits = await getAllHabits();
      set({ habits, isLoaded: true });
    } catch (err) {
      console.error("Failed to load habits from IndexedDB", err);
      set({ habits: [], isLoaded: true });
    }
  },

  createHabit: async (draft) => {
    const habit: Habit = { ...draft, id: generateId(), createdAt: new Date().toISOString() };
    set((state) => ({ habits: [...state.habits, habit] }));
    try {
      await putHabit(habit);
    } catch (err) {
      console.error("Failed to save habit", err);
      toast.error("Couldn't save the habit. It may not persist after reload.");
    }
  },

  archiveHabit: async (id) => {
    const habit = get().habits.find((h) => h.id === id);
    if (!habit) return;
    const archived = { ...habit, archivedAt: new Date().toISOString() };
    set((state) => ({ habits: state.habits.map((h) => (h.id === id ? archived : h)) }));
    try {
      await putHabit(archived);
    } catch (err) {
      console.error("Failed to archive habit", err);
      toast.error("Couldn't remove the habit from storage.");
    }
  },
}));

/**
 * Active (non-archived) habits, in creation order — what the tracker
 * widget shows day to day.
 *
 * Deliberately NOT a plain `useHabitsStore((s) => s.activeHabits())`
 * selector: calling `.filter()` inside a selector returns a brand-new
 * array reference on every single render, which trips React's
 * "getServerSnapshot should be cached" / infinite-update-depth guard
 * for external stores. `useShallow` caches the result and only
 * returns a new reference when the filtered contents actually change.
 */
export function useActiveHabits(): Habit[] {
  return useHabitsStore(useShallow((s) => s.habits.filter((h) => !h.archivedAt)));
}
