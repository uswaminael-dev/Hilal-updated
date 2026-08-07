"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import { useTheme } from "next-themes";
import {
  CalendarDays,
  Moon,
  Plus,
  Search,
  Settings,
  Sun,
  ToggleLeft,
} from "lucide-react";
import { useUIStore } from "@/lib/stores/useUIStore";
import { useCalendarStore } from "@/lib/stores/useCalendarStore";
import { useSettingsStore } from "@/lib/stores/useSettingsStore";
import { useEventsStore } from "@/lib/stores/useEventsStore";
import { toDateKey } from "@/lib/calendar/gregorian";

const itemClass =
  "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-text-primary cursor-pointer data-[selected=true]:bg-surface-elevated data-[disabled=true]:text-text-faint data-[disabled=true]:cursor-not-allowed";

const groupClass =
  "px-2 pt-2 pb-1 text-xs font-medium text-text-faint [&_[cmdk-group-heading]]:px-1 [&_[cmdk-group-heading]]:pb-1";

/**
 * Global Ctrl/Cmd+K command palette. Registered once at the app
 * shell level. Intentionally separate from useKeyboardShortcuts,
 * which only handles in-grid arrow-key navigation — this listener
 * needs to fire regardless of what's focused, including while a
 * dialog is open.
 *
 * Built on cmdk's `Command.Dialog`, which wraps a Radix Dialog
 * internally — that gives us focus trapping, Escape-to-close, and
 * portal mounting for free without re-implementing them here.
 */
export function CommandPalette() {
  const router = useRouter();
  const isOpen = useUIStore((s) => s.isCommandPaletteOpen);
  const openPalette = useUIStore((s) => s.openCommandPalette);
  const closePalette = useUIStore((s) => s.closeCommandPalette);
  const openCreateEventDialog = useUIStore((s) => s.openCreateEventDialog);
  const openEditEventDialog = useUIStore((s) => s.openEditEventDialog);
  const search = useUIStore((s) => s.commandPaletteSearch);
  const setSearch = useUIStore((s) => s.setCommandPaletteSearch);

  const { goToToday } = useCalendarStore();
  const { setTheme, resolvedTheme } = useTheme();
  const showHijri = useSettingsStore((s) => s.showHijri);
  const setShowHijri = useSettingsStore((s) => s.setShowHijri);
  const events = useEventsStore((s) => s.events);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openPalette();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [openPalette]);

  const matchingEvents = useMemo(() => {
    if (search.trim().length < 2) return [];
    const query = search.toLowerCase();
    return events.filter((e) => e.title.toLowerCase().includes(query)).slice(0, 6);
  }, [search, events]);

  function runAndClose(action: () => void) {
    action();
    closePalette();
  }

  return (
    <Command.Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) closePalette();
      }}
      label="Command palette"
      overlayClassName="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
      contentClassName="glass fixed left-1/2 top-[18vh] z-50 w-[min(92vw,560px)] -translate-x-1/2 overflow-hidden rounded-lg shadow-[0_20px_60px_-12px_hsl(var(--shadow-color)/0.5)]"
      shouldFilter
    >
      <div className="flex items-center gap-2 border-b border-border px-4 py-3">
        <Search size={16} className="text-text-faint shrink-0" />
        <Command.Input
          value={search}
          onValueChange={setSearch}
          placeholder="Search events or type a command..."
          className="w-full bg-transparent text-sm text-text-primary placeholder:text-text-faint outline-none"
        />
      </div>

      <Command.List className="max-h-80 overflow-y-auto p-2">
        <Command.Empty className="py-6 text-center text-sm text-text-muted">
          No results found.
        </Command.Empty>

        {matchingEvents.length > 0 && (
          <Command.Group heading="Events" className={groupClass}>
            {matchingEvents.map((event) => (
              <Command.Item
                key={event.id}
                value={`event-${event.id}-${event.title}`}
                onSelect={() => runAndClose(() => openEditEventDialog(event))}
                className={itemClass}
              >
                <CalendarDays size={14} className="text-text-faint shrink-0" />
                <span className="truncate">{event.title}</span>
                <span className="ml-auto text-xs text-text-faint shrink-0">{event.date}</span>
              </Command.Item>
            ))}
          </Command.Group>
        )}

        <Command.Group heading="Navigate" className={groupClass}>
          <Command.Item value="go-to-today" onSelect={() => runAndClose(goToToday)} className={itemClass}>
            <CalendarDays size={14} className="text-text-faint" />
            Go to today
          </Command.Item>
        </Command.Group>

        <Command.Group heading="Create" className={groupClass}>
          <Command.Item
            value="add-event"
            onSelect={() => runAndClose(() => openCreateEventDialog(toDateKey(new Date())))}
            className={itemClass}
          >
            <Plus size={14} className="text-text-faint" />
            Add event for today
          </Command.Item>
        </Command.Group>

        <Command.Group heading="Preferences" className={groupClass}>
          <Command.Item
            value="toggle-theme"
            onSelect={() => runAndClose(() => setTheme(resolvedTheme === "dark" ? "light" : "dark"))}
            className={itemClass}
          >
            {resolvedTheme === "dark" ? (
              <Sun size={14} className="text-text-faint" />
            ) : (
              <Moon size={14} className="text-text-faint" />
            )}
            Switch to {resolvedTheme === "dark" ? "light" : "dark"} mode
          </Command.Item>
          <Command.Item
            value="toggle-hijri"
            onSelect={() => runAndClose(() => setShowHijri(!showHijri))}
            className={itemClass}
          >
            <ToggleLeft size={14} className="text-text-faint" />
            {showHijri ? "Hide" : "Show"} Hijri dates
          </Command.Item>
          <Command.Item
            value="open-settings"
            onSelect={() => runAndClose(() => router.push("/settings"))}
            className={itemClass}
          >
            <Settings size={14} className="text-text-faint" />
            Open settings
          </Command.Item>
        </Command.Group>
      </Command.List>
    </Command.Dialog>
  );
}
