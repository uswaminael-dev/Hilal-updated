"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Plus, CalendarDays } from "lucide-react";
import { toDateKey } from "@/lib/calendar/gregorian";
import { useEventsStore } from "@/lib/stores/useEventsStore";
import { useUIStore } from "@/lib/stores/useUIStore";
import { EventCard } from "./EventCard";
import { GlassCard } from "@/components/shared/GlassCard";

interface DayEventsListProps {
  selectedDate: Date | null;
}

export function DayEventsList({ selectedDate }: DayEventsListProps) {
  const openCreateEventDialog = useUIStore((s) => s.openCreateEventDialog);
  const openEditEventDialog = useUIStore((s) => s.openEditEventDialog);
  const getEventsInRange = useEventsStore((s) => s.getEventsInRange);

  if (!selectedDate) return null;

  const dateKey = toDateKey(selectedDate);
  const eventsForDay = getEventsInRange(selectedDate, selectedDate)[dateKey] ?? [];
  const dayLabel = selectedDate.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <GlassCard className="p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <CalendarDays size={15} className="text-text-faint shrink-0" />
          <h2 className="text-sm font-medium text-text-primary truncate">{dayLabel}</h2>
        </div>
        <button
          type="button"
          onClick={() => openCreateEventDialog(dateKey)}
          className="flex items-center gap-1 shrink-0 px-2.5 py-1 text-xs rounded-full border border-border text-text-muted hover:text-accent hover:border-border-strong transition-colors"
        >
          <Plus size={13} />
          Add event
        </button>
      </div>

      <AnimatePresence mode="popLayout" initial={false}>
        {eventsForDay.length === 0 ? (
          <motion.p
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-sm text-text-faint py-2"
          >
            Nothing on the calendar for this day yet.
          </motion.p>
        ) : (
          <div className="space-y-2">
            {eventsForDay.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onClick={() => openEditEventDialog(event)}
              />
            ))}
          </div>
        )}
      </AnimatePresence>
    </GlassCard>
  );
}
