"use client";

import { useEffect, useMemo, useState } from "react";
import { MapPin, Clock3 } from "lucide-react";
import { useLocationStore } from "@/lib/stores/useLocationStore";
import { useGeolocation } from "@/hooks/useGeolocation";
import { getPrayerTimes, getNextPrayer } from "@/lib/prayer/calculation";
import { PRAYER_LABELS, TRACKED_PRAYERS, type PrayerName } from "@/types/prayer";
import { toast } from "sonner";

function formatTime(date: Date): string {
  return date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

function formatCountdown(ms: number): string {
  const totalMinutes = Math.max(0, Math.floor(ms / 60000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes}m`;
  return `${hours}h ${minutes}m`;
}

export function NextPrayerCard() {
  const { latitude, longitude, calculationMethod, madhab, setLocation } = useLocationStore();
  const { status, request } = useGeolocation();

  // Live countdown, computed client-side only after mount — see
  // PomodoroTimer.tsx for why Date.now() never appears directly in
  // the render body (it would produce a server/client mismatch).
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    function tick() {
      setNow(new Date());
    }
    tick();
    const interval = setInterval(tick, 30_000);
    return () => clearInterval(interval);
  }, []);

  const hasLocation = latitude !== null && longitude !== null;

  const { todayTimes, next } = useMemo(() => {
    if (!hasLocation || !now) return { todayTimes: null, next: null };
    const today = getPrayerTimes(now, latitude!, longitude!, calculationMethod, madhab);
    const tomorrow = getPrayerTimes(
      new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1),
      latitude!,
      longitude!,
      calculationMethod,
      madhab
    );
    return { todayTimes: today, next: getNextPrayer(today, now, tomorrow.fajr) };
  }, [hasLocation, latitude, longitude, calculationMethod, madhab, now]);

  async function handleUseLocation() {
    const coords = await request();
    if (coords) {
      setLocation(coords.latitude, coords.longitude, "geolocation");
      toast.success("Location set", { description: "Prayer times are now calculated for you." });
    } else if (status !== "loading") {
      toast.error("Couldn't get your location. You can enter it manually in Settings.");
    }
  }

  if (!hasLocation) {
    return (
      <div className="flex flex-col items-center gap-3 py-2 text-center">
        <MapPin size={20} className="text-text-faint" />
        <p className="text-sm text-text-muted max-w-xs">
          Set your location to see today&apos;s prayer times and the Qibla direction.
        </p>
        <button
          type="button"
          onClick={handleUseLocation}
          disabled={status === "loading"}
          className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-on-accent hover:opacity-90 transition-opacity disabled:opacity-60"
        >
          {status === "loading" ? "Locating..." : "Use my location"}
        </button>
        {status === "denied" && (
          <p className="text-xs text-rose">
            Location access was denied. You can set coordinates manually in Settings.
          </p>
        )}
      </div>
    );
  }

  return (
    <div>
      {next && (
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Clock3 size={16} className="text-accent" />
            <span className="text-sm text-text-muted">
              Next: <span className="text-text-primary font-medium">{PRAYER_LABELS[next.name]}</span>
            </span>
          </div>
          <span className="text-sm font-medium text-accent tabular-nums">
            in {formatCountdown(next.time.getTime() - (now?.getTime() ?? 0))}
          </span>
        </div>
      )}

      {todayTimes && (
        <div className="grid grid-cols-5 gap-1.5">
          {TRACKED_PRAYERS.map((name: PrayerName) => (
            <div
              key={name}
              className={`rounded-md py-2 text-center ${
                next?.name === name ? "bg-surface-elevated" : ""
              }`}
            >
              <p className="text-[10px] text-text-faint mb-0.5">{PRAYER_LABELS[name]}</p>
              <p className="text-xs font-medium text-text-primary tabular-nums">
                {formatTime(todayTimes[name])}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
