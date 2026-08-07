"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import type {
  CalendarEvent,
  EventCategory,
  EventColor,
  EventPriority,
  RecurrenceFrequency,
} from "@/types/event";
import {
  EVENT_CATEGORY_OPTIONS,
  EVENT_COLOR_OPTIONS,
  EVENT_PRIORITY_OPTIONS,
} from "@/types/event";
import { FormInput, FormLabel, FormSelect, FormTextarea } from "./FormFields";
import { cn } from "@/lib/utils/cn";

interface EventFormProps {
  /** Prefilled date ("yyyy-MM-dd") for a new event, or the existing event being edited */
  initial: { date: string } | CalendarEvent;
  onSubmit: (values: Omit<CalendarEvent, "id" | "createdAt" | "updatedAt">) => void;
  onDelete?: () => void;
  onCancel: () => void;
}

const COLOR_SWATCH_CLASS: Record<EventColor, string> = {
  gold: "bg-gold",
  emerald: "bg-emerald",
  violet: "bg-violet",
  teal: "bg-teal",
  rose: "bg-rose",
};

function isExistingEvent(initial: EventFormProps["initial"]): initial is CalendarEvent {
  return "id" in initial;
}

export function EventForm({ initial, onSubmit, onDelete, onCancel }: EventFormProps) {
  const existing = isExistingEvent(initial) ? initial : null;

  const [title, setTitle] = useState(existing?.title ?? "");
  const [description, setDescription] = useState(existing?.description ?? "");
  const [date, setDate] = useState(existing?.date ?? initial.date);
  const [time, setTime] = useState(existing?.time ?? "");
  const [color, setColor] = useState<EventColor>(existing?.color ?? "gold");
  const [category, setCategory] = useState<EventCategory>(existing?.category ?? "personal");
  const [priority, setPriority] = useState<EventPriority>(existing?.priority ?? "medium");
  const [frequency, setFrequency] = useState<RecurrenceFrequency>(
    existing?.recurrence?.frequency ?? "none"
  );
  const [titleError, setTitleError] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setTitleError(true);
      return;
    }

    onSubmit({
      title: trimmedTitle,
      description: description.trim() || undefined,
      date,
      time: time || undefined,
      color,
      category,
      priority,
      recurrence: frequency === "none" ? undefined : { frequency },
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <FormLabel htmlFor="event-title">Title</FormLabel>
        <FormInput
          id="event-title"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (titleError) setTitleError(false);
          }}
          placeholder="Morning tafsir session"
          autoFocus
          aria-invalid={titleError}
        />
        {titleError && (
          <p className="text-xs text-rose mt-1">Give the event a title.</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <FormLabel htmlFor="event-date">Date</FormLabel>
          <FormInput
            id="event-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>
        <div>
          <FormLabel htmlFor="event-time">Time (optional)</FormLabel>
          <FormInput
            id="event-time"
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
          />
        </div>
      </div>

      <div>
        <FormLabel htmlFor="event-description">Notes (optional)</FormLabel>
        <FormTextarea
          id="event-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          placeholder="Any details worth remembering"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <FormLabel htmlFor="event-category">Category</FormLabel>
          <FormSelect
            id="event-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as EventCategory)}
          >
            {EVENT_CATEGORY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </FormSelect>
        </div>
        <div>
          <FormLabel htmlFor="event-priority">Priority</FormLabel>
          <FormSelect
            id="event-priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as EventPriority)}
          >
            {EVENT_PRIORITY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </FormSelect>
        </div>
      </div>

      <div>
        <FormLabel htmlFor="event-recurrence">Repeats</FormLabel>
        <FormSelect
          id="event-recurrence"
          value={frequency}
          onChange={(e) => setFrequency(e.target.value as RecurrenceFrequency)}
        >
          <option value="none">Doesn&apos;t repeat</option>
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
          <option value="yearly">Yearly</option>
        </FormSelect>
      </div>

      <div>
        <FormLabel htmlFor="event-color">Color</FormLabel>
        <div id="event-color" className="flex items-center gap-2" role="radiogroup" aria-label="Event color">
          {EVENT_COLOR_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={color === opt.value}
              aria-label={opt.label}
              onClick={() => setColor(opt.value)}
              className={cn(
                "h-7 w-7 rounded-full transition-transform",
                COLOR_SWATCH_CLASS[opt.value],
                color === opt.value
                  ? "ring-2 ring-offset-2 ring-offset-surface ring-text-primary scale-110"
                  : "opacity-60 hover:opacity-100"
              )}
            />
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between pt-2">
        {onDelete ? (
          <button
            type="button"
            onClick={onDelete}
            className="flex items-center gap-1.5 text-sm text-rose hover:opacity-80 transition-opacity"
          >
            <Trash2 size={14} />
            Delete
          </button>
        ) : (
          <span />
        )}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm rounded-full border border-border text-text-muted hover:text-text-primary transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 text-sm rounded-full bg-accent text-on-accent font-medium hover:opacity-90 transition-opacity"
          >
            {existing ? "Save changes" : "Create event"}
          </button>
        </div>
      </div>
    </form>
  );
}
