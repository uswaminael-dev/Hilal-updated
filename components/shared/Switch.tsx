"use client";

import * as RadixSwitch from "@radix-ui/react-switch";

interface SwitchProps {
  id?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  "aria-label"?: string;
}

export function Switch({ id, checked, onCheckedChange, ...rest }: SwitchProps) {
  return (
    <RadixSwitch.Root
      id={id}
      checked={checked}
      onCheckedChange={onCheckedChange}
      className="relative h-6 w-11 shrink-0 rounded-full bg-border-strong transition-colors data-[state=checked]:bg-accent outline-none"
      {...rest}
    >
      <RadixSwitch.Thumb className="block h-[18px] w-[18px] translate-x-1 rounded-full bg-surface shadow transition-transform duration-200 will-change-transform data-[state=checked]:translate-x-[22px]" />
    </RadixSwitch.Root>
  );
}
