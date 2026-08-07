/**
 * Moon phase math shared across the app: the ambient backdrop,
 * the moon-phase icon widget, and (later) the lunar cycle timeline.
 *
 * Uses a known reference new moon and the mean synodic month length.
 * This is intentionally the same "calculated" family of astronomy
 * used for the Hijri fallback in lib/calendar/hijri.ts, so the
 * ambient backdrop and the calendar's date-keeping always agree.
 */

const SYNODIC_MONTH_DAYS = 29.530588861;
// A known new moon: 2000-01-06 18:14 UTC
const REFERENCE_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14, 0);

export interface MoonPhaseInfo {
  /** 0 = new moon, 0.5 = full moon, approaching 1 = back to new moon */
  age: number;
  /** 0 (new) -> 1 (full) -> 0 (new), illuminated fraction of the disk */
  illumination: number;
  /** Day index within the current synodic month, 1-based */
  dayInCycle: number;
  /** Human label for the current phase */
  phaseName: MoonPhaseName;
  /** Waxing (growing toward full) vs waning (shrinking toward new) */
  isWaxing: boolean;
}

export type MoonPhaseName =
  | "New Moon"
  | "Waxing Crescent"
  | "First Quarter"
  | "Waxing Gibbous"
  | "Full Moon"
  | "Waning Gibbous"
  | "Last Quarter"
  | "Waning Crescent";

export function getMoonPhase(date: Date = new Date()): MoonPhaseInfo {
  const daysSinceReference = (date.getTime() - REFERENCE_NEW_MOON) / 86_400_000;
  const cyclePosition =
    ((daysSinceReference % SYNODIC_MONTH_DAYS) + SYNODIC_MONTH_DAYS) %
    SYNODIC_MONTH_DAYS;
  const age = cyclePosition / SYNODIC_MONTH_DAYS; // 0..1

  // Illuminated fraction via the standard cosine approximation.
  const illumination = (1 - Math.cos(2 * Math.PI * age)) / 2;
  const isWaxing = age < 0.5;

  return {
    age,
    illumination,
    dayInCycle: Math.floor(cyclePosition) + 1,
    phaseName: phaseNameFromAge(age),
    isWaxing,
  };
}

function phaseNameFromAge(age: number): MoonPhaseName {
  // Eight classical phases, each spanning 1/8 of the cycle.
  const segment = Math.round(age * 8) % 8;
  const names: MoonPhaseName[] = [
    "New Moon",
    "Waxing Crescent",
    "First Quarter",
    "Waxing Gibbous",
    "Full Moon",
    "Waning Gibbous",
    "Last Quarter",
    "Waning Crescent",
  ];
  return names[segment];
}
