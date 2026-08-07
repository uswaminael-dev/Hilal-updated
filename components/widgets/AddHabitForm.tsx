"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { useHabitsStore } from "@/lib/stores/useHabitsStore";
import { EVENT_COLOR_OPTIONS, type EventColor } from "@/types/event";

const SWATCH_CLASS: Record<EventColor, string> = {
  gold: "bg-gold",
  emerald: "bg-emerald",
  violet: "bg-violet",
  teal: "bg-teal",
  rose: "bg-rose",
};

export function AddHabitForm({ onDone }: { onDone: () => void }) {
  const createHabit = useHabitsStore((s) => s.createHabit);
  const [name, setName] = useState("");
  const [color, setColor] = useState<EventColor>("emerald");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    createHabit({ name: trimmed, color, icon: "CheckCircle2" });
    onDone();
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2 rounded-md border border-border bg-surface p-2">
      <input
        autoFocus
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="New habit (e.g. Quran, Gym)"
        aria-label="Habit name"
        className="flex-1 min-w-0 bg-transparent text-sm text-text-primary placeholder:text-text-faint outline-none"
      />
      <div
        className="flex items-center gap-1 shrink-0"
        role="radiogroup"
        aria-label="Habit color"
      >
        {EVENT_COLOR_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-label={opt.label}
            aria-checked={color === opt.value}
            onClick={() => setColor(opt.value)}
            className={cn(
              "h-6 w-6 rounded-full transition-transform",
              SWATCH_CLASS[opt.value],
              color === opt.value ? "ring-2 ring-offset-1 ring-offset-surface ring-text-primary scale-110" : "opacity-50"
            )}
          />
        ))}
      </div>
      <button
        type="submit"
        aria-label="Add habit"
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-on-accent"
      >
        <Plus size={13} />
      </button>
      <button
        type="button"
        aria-label="Cancel"
        onClick={onDone}
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-text-faint hover:text-text-primary"
      >
        <X size={13} />
      </button>
    </form>
  );
}
