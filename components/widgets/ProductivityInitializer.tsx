"use client";

import { useEffect } from "react";
import { useHabitsStore } from "@/lib/stores/useHabitsStore";
import { useDayLogsStore } from "@/lib/stores/useDayLogsStore";

export function ProductivityInitializer() {
  const loadHabits = useHabitsStore((s) => s.loadHabits);
  const loadDayLogs = useDayLogsStore((s) => s.loadDayLogs);

  useEffect(() => {
    loadHabits();
    loadDayLogs();
  }, [loadHabits, loadDayLogs]);

  return null;
}
