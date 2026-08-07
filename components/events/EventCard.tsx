"use client";

import { motion } from "framer-motion";
import { Clock, Repeat } from "lucide-react";
import type { CalendarEvent, EventColor } from "@/types/event";
import { cn } from "@/lib/utils/cn";
import { formatTimeLabel } from "@/lib/calendar/gregorian";
import { useSettingsStore } from "@/lib/stores/useSettingsStore";

interface EventCardProps {
  event: CalendarEvent;
  onClick: () => void;
}

const DOT_CLASS: Record<EventColor, string> = {
  gold: "bg-gold",
  emerald: "bg-emerald",
  violet: "bg-violet",
  teal: "bg-teal",
  rose: "bg-rose",
};

export function EventCard({ event, onClick }: EventCardProps) {
  const use24HourClock = useSettingsStore((s) => s.use24HourClock);

  return (
    <motion.button
      type="button"
      onClick={onClick}
      layout
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      whileHover={{ x: 2 }}
      transition={{ type: "spring", stiffness: 500, damping: 35 }}
      className="w-full flex items-center gap-3 rounded-md border border-border bg-surface px-3 py-2.5 text-left hover:border-border-strong hover:bg-surface-elevated transition-colors"
    >
      <span
        className={cn("h-2 w-2 shrink-0 rounded-full", DOT_CLASS[event.color])}
        aria-hidden="true"
      />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-text-primary truncate">{event.title}</p>
        {event.description && (
          <p className="text-xs text-text-muted truncate">{event.description}</p>
        )}
      </div>
      <div className="flex items-center gap-2 shrink-0 text-text-faint">
        {event.recurrence && event.recurrence.frequency !== "none" && (
          <Repeat size={12} aria-label="Recurring event" />
        )}
        {event.time && (
          <span className="flex items-center gap-1 text-xs tabular-nums">
            <Clock size={12} />
            {formatTimeLabel(event.time, use24HourClock)}
          </span>
        )}
      </div>
    </motion.button>
  );
}
