"use client";

import { motion } from "framer-motion";
import { Award } from "lucide-react";
import type { AchievementBadge } from "@/types/productivity";

interface AchievementBadgesProps {
  badges: AchievementBadge[];
}

export function AchievementBadges({ badges }: AchievementBadgesProps) {
  if (badges.length === 0) {
    return (
      <p className="text-sm text-text-faint py-2">
        No badges yet — keep a habit streak going to earn your first one.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
      {badges.map((badge, i) => (
        <motion.div
          key={badge.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.03 }}
          title={badge.description}
          className="flex flex-col items-center gap-1.5 rounded-md border border-border bg-surface p-3 text-center"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-elevated text-accent">
            <Award size={16} />
          </div>
          <p className="text-xs font-medium text-text-primary leading-tight">{badge.label}</p>
          <p className="text-[10px] text-text-faint truncate max-w-full">{badge.habitName}</p>
        </motion.div>
      ))}
    </div>
  );
}
