"use client";

import * as RadixDialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import type { ReactNode } from "react";

interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
}

/**
 * Base dialog surface used for event creation/editing and any future
 * modal content. Radix handles focus trapping, Escape-to-close, and
 * aria wiring; this file only supplies the premium glass visual layer.
 */
export function Dialog({ open, onOpenChange, title, description, children }: DialogProps) {
  return (
    <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <RadixDialog.Portal forceMount>
            <RadixDialog.Overlay asChild forceMount>
              <motion.div
                className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
              />
            </RadixDialog.Overlay>

            <RadixDialog.Content asChild forceMount aria-describedby={description ? "dialog-description" : undefined}>
              <motion.div
                className="glass fixed left-1/2 top-1/2 z-50 w-[min(92vw,480px)] -translate-x-1/2 -translate-y-1/2 rounded-lg p-6 shadow-[0_20px_60px_-12px_hsl(var(--shadow-color)/0.5)]"
                initial={{ opacity: 0, scale: 0.95, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 8 }}
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <RadixDialog.Title className="text-lg font-semibold text-text-primary">
                      {title}
                    </RadixDialog.Title>
                    {description && (
                      <RadixDialog.Description
                        id="dialog-description"
                        className="text-sm text-text-muted mt-1"
                      >
                        {description}
                      </RadixDialog.Description>
                    )}
                  </div>
                  <RadixDialog.Close asChild>
                    <button
                      type="button"
                      aria-label="Close dialog"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-text-muted hover:text-text-primary hover:bg-surface-elevated transition-colors"
                    >
                      <X size={16} />
                    </button>
                  </RadixDialog.Close>
                </div>
                {children}
              </motion.div>
            </RadixDialog.Content>
          </RadixDialog.Portal>
        )}
      </AnimatePresence>
    </RadixDialog.Root>
  );
}
