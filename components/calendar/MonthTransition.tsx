"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { ReactNode } from "react";

interface MonthTransitionProps {
  /** Unique key that changes when the month changes (e.g. "2026-7") */
  transitionKey: string;
  direction: 1 | -1;
  children: ReactNode;
}

const variants = {
  enter: (direction: 1 | -1) => ({
    x: direction * 24,
    opacity: 0,
  }),
  center: { x: 0, opacity: 1 },
  exit: (direction: 1 | -1) => ({
    x: direction * -24,
    opacity: 0,
  }),
};

/**
 * Wraps the calendar grid so switching months slides the new grid in
 * from the direction of travel (forward = from the right, back = from
 * the left) instead of a hard cut.
 */
export function MonthTransition({
  transitionKey,
  direction,
  children,
}: MonthTransitionProps) {
  return (
    <div className="relative overflow-hidden">
      <AnimatePresence mode="wait" custom={direction} initial={false}>
        <motion.div
          key={transitionKey}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ type: "spring", stiffness: 380, damping: 38 }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
