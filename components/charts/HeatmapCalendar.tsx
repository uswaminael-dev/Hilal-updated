"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils/cn";
import { buildHeatmapDays, type HeatmapDay } from "@/lib/productivity/heatmap";
import { useHabitsStore } from "@/lib/stores/useHabitsStore";
import { useDayLogsStore } from "@/lib/stores/useDayLogsStore";

interface HeatmapCalendarProps {
  year: number;
  onSelectDay?: (date: Date) => void;
}

const CELL_SIZE = 11;
const CELL_GAP = 3;
const MONTH_LABELS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function intensityToOpacity(intensity: number, totalCount: number): number {
  if (totalCount === 0) return 0.06; // no habits existed yet — faint placeholder
  if (intensity === 0) return 0.12;
  return 0.25 + intensity * 0.75;
}

export function HeatmapCalendar({ year, onSelectDay }: HeatmapCalendarProps) {
  const habits = useHabitsStore((s) => s.habits);
  const dayLogs = useDayLogsStore((s) => s.logsByDate);
  const [hovered, setHovered] = useState<HeatmapDay | null>(null);

  const days = useMemo(() => {
    const start = new Date(year, 0, 1);
    const end = new Date(year, 11, 31);
    return buildHeatmapDays(start, end, habits, dayLogs);
  }, [year, habits, dayLogs]);

  // Group into week columns, padding the first week so Jan 1 lands
  // in its correct weekday row (Sun-start grid, matching the classic
  // GitHub layout regardless of the user's calendar week-start pref
  // — this view is a yearly overview, not a navigable month grid).
  const weeks = useMemo(() => {
    const firstDay = days[0]?.date;
    if (!firstDay) return [];
    const leadingPad = firstDay.getDay();
    const padded: (HeatmapDay | null)[] = [
      ...Array(leadingPad).fill(null),
      ...days,
    ];
    const result: (HeatmapDay | null)[][] = [];
    for (let i = 0; i < padded.length; i += 7) {
      result.push(padded.slice(i, i + 7));
    }
    return result;
  }, [days]);

  const width = weeks.length * (CELL_SIZE + CELL_GAP);
  const height = 7 * (CELL_SIZE + CELL_GAP);

  // Month labels: find the week index where each month's first day lands.
  const monthLabelPositions = useMemo(() => {
    const positions: { label: string; weekIndex: number }[] = [];
    let lastMonth = -1;
    weeks.forEach((week, weekIndex) => {
      const firstRealDay = week.find((d) => d !== null);
      if (firstRealDay && firstRealDay.date.getMonth() !== lastMonth) {
        lastMonth = firstRealDay.date.getMonth();
        positions.push({ label: MONTH_LABELS[lastMonth], weekIndex });
      }
    });
    return positions;
  }, [weeks]);

  return (
    <div className="w-full overflow-x-auto">
      <div style={{ minWidth: width }}>
        <div className="relative h-4 mb-1" style={{ width }}>
          {monthLabelPositions.map(({ label, weekIndex }) => (
            <span
              key={`${label}-${weekIndex}`}
              className="absolute text-[10px] text-text-faint"
              style={{ left: weekIndex * (CELL_SIZE + CELL_GAP) }}
            >
              {label}
            </span>
          ))}
        </div>

        <svg width={width} height={height} role="img" aria-label={`Habit completion heatmap for ${year}`}>
          {weeks.map((week, weekIndex) =>
            week.map((day, dayIndex) => {
              if (!day) return null;
              const opacity = intensityToOpacity(day.intensity, day.totalCount);
              return (
                <motion.rect
                  key={day.key}
                  x={weekIndex * (CELL_SIZE + CELL_GAP)}
                  y={dayIndex * (CELL_SIZE + CELL_GAP)}
                  width={CELL_SIZE}
                  height={CELL_SIZE}
                  rx={2.5}
                  fill="var(--color-accent)"
                  initial={{ opacity: 0 }}
                  animate={{ opacity }}
                  transition={{ duration: 0.2 }}
                  className="cursor-pointer"
                  onMouseEnter={() => setHovered(day)}
                  onMouseLeave={() => setHovered((h) => (h?.key === day.key ? null : h))}
                  onClick={() => onSelectDay?.(day.date)}
                />
              );
            })
          )}
        </svg>

        <div className={cn("h-5 text-xs text-text-muted mt-1", !hovered && "invisible")}>
          {hovered &&
            `${hovered.date.toLocaleDateString(undefined, { month: "long", day: "numeric" })} — ${
              hovered.totalCount === 0
                ? "no habits tracked yet"
                : `${hovered.completedCount}/${hovered.totalCount} habits completed`
            }`}
        </div>
      </div>
    </div>
  );
}
