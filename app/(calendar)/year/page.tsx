"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { GlassCard } from "@/components/shared/GlassCard";
import { HeatmapCalendar } from "@/components/charts/HeatmapCalendar";
import { TrendChart } from "@/components/charts/TrendChart";
import { StreakBadge } from "@/components/widgets/StreakBadge";
import { AchievementBadges } from "@/components/widgets/AchievementBadges";
import { useActiveHabits } from "@/lib/stores/useHabitsStore";
import { useDayLogsStore } from "@/lib/stores/useDayLogsStore";
import { useEventsStore } from "@/lib/stores/useEventsStore";
import { useCalendarStore } from "@/lib/stores/useCalendarStore";
import { computeStreak } from "@/lib/productivity/streaks";
import { computeAchievements } from "@/lib/productivity/achievements";
import { addDays } from "@/lib/calendar/gregorian";
import { TRACKED_PRAYERS } from "@/types/prayer";
import {
  getMoodTrend,
  getMinutesTrend,
  getHabitCompletionTrend,
  getEventDensityTrend,
} from "@/lib/productivity/analytics";

export default function YearReviewPage() {
  const router = useRouter();
  const [year, setYear] = useState(() => new Date().getFullYear());

  const activeHabits = useActiveHabits();
  const dayLogs = useDayLogsStore((s) => s.logsByDate);
  const allDayLogs = Object.values(dayLogs);
  const selectDate = useCalendarStore((s) => s.selectDate);

  const achievements = computeAchievements(activeHabits, allDayLogs);

  const yearLogs = allDayLogs.filter((log) => log.date.startsWith(String(year)));
  const totalQuranMinutes = yearLogs.reduce((sum, log) => sum + (log.quranMinutes ?? 0), 0);
  const totalStudyMinutes = yearLogs.reduce((sum, log) => sum + (log.studyMinutes ?? 0), 0);
  const journalEntryCount = yearLogs.filter((log) => log.journalEntry?.trim()).length;
  const perfectPrayerDays = yearLogs.filter(
    (log) => TRACKED_PRAYERS.every((p) => log.prayers?.[p]) && log.prayers
  ).length;

  const getEventsInRange = useEventsStore((s) => s.getEventsInRange);
  const eventDensityRange = useMemo(() => {
    const start = addDays(new Date(), -29);
    const end = new Date();
    return getEventsInRange(start, end);
  }, [getEventsInRange]);

  const moodTrend = useMemo(() => getMoodTrend(dayLogs, 30), [dayLogs]);
  const studyTrend = useMemo(() => getMinutesTrend(dayLogs, 14, "studyMinutes"), [dayLogs]);
  const quranTrend = useMemo(() => getMinutesTrend(dayLogs, 14, "quranMinutes"), [dayLogs]);
  const habitTrend = useMemo(
    () => getHabitCompletionTrend(activeHabits, dayLogs, 14),
    [activeHabits, dayLogs]
  );
  const eventTrend = useMemo(
    () => getEventDensityTrend(eventDensityRange, 30),
    [eventDensityRange]
  );

  function handleSelectDay(date: Date) {
    selectDate(date);
    router.push("/");
  }

  return (
    <main id="main-content" tabIndex={-1} className="flex min-h-screen flex-col items-center px-6 py-12 outline-none">
      <div className="w-full max-w-2xl space-y-6">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            aria-label="Back to calendar"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-text-muted hover:text-accent hover:border-border-strong transition-colors"
          >
            <ArrowLeft size={16} />
          </Link>
          <h1 className="text-xl font-semibold text-text-primary">Yearly review</h1>
        </div>

        <GlassCard elevated className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-text-primary">Habit consistency</h2>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Previous year"
                onClick={() => setYear((y) => y - 1)}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-border text-text-muted hover:text-accent hover:border-border-strong transition-colors"
              >
                <ChevronLeft size={14} />
              </button>
              <span className="w-12 text-center text-sm tabular-nums text-text-primary">{year}</span>
              <button
                type="button"
                aria-label="Next year"
                onClick={() => setYear((y) => y + 1)}
                disabled={year >= new Date().getFullYear()}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-border text-text-muted hover:text-accent hover:border-border-strong transition-colors disabled:opacity-30 disabled:pointer-events-none"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>

          <HeatmapCalendar year={year} onSelectDay={handleSelectDay} />

          <p className="text-xs text-text-faint">
            Each cell is a day; brightness reflects how many of that day&apos;s habits were
            completed. Click a day to jump to it on the calendar.
          </p>
        </GlassCard>

        {activeHabits.length > 0 && (
          <GlassCard className="p-6">
            <h2 className="text-sm font-medium text-text-primary mb-3">Current streaks</h2>
            <div className="space-y-2">
              {activeHabits.map((habit) => {
                const streak = computeStreak(habit.id, allDayLogs);
                return (
                  <div key={habit.id} className="flex items-center justify-between">
                    <span className="text-sm text-text-primary">{habit.name}</span>
                    <div className="flex items-center gap-2">
                      <StreakBadge days={streak.current} />
                      <span className="text-xs text-text-faint">best {streak.best}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </GlassCard>
        )}

        <GlassCard className="p-6">
          <h2 className="text-sm font-medium text-text-primary mb-3">{year} at a glance</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <p className="text-2xl font-semibold text-text-primary tabular-nums">
                {Math.round(totalQuranMinutes / 60)}h
              </p>
              <p className="text-xs text-text-muted">Quran ({totalQuranMinutes} min)</p>
            </div>
            <div>
              <p className="text-2xl font-semibold text-text-primary tabular-nums">
                {Math.round(totalStudyMinutes / 60)}h
              </p>
              <p className="text-xs text-text-muted">Focus time ({totalStudyMinutes} min)</p>
            </div>
            <div>
              <p className="text-2xl font-semibold text-text-primary tabular-nums">
                {perfectPrayerDays}
              </p>
              <p className="text-xs text-text-muted">Perfect prayer days</p>
            </div>
            <div>
              <p className="text-2xl font-semibold text-text-primary tabular-nums">
                {journalEntryCount}
              </p>
              <p className="text-xs text-text-muted">Journal entries</p>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <h2 className="text-sm font-medium text-text-primary mb-3">Achievements</h2>
          <AchievementBadges badges={achievements} />
        </GlassCard>

        <GlassCard className="p-6 space-y-5">
          <h2 className="text-sm font-medium text-text-primary">Trends</h2>

          <div>
            <p className="text-xs text-text-muted mb-1">Mood — last 30 days</p>
            <TrendChart data={moodTrend} label="Mood over the last 30 days" type="line" maxValue={5} emptyLabel="Log a mood to see your trend" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <p className="text-xs text-text-muted mb-1">Focus minutes — last 14 days</p>
              <TrendChart data={studyTrend} label="Focus minutes over the last 14 days" type="bar" valueSuffix=" min" emptyLabel="No focus sessions logged yet" />
            </div>
            <div>
              <p className="text-xs text-text-muted mb-1">Quran minutes — last 14 days</p>
              <TrendChart data={quranTrend} label="Quran reading minutes over the last 14 days" type="bar" valueSuffix=" min" emptyLabel="No reading time logged yet" />
            </div>
          </div>

          <div>
            <p className="text-xs text-text-muted mb-1">Habit completion — last 14 days</p>
            <TrendChart
              data={habitTrend}
              label="Habit completion rate over the last 14 days"
              type="bar"
              maxValue={100}
              valueSuffix="%"
              emptyLabel="Add a habit to see completion trends"
            />
          </div>

          <div>
            <p className="text-xs text-text-muted mb-1">Event density — last 30 days</p>
            <TrendChart data={eventTrend} label="Event count over the last 30 days" type="bar" valueSuffix=" events" emptyLabel="No events in this range" />
          </div>
        </GlassCard>
      </div>
    </main>
  );
}
