"use client";

import { create } from "zustand";
import { addMonths, isSameDay } from "@/lib/calendar/gregorian";

interface CalendarState {
  /** The month currently being viewed (day is irrelevant, always normalized to the 1st) */
  viewedMonth: Date;
  /** The day the user has focused/selected, if any */
  selectedDate: Date | null;
  /** Direction of the most recent month change, used to pick the slide direction for the transition animation */
  direction: 1 | -1;

  goToToday: () => void;
  goToNextMonth: () => void;
  goToPreviousMonth: () => void;
  goToMonth: (date: Date) => void;
  selectDate: (date: Date) => void;
  isSelected: (date: Date) => boolean;
}

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export const useCalendarStore = create<CalendarState>((set, get) => ({
  viewedMonth: startOfMonth(new Date()),
  selectedDate: null,
  direction: 1,

  goToToday: () => {
    const today = new Date();
    set((state) => ({
      viewedMonth: startOfMonth(today),
      selectedDate: today,
      direction: today.getTime() >= state.viewedMonth.getTime() ? 1 : -1,
    }));
  },
  goToNextMonth: () =>
    set((state) => ({ viewedMonth: addMonths(state.viewedMonth, 1), direction: 1 })),
  goToPreviousMonth: () =>
    set((state) => ({ viewedMonth: addMonths(state.viewedMonth, -1), direction: -1 })),
  goToMonth: (date) =>
    set((state) => ({
      viewedMonth: startOfMonth(date),
      direction: date.getTime() >= state.viewedMonth.getTime() ? 1 : -1,
    })),
  selectDate: (date) =>
    set((state) => ({
      selectedDate: date,
      viewedMonth: startOfMonth(date),
      direction: date.getTime() >= state.viewedMonth.getTime() ? 1 : -1,
    })),
  isSelected: (date) => {
    const selected = get().selectedDate;
    return !!selected && isSameDay(selected, date);
  },
}));
