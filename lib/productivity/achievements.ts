import type { Habit, DayLog, AchievementBadge } from "@/types/productivity";
import { computeStreak } from "./streaks";

const THRESHOLDS = [3, 7, 14, 30, 50, 100] as const;

const THRESHOLD_LABELS: Record<(typeof THRESHOLDS)[number], string> = {
  3: "3-Day Spark",
  7: "Weekly Streak",
  14: "Two-Week Momentum",
  30: "Monthly Milestone",
  50: "50-Day Devotion",
  100: "Century Streak",
};

/**
 * One badge per active habit — the highest streak milestone that
 * habit's best-ever run has reached. Showing only the top tier
 * (rather than every threshold cleared) keeps the badge wall
 * readable as habits mature instead of accumulating clutter.
 */
export function computeAchievements(habits: Habit[], dayLogs: DayLog[]): AchievementBadge[] {
  const badges: AchievementBadge[] = [];

  for (const habit of habits) {
    const { best } = computeStreak(habit.id, dayLogs);
    const highestThreshold = [...THRESHOLDS].reverse().find((t) => best >= t);
    if (highestThreshold === undefined) continue;

    badges.push({
      id: `${habit.id}-${highestThreshold}`,
      label: THRESHOLD_LABELS[highestThreshold],
      description: `${highestThreshold}-day streak on "${habit.name}"`,
      habitId: habit.id,
      habitName: habit.name,
      threshold: highestThreshold,
    });
  }

  return badges;
}
