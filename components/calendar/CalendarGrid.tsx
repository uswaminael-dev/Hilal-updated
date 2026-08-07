"use client";

import { useEffect, useMemo, useRef } from "react";
import { getMonthGrid, toDateKey } from "@/lib/calendar/gregorian";
import { getCalculatedHijriDate } from "@/lib/calendar/hijri";
import { useCalendarStore } from "@/lib/stores/useCalendarStore";
import { useSettingsStore } from "@/lib/stores/useSettingsStore";
import { useEventsStore } from "@/lib/stores/useEventsStore";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { useHijriMonthData } from "@/hooks/useHijriMonthData";
import { MonthHeader } from "./MonthHeader";
import { WeekdayRow } from "./WeekdayRow";
import { DayCell } from "./DayCell";
import { MonthTransition } from "./MonthTransition";

export function CalendarGrid() {
  const { viewedMonth, direction, selectedDate, selectDate } = useCalendarStore();
  const weekStartsOn = useSettingsStore((s) => s.weekStartsOn);
  const showHijri = useSettingsStore((s) => s.showHijri);
  const hijriAdjustmentDays = useSettingsStore((s) => s.hijriAdjustmentDays);
  const getEventsInRange = useEventsStore((s) => s.getEventsInRange);

  useKeyboardShortcuts();

  const weeks = useMemo(
    () => getMonthGrid(viewedMonth, weekStartsOn),
    [viewedMonth, weekStartsOn]
  );

  const { data: hijriByKey } = useHijriMonthData(
    viewedMonth.getFullYear(),
    viewedMonth.getMonth() + 1
  );

  // The grid always shows 42 cells spanning parts of the prev/next
  // month too, so expand recurrence over the full visible range, not
  // just the current month, otherwise dots would vanish on padding days.
  const eventsByKey = useMemo(() => {
    const firstCell = weeks[0][0].date;
    const lastCell = weeks[weeks.length - 1][6].date;
    return getEventsInRange(firstCell, lastCell);
  }, [weeks, getEventsInRange]);

  // Roving tabindex: exactly one cell is in the Tab sequence at a
  // time — the selected day, or today (if visible in this month), or
  // failing that the 1st of the visible month. This keeps Tab from
  // having to step through all 42 cells to get past the calendar.
  const focusAnchorKey = useMemo(() => {
    if (selectedDate) return toDateKey(selectedDate);
    const todayKey = toDateKey(new Date());
    const isTodayVisible = weeks.some((week) => week.some((d) => d.key === todayKey));
    if (isTodayVisible) return todayKey;
    return weeks.flat().find((d) => d.isCurrentMonth)?.key ?? weeks[0][0].key;
  }, [selectedDate, weeks]);

  // Real DOM focus follows the selection so arrow-key navigation is
  // actually announced by screen readers, not just visually
  // highlighted — arrow keys act as a global calendar shortcut
  // (see useKeyboardShortcuts), so moving focus here is what makes
  // that shortcut perceivable rather than a silent state change.
  const cellRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  useEffect(() => {
    if (!selectedDate) return;
    const el = cellRefs.current.get(toDateKey(selectedDate));
    if (el && document.activeElement !== el) el.focus();
  }, [selectedDate]);

  const transitionKey = `${viewedMonth.getFullYear()}-${viewedMonth.getMonth()}`;

  return (
    <div className="w-full">
      <MonthHeader />
      <WeekdayRow weekStartsOn={weekStartsOn} />

      <MonthTransition transitionKey={transitionKey} direction={direction}>
        <div className="grid grid-cols-7 gap-1" role="grid" aria-label="Calendar">
          {weeks.map((week, weekIndex) => (
            <div key={weekIndex} role="row" className="contents">
              {week.map((day) => {
                // Padding days from the previous/next month are faded
                // decoration — always resolve them with the fast
                // calculated algorithm rather than waiting on (or
                // paying for) an API call for a month we're not
                // even fully viewing.
                const hijri = day.isCurrentMonth
                  ? hijriByKey[day.key]
                  : getCalculatedHijriDate(day.date, hijriAdjustmentDays);

                return (
                  <DayCell
                    key={day.key}
                    ref={(el) => {
                      if (el) cellRefs.current.set(day.key, el);
                      else cellRefs.current.delete(day.key);
                    }}
                    day={day}
                    hijri={hijri}
                    showHijri={showHijri}
                    events={eventsByKey[day.key]}
                    isSelected={!!selectedDate && day.key === toDateKey(selectedDate)}
                    isFocusAnchor={day.key === focusAnchorKey}
                    onSelect={selectDate}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </MonthTransition>
    </div>
  );
}
