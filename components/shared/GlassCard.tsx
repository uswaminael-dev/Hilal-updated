import { cn } from "@/lib/utils/cn";
import type { HTMLAttributes } from "react";

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  /** Adds extra elevation shadow for cards that float above other glass surfaces */
  elevated?: boolean;
}

/**
 * The base "floating card" surface used across Hilal: event popovers,
 * the command palette, prayer widgets, dialogs. Kept as a single
 * primitive so the glass effect stays consistent everywhere it's used.
 */
export function GlassCard({
  className,
  elevated = false,
  ...props
}: GlassCardProps) {
  return (
    <div
      className={cn(
        "glass rounded-lg",
        elevated
          ? "shadow-[0_8px_40px_-8px_hsl(var(--shadow-color)/0.35)]"
          : "shadow-[0_4px_20px_-6px_hsl(var(--shadow-color)/0.2)]",
        className
      )}
      {...props}
    />
  );
}
