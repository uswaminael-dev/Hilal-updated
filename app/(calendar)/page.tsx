"use client";

import Link from "next/link";
import { Search, Settings, BarChart3 } from "lucide-react";
import { GlassCard } from "@/components/shared/GlassCard";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { HijriSourceToggle } from "@/components/shared/HijriSourceToggle";
import { MoonPhaseIcon } from "@/components/moon/MoonPhaseIcon";
import { CalendarGrid } from "@/components/calendar/CalendarGrid";
import { DayEventsList } from "@/components/events/DayEventsList";
import { DayProductivityPanel } from "@/components/widgets/DayProductivityPanel";
import { PomodoroTimer } from "@/components/widgets/PomodoroTimer";
import { NextPrayerCard } from "@/components/prayer/NextPrayerCard";
import { QiblaCompass } from "@/components/prayer/QiblaCompass";
import { useCalendarStore } from "@/lib/stores/useCalendarStore";
import { useUIStore } from "@/lib/stores/useUIStore";
import { useLocationStore } from "@/lib/stores/useLocationStore";
import { useMoonPhase } from "@/hooks/useMoonPhase";

export default function CalendarPage() {
  const moon = useMoonPhase();
  const selectedDate = useCalendarStore((s) => s.selectedDate);
  const openCommandPalette = useUIStore((s) => s.openCommandPalette);
  const hasLocation = useLocationStore((s) => s.latitude !== null);

  return (
    <main id="main-content" tabIndex={-1} className="flex min-h-screen flex-col items-center px-6 py-12 outline-none">
      <div className="w-full max-w-2xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="flex items-center gap-3">
            <span lang="ar" dir="rtl" className="font-arabic text-2xl text-gold leading-none">
              هلال
            </span>
            <span className="h-6 w-px bg-border" aria-hidden="true" />
            <span className="text-sm font-normal text-text-muted">Hilal</span>
          </h1>
          <div className="flex items-center gap-2">
            <HijriSourceToggle />
            <div className="flex items-center gap-1.5 px-2 text-xs text-text-muted">
              <MoonPhaseIcon phase={moon} size={18} />
              <span className="hidden sm:inline">{moon?.phaseName ?? "\u00A0"}</span>
            </div>
            <button
              type="button"
              onClick={openCommandPalette}
              className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs text-text-muted hover:text-accent hover:border-border-strong transition-colors"
            >
              <Search size={13} />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden sm:inline text-[10px] text-text-faint ml-0.5">
                &#8984;K
              </kbd>
            </button>
            <Link
              href="/year"
              aria-label="Yearly review"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-text-muted hover:text-accent hover:border-border-strong transition-colors"
            >
              <BarChart3 size={16} />
            </Link>
            <ThemeToggle />
            <Link
              href="/settings"
              aria-label="Settings"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-text-muted hover:text-accent hover:border-border-strong transition-colors"
            >
              <Settings size={16} />
            </Link>
          </div>
        </header>

        <GlassCard elevated className="p-6 sm:p-8">
          <CalendarGrid />
        </GlassCard>

        <GlassCard className="p-5">
          <h2 className="text-sm font-medium text-text-primary mb-4">Prayer times</h2>
          <NextPrayerCard />
          {hasLocation && (
            <>
              <div className="h-px bg-border my-4" />
              <QiblaCompass />
            </>
          )}
        </GlassCard>

        <GlassCard className="p-5">
          <h2 className="text-sm font-medium text-text-primary mb-4 text-center">Focus timer</h2>
          <PomodoroTimer />
        </GlassCard>

        <DayProductivityPanel selectedDate={selectedDate} />

        <DayEventsList selectedDate={selectedDate} />

        <p className="text-center text-xs text-text-faint">
          Arrow keys to move &middot; PgUp/PgDn to change month &middot; T for today &middot; &#8984;K to search
        </p>
      </div>
    </main>
  );
}
