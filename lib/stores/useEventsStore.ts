"use client";

import { create } from "zustand";
import { toast } from "sonner";
import type { CalendarEvent } from "@/types/event";
import { getAllEvents, putEvent, deleteEvent as deleteEventFromDB } from "@/lib/storage/db";
import { expandRecurrence } from "@/lib/calendar/recurrence";

interface EventsState {
  events: CalendarEvent[];
  isLoaded: boolean;
  loadEvents: () => Promise<void>;
  createEvent: (event: Omit<CalendarEvent, "id" | "createdAt" | "updatedAt">) => Promise<void>;
  updateEvent: (event: CalendarEvent) => Promise<void>;
  removeEvent: (id: string) => Promise<void>;
  /** date key ("yyyy-MM-dd") -> events landing on that day, including expanded recurrences, within [rangeStart, rangeEnd] */
  getEventsInRange: (rangeStart: Date, rangeEnd: Date) => Record<string, CalendarEvent[]>;
}

function generateId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `evt_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export const useEventsStore = create<EventsState>((set, get) => ({
  events: [],
  isLoaded: false,

  loadEvents: async () => {
    try {
      const events = await getAllEvents();
      set({ events, isLoaded: true });
    } catch (err) {
      console.error("Failed to load events from IndexedDB", err);
      set({ events: [], isLoaded: true });
    }
  },

  createEvent: async (draft) => {
    const now = new Date().toISOString();
    const event: CalendarEvent = {
      ...draft,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    };
    set((state) => ({ events: [...state.events, event] }));
    try {
      await putEvent(event);
      toast.success("Event created", { description: event.title });
    } catch (err) {
      console.error("Failed to save event", err);
      toast.error("Couldn't save the event. It may not persist after reload.");
    }
  },

  updateEvent: async (event) => {
    const updated = { ...event, updatedAt: new Date().toISOString() };
    set((state) => ({
      events: state.events.map((e) => (e.id === updated.id ? updated : e)),
    }));
    try {
      await putEvent(updated);
      toast.success("Event updated", { description: updated.title });
    } catch (err) {
      console.error("Failed to update event", err);
      toast.error("Couldn't save your changes. They may not persist after reload.");
    }
  },

  removeEvent: async (id) => {
    const removed = get().events.find((e) => e.id === id);
    set((state) => ({ events: state.events.filter((e) => e.id !== id) }));
    try {
      await deleteEventFromDB(id);
      if (removed) toast.success("Event deleted", { description: removed.title });
    } catch (err) {
      console.error("Failed to delete event", err);
      toast.error("Couldn't delete the event from storage.");
    }
  },

  getEventsInRange: (rangeStart, rangeEnd) => {
    const byDate: Record<string, CalendarEvent[]> = {};
    for (const event of get().events) {
      const occurrences = expandRecurrence(event, rangeStart, rangeEnd);
      for (const dateKey of occurrences) {
        (byDate[dateKey] ??= []).push(event);
      }
    }
    return byDate;
  },
}));
