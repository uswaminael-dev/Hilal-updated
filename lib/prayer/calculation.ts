import { Coordinates, CalculationMethod, CalculationParameters, PrayerTimes, Madhab } from "adhan";
import type { PrayerName, CalculationMethodKey, MadhabKey } from "@/types/prayer";

export interface DayPrayerTimes {
  fajr: Date;
  sunrise: Date;
  dhuhr: Date;
  asr: Date;
  maghrib: Date;
  isha: Date;
}

function buildParameters(method: CalculationMethodKey, madhab: MadhabKey): CalculationParameters {
  const params = CalculationMethod[method]();
  params.madhab = madhab === "Hanafi" ? Madhab.Hanafi : Madhab.Shafi;
  return params;
}

export function getPrayerTimes(
  date: Date,
  latitude: number,
  longitude: number,
  method: CalculationMethodKey,
  madhab: MadhabKey
): DayPrayerTimes {
  const coordinates = new Coordinates(latitude, longitude);
  const params = buildParameters(method, madhab);
  const times = new PrayerTimes(coordinates, date, params);

  return {
    fajr: times.fajr,
    sunrise: times.sunrise,
    dhuhr: times.dhuhr,
    asr: times.asr,
    maghrib: times.maghrib,
    isha: times.isha,
  };
}

export interface NextPrayerInfo {
  name: PrayerName;
  time: Date;
}

/**
 * Finds the next upcoming prayer relative to `now`, rolling over to
 * tomorrow's Fajr if every prayer for today has already passed.
 */
export function getNextPrayer(times: DayPrayerTimes, now: Date, tomorrowFajr: Date): NextPrayerInfo {
  const ordered: { name: PrayerName; time: Date }[] = [
    { name: "fajr", time: times.fajr },
    { name: "sunrise", time: times.sunrise },
    { name: "dhuhr", time: times.dhuhr },
    { name: "asr", time: times.asr },
    { name: "maghrib", time: times.maghrib },
    { name: "isha", time: times.isha },
  ];

  const next = ordered.find((p) => p.time.getTime() > now.getTime());
  return next ?? { name: "fajr", time: tomorrowFajr };
}
