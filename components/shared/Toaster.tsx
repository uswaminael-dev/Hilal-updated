"use client";

import { Toaster as Sonner } from "sonner";
import { useTheme } from "next-themes";

export function Toaster() {
  const { resolvedTheme } = useTheme();

  return (
    <Sonner
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      position="bottom-right"
      toastOptions={{
        classNames: {
          toast: "glass !rounded-lg !shadow-[0_8px_30px_-8px_hsl(var(--shadow-color)/0.4)]",
          title: "!text-text-primary !text-sm",
          description: "!text-text-muted !text-xs",
        },
      }}
    />
  );
}
