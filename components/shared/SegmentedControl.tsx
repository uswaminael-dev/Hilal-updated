"use client";

import { cn } from "@/lib/utils/cn";

interface SegmentedControlOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: SegmentedControlOption<T>[];
  "aria-label": string;
}

export function SegmentedControl<T extends string>({
  value,
  onChange,
  options,
  ...rest
}: SegmentedControlProps<T>) {
  return (
    <div
      role="radiogroup"
      {...rest}
      className="inline-flex items-center rounded-full border border-border bg-surface p-1"
    >
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          role="radio"
          aria-checked={value === opt.value}
          onClick={() => onChange(opt.value)}
          className={cn(
            "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
            value === opt.value
              ? "bg-accent text-on-accent"
              : "text-text-muted hover:text-text-primary"
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
