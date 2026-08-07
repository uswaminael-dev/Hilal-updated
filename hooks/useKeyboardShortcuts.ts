"use client";

import { useEffect } from "react";
import { useCalendarStore } from "@/lib/stores/useCalendarStore";
import { useUIStore } from "@/lib/stores/useUIStore";
import { addDays, toDateKey } from "@/lib/calendar/gregorian";

/**
 * Wires up calendar keyboard shortcuts:
 *  - Arrow keys: move selection by a day / week
 *  - PageUp / PageDown: previous / next month
 *  - T: jump to today
 *  - Ctrl/Cmd+K is intentionally NOT handled here — that opens the
 *    command palette (Phase: command palette) and needs to take
 *    priority, so it's registered separately at the app shell level.
 *
 * Ignores keystrokes while the user is typing in an input, textarea,
 * or contenteditable element so it never hijacks form entry.
 */
export function useKeyboardShortcuts() {
  const { selectedDate, viewedMonth, selectDate, goToNextMonth, goToPreviousMonth, goToToday } =
    useCalendarStore();
  const openCreateEventDialog = useUIStore((s) => s.openCreateEventDialog);
  const isDialogOpen = useUIStore((s) => s.eventDialog !== null || s.isCommandPaletteOpen);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);
      if (isTyping || isDialogOpen) return;

      const anchor = selectedDate ?? viewedMonth;

      switch (event.key) {
        case "ArrowLeft":
          event.preventDefault();
          selectDate(addDays(anchor, -1));
          break;
        case "ArrowRight":
          event.preventDefault();
          selectDate(addDays(anchor, 1));
          break;
        case "ArrowUp":
          event.preventDefault();
          selectDate(addDays(anchor, -7));
          break;
        case "ArrowDown":
          event.preventDefault();
          selectDate(addDays(anchor, 7));
          break;
        case "PageUp":
          event.preventDefault();
          goToPreviousMonth();
          break;
        case "PageDown":
          event.preventDefault();
          goToNextMonth();
          break;
        case "t":
        case "T":
          if (!event.metaKey && !event.ctrlKey) {
            event.preventDefault();
            goToToday();
          }
          break;
        case "n":
        case "N":
          if (!event.metaKey && !event.ctrlKey) {
            event.preventDefault();
            openCreateEventDialog(toDateKey(anchor));
          }
          break;
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    selectedDate,
    viewedMonth,
    selectDate,
    goToNextMonth,
    goToPreviousMonth,
    goToToday,
    openCreateEventDialog,
    isDialogOpen,
  ]);
}
