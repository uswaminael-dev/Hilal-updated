"use client";

import { useEffect, useState } from "react";
import { Pause, Play, RotateCcw, Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { usePomodoroStore } from "@/lib/stores/usePomodoroStore";
import { usePomodoroTicker } from "@/hooks/usePomodoroTicker";

const RADIUS = 42;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function PomodoroTimer() {
  usePomodoroTicker();

  const {
    mode,
    isRunning,
    endAt,
    pausedRemainingMs,
    workMinutes,
    breakMinutes,
    sessionsCompletedToday,
    setWorkMinutes,
    setBreakMinutes,
    start,
    pause,
    reset,
  } = usePomodoroStore();

  const totalMs = (mode === "work" ? workMinutes : breakMinutes) * 60 * 1000;

  // Reading Date.now() directly during render is impure — the exact
  // millisecond (and therefore the rendered countdown) would differ
  // between the server's render and the client's first paint. Instead,
  // the displayed remaining time starts as `null` (identical on server
  // and first client render, falling back to the full segment length
  // below) and is only ever computed inside an effect, which runs
  // client-side after hydration is already settled.
  const [displayRemainingMs, setDisplayRemainingMs] = useState<number | null>(null);

  useEffect(() => {
    function recompute() {
      setDisplayRemainingMs(
        isRunning && endAt ? Math.max(0, endAt - Date.now()) : (pausedRemainingMs ?? totalMs)
      );
    }
    recompute();
    if (!isRunning) return;
    const interval = setInterval(recompute, 1000);
    return () => clearInterval(interval);
  }, [isRunning, endAt, pausedRemainingMs, totalMs]);

  const remainingMs = displayRemainingMs ?? totalMs;
  const remainingSeconds = Math.ceil(remainingMs / 1000);
  const minutesLabel = String(Math.floor(remainingSeconds / 60)).padStart(2, "0");
  const secondsLabel = String(remainingSeconds % 60).padStart(2, "0");
  const progress = totalMs > 0 ? 1 - remainingMs / totalMs : 0;

  const canAdjustDurations = !isRunning && pausedRemainingMs === null;

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative h-32 w-32">
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
          <circle cx="50" cy="50" r={RADIUS} fill="none" stroke="var(--color-border)" strokeWidth="6" />
          <circle
            cx="50"
            cy="50"
            r={RADIUS}
            fill="none"
            stroke="var(--color-accent)"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
            style={{ transition: "stroke-dashoffset 1s linear" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold tabular-nums text-text-primary">
            {minutesLabel}:{secondsLabel}
          </span>
          <span className="text-[11px] uppercase tracking-wider text-text-faint">
            {mode === "work" ? "Focus" : "Break"}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={reset}
          aria-label="Reset timer"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-text-muted hover:text-accent hover:border-border-strong transition-colors"
        >
          <RotateCcw size={15} />
        </button>
        <button
          type="button"
          onClick={isRunning ? pause : start}
          aria-label={isRunning ? "Pause" : "Start"}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-accent text-on-accent hover:opacity-90 transition-opacity"
        >
          {isRunning ? <Pause size={18} /> : <Play size={18} className="ml-0.5" />}
        </button>
        <span className="w-9 text-center text-xs text-text-faint">
          {sessionsCompletedToday > 0 ? `${sessionsCompletedToday}✓` : ""}
        </span>
      </div>

      {canAdjustDurations && (
        <div className="flex items-center gap-4 text-xs text-text-muted">
          <DurationStepper label="Focus" value={workMinutes} onChange={setWorkMinutes} step={5} />
          <DurationStepper label="Break" value={breakMinutes} onChange={setBreakMinutes} step={1} />
        </div>
      )}
    </div>
  );
}

function DurationStepper({
  label,
  value,
  onChange,
  step,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  step: number;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <span>{label}</span>
      <button
        type="button"
        aria-label={`Decrease ${label.toLowerCase()} duration`}
        onClick={() => onChange(value - step)}
        className={cn(
          "flex h-5 w-5 items-center justify-center rounded-full border border-border hover:text-accent hover:border-border-strong transition-colors"
        )}
      >
        <Minus size={10} />
      </button>
      <span className="w-8 text-center tabular-nums text-text-primary">{value}m</span>
      <button
        type="button"
        aria-label={`Increase ${label.toLowerCase()} duration`}
        onClick={() => onChange(value + step)}
        className="flex h-5 w-5 items-center justify-center rounded-full border border-border hover:text-accent hover:border-border-strong transition-colors"
      >
        <Plus size={10} />
      </button>
    </div>
  );
}
