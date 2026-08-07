"use client";

import { forwardRef } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils/cn";
import type { CalendarDay } from "@/lib/calendar/gregorian";
import type { HijriDate } from "@/lib/calendar/hijri";
import { getIslamicEvent, type IslamicEvent } from "@/lib/calendar/islamicEvents";
import type { CalendarEvent, EventColor } from "@/types/event";
import { HijriBadge } from "./HijriBadge";

interface DayCellProps {
  day: CalendarDay;
  isSelected: boolean;
  onSelect: (date: Date) => void;
  hijri?: HijriDate;
  showHijri: boolean;
  events?: CalendarEvent[];
  /** Roving tabindex: only the focus-anchor cell (selected day, or today as fallback) is in the Tab sequence. */
  isFocusAnchor: boolean;
}

const EVENT_DOT_CLASS: Record<IslamicEvent["accent"], string> = {
  gold: "bg-gold",
  emerald: "bg-emerald",
  violet: "bg-violet",
  teal: "bg-teal",
  rose: "bg-rose",
};

const USER_EVENT_DOT_CLASS: Record<EventColor, string> = EVENT_DOT_CLASS;

export const DayCell = forwardRef<HTMLButtonElement, DayCellProps>(function DayCell(
  { day, isSelected, onSelect, hijri, showHijri, events = [], isFocusAnchor },
  ref
) {
  const { date, isCurrentMonth, isToday } = day;
  const islamicEvent = hijri ? getIslamicEvent(hijri.month, hijri.day) : undefined;
  const visibleEvents = events.slice(0, 3);

  const ariaLabel = hijri
    ? `${date.toDateString()}, ${hijri.day} ${hijri.monthName} ${hijri.year} AH${
        islamicEvent ? `, ${islamicEvent.name}` : ""
      }${events.length > 0 ? `, ${events.length} event${events.length > 1 ? "s" : ""}` : ""}`
    : date.toDateString();

  return (
    <button
      ref={ref}
      type="button"
      role="gridcell"
      tabIndex={isFocusAnchor ? 0 : -1}
      onClick={() => onSelect(date)}
      aria-label={ariaLabel}
      aria-selected={isSelected}
      aria-current={isToday ? "date" : undefined}
      title={islamicEvent?.name}
      className={cn(
        "group relative aspect-square w-full rounded-lg flex flex-col items-center justify-center gap-0.5",
        "transition-colors duration-150",
        !isCurrentMonth && "opacity-35",
        "hover:bg-surface-elevated"
      )}
    >      {isSelected && (
        <motion.div
          layoutId="day-selection-highlight"
          className="absolute inset-1 rounded-lg bg-accent"
          transition={{ type: "spring", stiffness: 500, damping: 35 }}
        />
      )}

      {islamicEvent && !isSelected && (
        <span
          className={cn(
            "absolute top-1.5 right-1.5 z-10 h-1.5 w-1.5 rounded-full",
            EVENT_DOT_CLASS[islamicEvent.accent]
          )}
          aria-hidden="true"
        />
      )}

      <span
        className={cn(
          "relative z-10 text-sm font-medium tabular-nums",
          isSelected ? "text-on-accent" : "text-text-primary",
          isToday && !isSelected && "text-accent font-semibold"
        )}
      >
        {date.getDate()}
      </span>

      {showHijri && hijri && (
        <span className="relative z-10">
          <HijriBadge hijri={hijri} muted={isSelected} />
        </span>
      )}

      {isToday && !isSelected && !showHijri && visibleEvents.length === 0 && (
        <span className="relative z-10 mt-1 h-1 w-1 rounded-full bg-accent" />
      )}

      {visibleEvents.length > 0 && (
        <span className="relative z-10 mt-0.5 flex items-center gap-0.5" aria-hidden="true">
          {visibleEvents.map((evt) => (
            <span
              key={evt.id}
              className={cn(
                "h-1 w-1 rounded-full",
                isSelected ? "bg-background/80" : USER_EVENT_DOT_CLASS[evt.color]
              )}
            />
          ))}
        </span>
      )}
    </button>
  );
});
