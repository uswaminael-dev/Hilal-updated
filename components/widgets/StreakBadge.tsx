import { Flame } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface StreakBadgeProps {
  days: number;
  className?: string;
}

export function StreakBadge({ days, className }: StreakBadgeProps) {
  if (days <= 0) return null;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-surface-elevated px-2 py-0.5 text-[11px] font-medium text-text-muted",
        className
      )}
      title={`${days} day streak`}
      aria-label={`${days} day streak`}
    >
      <Flame size={11} className="text-accent" aria-hidden="true" />
      {days}
    </span>
  );
}
