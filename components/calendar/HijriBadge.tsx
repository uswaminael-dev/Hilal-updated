import { cn } from "@/lib/utils/cn";
import type { HijriDate } from "@/lib/calendar/hijri";

interface HijriBadgeProps {
  hijri: HijriDate;
  muted?: boolean;
  className?: string;
}

/** Compact "day monthAbbrev" label, e.g. "4 Muh" — sits beneath the Gregorian day number. */
export function HijriBadge({ hijri, muted, className }: HijriBadgeProps) {
  const abbrev = hijri.monthName.slice(0, 3);
  return (
    <span
      className={cn(
        "text-[10px] leading-none tabular-nums",
        muted ? "text-on-accent/70" : "text-text-faint",
        className
      )}
    >
      {hijri.day} {abbrev}
    </span>
  );
}
