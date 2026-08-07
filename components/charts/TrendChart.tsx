"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import type { TrendPoint } from "@/lib/productivity/analytics";

interface TrendChartProps {
  data: TrendPoint[];
  /** Describes what this specific chart shows, e.g. "Mood over the last 30 days" — read by screen readers along with a computed data summary, since the generic SVG has no other accessible content. */
  label: string;
  type?: "line" | "bar";
  height?: number;
  /** Fixes the y-axis max instead of deriving it from the data (e.g. mood is always 0-5) */
  maxValue?: number;
  valueSuffix?: string;
  emptyLabel?: string;
}

const VIEW_WIDTH = 300;
const PADDING_Y = 6;

export function TrendChart({
  data,
  label,
  type = "line",
  height = 100,
  maxValue,
  valueSuffix = "",
  emptyLabel = "No data yet",
}: TrendChartProps) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const hasData = data.length > 0 && data.some((d) => d.value > 0);

  const max = Math.max(1, maxValue ?? Math.max(...data.map((d) => d.value), 0));
  const stepX = data.length > 1 ? VIEW_WIDTH / (data.length - 1) : VIEW_WIDTH;

  const chartDescription = hasData
    ? (() => {
        const values = data.map((d) => d.value);
        const latest = data[data.length - 1];
        return `${label}. Ranges from ${Math.min(...values)} to ${Math.max(...values)}${valueSuffix}. Most recent: ${latest.label}, ${latest.value}${valueSuffix}.`;
      })()
    : `${label}. ${emptyLabel}.`;

  const points = useMemo(
    () =>
      data.map((d, i) => {
        const x = data.length > 1 ? i * stepX : VIEW_WIDTH / 2;
        const y =
          height - PADDING_Y - (Math.min(d.value, max) / max) * (height - PADDING_Y * 2);
        return { x, y, ...d };
      }),
    [data, stepX, height, max]
  );

  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x} ${height} L ${points[0].x} ${height} Z`
      : "";

  const barWidth = data.length > 0 ? Math.min(18, (VIEW_WIDTH / data.length) * 0.55) : 10;

  return (
    <div>
      <svg
        viewBox={`0 0 ${VIEW_WIDTH} ${height}`}
        className="w-full"
        style={{ height }}
        preserveAspectRatio="none"
        role="img"
        aria-label={chartDescription}
        onMouseLeave={() => setHoverIndex(null)}
      >
        {!hasData ? (
          <line
            x1={0}
            y1={height - PADDING_Y}
            x2={VIEW_WIDTH}
            y2={height - PADDING_Y}
            stroke="var(--color-border)"
            strokeWidth={1.5}
            strokeDasharray="4 4"
          />
        ) : type === "line" ? (
          <>
            <path d={areaPath} fill="var(--color-accent)" opacity={0.1} />
            <motion.path
              d={linePath}
              fill="none"
              stroke="var(--color-accent)"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            />
            {points.map((p, i) => (
              <circle
                key={p.date}
                cx={p.x}
                cy={p.y}
                r={hoverIndex === i ? 3.5 : 0}
                fill="var(--color-accent)"
                className="transition-[r] duration-100"
              />
            ))}
            {points.map((p, i) => (
              <rect
                key={`hit-${p.date}`}
                x={p.x - stepX / 2}
                y={0}
                width={stepX}
                height={height}
                fill="transparent"
                onMouseEnter={() => setHoverIndex(i)}
              />
            ))}
          </>
        ) : (
          points.map((p, i) => (
            <motion.rect
              key={p.date}
              x={p.x - barWidth / 2}
              width={barWidth}
              rx={2}
              fill="var(--color-accent)"
              opacity={hoverIndex === i ? 1 : 0.75}
              initial={{ height: 0, y: height }}
              animate={{ height: height - p.y, y: p.y }}
              transition={{ duration: 0.4, delay: i * 0.015, ease: "easeOut" }}
              onMouseEnter={() => setHoverIndex(i)}
            />
          ))
        )}
      </svg>

      <div className="h-4 text-xs text-text-muted mt-1">
        {hoverIndex !== null && data[hoverIndex]
          ? `${data[hoverIndex].label}: ${data[hoverIndex].value}${valueSuffix}`
          : !hasData
            ? emptyLabel
            : "\u00A0"}
      </div>
    </div>
  );
}
