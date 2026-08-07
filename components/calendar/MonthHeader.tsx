"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { MONTH_NAMES } from "@/lib/calendar/gregorian";
import { getCalculatedHijriDate } from "@/lib/calendar/hijri";
import { useCalendarStore } from "@/lib/stores/useCalendarStore";
import { useSettingsStore } from "@/lib/stores/useSettingsStore";

export function MonthHeader() {
  const { viewedMonth, goToNextMonth, goToPreviousMonth, goToToday } =
    useCalendarStore();
  const showHijri = useSettingsStore((s) => s.showHijri);
  const adjustmentDays = useSettingsStore((s) => s.hijriAdjustmentDays);

  const monthLabel = MONTH_NAMES[viewedMonth.getMonth()];
  const yearLabel = viewedMonth.getFullYear();

  // The Hijri month typically spans across a Gregorian month boundary,
  // so show it as a range: Hijri month of the 1st through the last day.
  const hijriRangeLabel = getHijriRangeLabel(viewedMonth, adjustmentDays);

  return (
    <div className="flex items-center justify-between mb-6">
      <div className="min-w-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${monthLabel}-${yearLabel}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            <h1 className="text-2xl font-semibold tracking-tight text-text-primary">
              {monthLabel} <span className="text-text-muted">{yearLabel}</span>
            </h1>
            {showHijri && (
              <p className="text-xs text-gold mt-0.5">{hijriRangeLabel}</p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={goToToday}
          className="px-3 py-1.5 text-sm rounded-full border border-border text-text-muted hover:text-gold hover:border-border-strong transition-colors mr-1"
        >
          Today
        </button>
        <button
          type="button"
          onClick={goToPreviousMonth}
          aria-label="Previous month"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-text-muted hover:text-accent hover:border-border-strong transition-colors"
        >
          <ChevronLeft size={16} />
        </button>
        <button
          type="button"
          onClick={goToNextMonth}
          aria-label="Next month"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-text-muted hover:text-accent hover:border-border-strong transition-colors"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}

/**
 * Builds a "Muharram–Safar 1448" style label for the viewed Gregorian
 * month, using the calculated algorithm for speed (this is a header
 * label, not a per-day source of truth, so the always-fast path is
 * the right tradeoff here regardless of the API/calculated setting).
 */
function getHijriRangeLabel(viewedMonth: Date, adjustmentDays: number): string {
  const firstDay = new Date(viewedMonth.getFullYear(), viewedMonth.getMonth(), 1);
  const lastDay = new Date(viewedMonth.getFullYear(), viewedMonth.getMonth() + 1, 0);

  const start = getCalculatedHijriDate(firstDay, adjustmentDays);
  const end = getCalculatedHijriDate(lastDay, adjustmentDays);

  if (start.month === end.month && start.year === end.year) {
    return `${start.monthName} ${start.year} AH`;
  }
  if (start.year === end.year) {
    return `${start.monthName} \u2013 ${end.monthName} ${end.year} AH`;
  }
  return `${start.monthName} ${start.year} \u2013 ${end.monthName} ${end.year} AH`;
}
