"use client";

import { Navigation } from "lucide-react";
import { useLocationStore } from "@/lib/stores/useLocationStore";
import { getQiblaDirection } from "@/lib/prayer/qibla";

/**
 * Shows the Qibla bearing as a fixed compass rose with an arrow
 * pointing at the calculated angle from true north. This is
 * deliberately NOT a live device-orientation compass (which would
 * need the DeviceOrientationEvent API and, on iOS, an explicit
 * permission prompt) — that needs a real mobile device to test
 * meaningfully, so this ships as a reliable "here's the bearing,
 * orient yourself to it" tool instead of an unverified live compass.
 */
export function QiblaCompass() {
  const { latitude, longitude } = useLocationStore();

  if (latitude === null || longitude === null) {
    return (
      <p className="text-sm text-text-faint text-center py-4">
        Set your location to see the Qibla direction.
      </p>
    );
  }

  const bearing = getQiblaDirection(latitude, longitude);

  return (
    <div className="flex flex-col items-center gap-3 py-2">
      <div className="relative h-32 w-32">
        <svg viewBox="0 0 100 100" className="h-full w-full">
          <circle cx="50" cy="50" r="46" fill="none" stroke="var(--color-border)" strokeWidth="1.5" />
          {[0, 90, 180, 270].map((deg) => (
            <line
              key={deg}
              x1="50"
              y1="6"
              x2="50"
              y2="12"
              stroke="var(--color-border-strong)"
              strokeWidth="1.5"
              transform={`rotate(${deg} 50 50)`}
            />
          ))}
          <text x="50" y="16" textAnchor="middle" fontSize="7" fill="var(--color-text-faint)">
            N
          </text>

          <g transform={`rotate(${bearing} 50 50)`}>
            <line x1="50" y1="50" x2="50" y2="14" stroke="var(--color-accent)" strokeWidth="2.5" strokeLinecap="round" />
            <polygon points="50,8 45,18 55,18" fill="var(--color-accent)" />
          </g>
          <circle cx="50" cy="50" r="3" fill="var(--color-accent)" />
        </svg>
      </div>
      <div className="flex items-center gap-1.5 text-sm text-text-primary">
        <Navigation size={14} className="text-accent" />
        {Math.round(bearing)}° from true north
      </div>
      <p className="text-xs text-text-faint text-center max-w-[220px]">
        Orient yourself using a compass app so north points up, then face this direction.
      </p>
    </div>
  );
}
