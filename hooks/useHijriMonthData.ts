"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import {
  fetchApiHijriMonth,
  getCalculatedHijriDate,
  type HijriDate,
} from "@/lib/calendar/hijri";
import { toDateKey } from "@/lib/calendar/gregorian";
import { useSettingsStore } from "@/lib/stores/useSettingsStore";

interface UseHijriMonthDataResult {
  /** dateKey ("yyyy-MM-dd") -> HijriDate, for every day in the given Gregorian month */
  data: Record<string, HijriDate>;
  /** True while an API fetch is in flight (never true for the calculated source) */
  isLoading: boolean;
  /** True if "api" was requested but the app silently fell back to calculated (e.g. offline) */
  didFallBack: boolean;
}

/**
 * Resolves Hijri dates for every day in a given Gregorian month
 * according to the user's chosen source. The calculated source
 * resolves synchronously (wrapped in a resolved query for a uniform
 * interface); the API source is fetched once per month and cached,
 * and falls back to the calculated algorithm on any failure so the
 * grid never shows blank cells because of a network hiccup.
 */
export function useHijriMonthData(
  gregorianYear: number,
  gregorianMonth: number // 1-12
): UseHijriMonthDataResult {
  const hijriSource = useSettingsStore((s) => s.hijriSource);
  const adjustmentDays = useSettingsStore((s) => s.hijriAdjustmentDays);

  const calculatedFallback = useMemo(() => {
    const result: Record<string, HijriDate> = {};
    const daysInMonth = new Date(gregorianYear, gregorianMonth, 0).getDate();
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(gregorianYear, gregorianMonth - 1, d);
      result[toDateKey(date)] = getCalculatedHijriDate(date, adjustmentDays);
    }
    return result;
  }, [gregorianYear, gregorianMonth, adjustmentDays]);

  const query = useQuery({
    queryKey: ["hijriMonth", gregorianYear, gregorianMonth, hijriSource, adjustmentDays],
    queryFn: () => fetchApiHijriMonth(gregorianYear, gregorianMonth, adjustmentDays),
    enabled: hijriSource === "api",
  });

  if (hijriSource === "calculated") {
    return { data: calculatedFallback, isLoading: false, didFallBack: false };
  }

  if (query.isError || (query.isSuccess && Object.keys(query.data).length === 0)) {
    return { data: calculatedFallback, isLoading: false, didFallBack: true };
  }

  if (query.isSuccess) {
    return { data: query.data, isLoading: false, didFallBack: false };
  }

  // Loading: show the calculated dates immediately so the grid never
  // looks empty, and swap in the API's answer as soon as it lands.
  return { data: calculatedFallback, isLoading: query.isLoading, didFallBack: false };
}
