"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { toast } from "sonner";
import { toDateKey } from "@/lib/calendar/gregorian";
import { useDayLogsStore } from "@/lib/stores/useDayLogsStore";

export type PomodoroMode = "work" | "break";

interface PomodoroState {
  workMinutes: number;
  breakMinutes: number;
  setWorkMinutes: (minutes: number) => void;
  setBreakMinutes: (minutes: number) => void;

  mode: PomodoroMode;
  isRunning: boolean;
  /** Epoch ms when the current segment ends, while running. Using an
   *  absolute timestamp (rather than decrementing a seconds counter
   *  every tick) keeps the countdown accurate even if the browser
   *  throttles setInterval in a backgrounded tab — remaining time is
   *  always derived from `endAt - Date.now()`, not accumulated drift. */
  endAt: number | null;
  /** Frozen remaining duration while paused, so resuming picks up
   *  exactly where it left off instead of restarting the segment. */
  pausedRemainingMs: number | null;
  sessionsCompletedToday: number;

  start: () => void;
  pause: () => void;
  reset: () => void;
  /** Re-checks whether the running segment has elapsed; called once a second by usePomodoroTicker. */
  tick: () => void;
}

function fullSegmentMs(mode: PomodoroMode, state: PomodoroState): number {
  return (mode === "work" ? state.workMinutes : state.breakMinutes) * 60 * 1000;
}

export const usePomodoroStore = create<PomodoroState>()(
  persist(
    (set, get) => ({
      workMinutes: 25,
      breakMinutes: 5,
      setWorkMinutes: (minutes) => set({ workMinutes: Math.min(90, Math.max(5, minutes)) }),
      setBreakMinutes: (minutes) => set({ breakMinutes: Math.min(30, Math.max(1, minutes)) }),

      mode: "work",
      isRunning: false,
      endAt: null,
      pausedRemainingMs: null,
      sessionsCompletedToday: 0,

      start: () => {
        const state = get();
        if (state.isRunning) return;
        const remaining = state.pausedRemainingMs ?? fullSegmentMs(state.mode, state);
        set({ isRunning: true, endAt: Date.now() + remaining, pausedRemainingMs: null });
      },

      pause: () => {
        const state = get();
        if (!state.isRunning || state.endAt === null) return;
        const remainingMs = Math.max(0, state.endAt - Date.now());
        set({ isRunning: false, endAt: null, pausedRemainingMs: remainingMs });
      },

      reset: () => set({ isRunning: false, endAt: null, pausedRemainingMs: null, mode: "work" }),

      tick: () => {
        const state = get();
        if (!state.isRunning || state.endAt === null) return;
        if (Date.now() < state.endAt) return; // segment still running

        if (state.mode === "work") {
          const todayKey = toDateKey(new Date());
          useDayLogsStore.getState().addStudyMinutes(todayKey, state.workMinutes);
          toast.success("Focus session complete", {
            description: `+${state.workMinutes} min logged. Break time.`,
          });
          set({
            mode: "break",
            sessionsCompletedToday: state.sessionsCompletedToday + 1,
            endAt: Date.now() + state.breakMinutes * 60 * 1000,
            pausedRemainingMs: null,
          });
        } else {
          toast("Break's over", { description: "Ready for another focus session?" });
          // Deliberately pause rather than auto-starting the next work
          // segment — cycling silently forever in a background tab
          // would keep logging study minutes without the user
          // actually being there.
          set({ mode: "work", isRunning: false, endAt: null, pausedRemainingMs: null });
        }
      },
    }),
    {
      name: "hilal-pomodoro",
      // Only durations are worth persisting across reloads — a
      // "running" timer surviving a refresh would be confusing (is it
      // still counting down accurately? did time pass while closed?).
      partialize: (state) => ({ workMinutes: state.workMinutes, breakMinutes: state.breakMinutes }),
    }
  )
);
