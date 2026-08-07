"use client";

import { create } from "zustand";
import type { CalendarEvent } from "@/types/event";

interface UIState {
  isCommandPaletteOpen: boolean;
  commandPaletteSearch: string;
  openCommandPalette: () => void;
  closeCommandPalette: () => void;
  toggleCommandPalette: () => void;
  setCommandPaletteSearch: (value: string) => void;

  /** null = closed. A CalendarEvent = editing. A date string with no id = creating, prefilled to that date. */
  eventDialog: { mode: "create"; date: string } | { mode: "edit"; event: CalendarEvent } | null;
  openCreateEventDialog: (date: string) => void;
  openEditEventDialog: (event: CalendarEvent) => void;
  closeEventDialog: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  isCommandPaletteOpen: false,
  commandPaletteSearch: "",
  openCommandPalette: () => set({ isCommandPaletteOpen: true, commandPaletteSearch: "" }),
  closeCommandPalette: () => set({ isCommandPaletteOpen: false }),
  toggleCommandPalette: () =>
    set((state) => ({
      isCommandPaletteOpen: !state.isCommandPaletteOpen,
      commandPaletteSearch: state.isCommandPaletteOpen ? state.commandPaletteSearch : "",
    })),
  setCommandPaletteSearch: (value) => set({ commandPaletteSearch: value }),

  eventDialog: null,
  openCreateEventDialog: (date) => set({ eventDialog: { mode: "create", date } }),
  openEditEventDialog: (event) => set({ eventDialog: { mode: "edit", event } }),
  closeEventDialog: () => set({ eventDialog: null }),
}));
