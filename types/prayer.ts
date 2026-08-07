export type PrayerName = "fajr" | "sunrise" | "dhuhr" | "asr" | "maghrib" | "isha";

/** The 5 obligatory prayers — sunrise is excluded here since it's a marker, not a prayer to track consistency for. */
export const TRACKED_PRAYERS: Exclude<PrayerName, "sunrise">[] = [
  "fajr",
  "dhuhr",
  "asr",
  "maghrib",
  "isha",
];

export const PRAYER_LABELS: Record<PrayerName, string> = {
  fajr: "Fajr",
  sunrise: "Sunrise",
  dhuhr: "Dhuhr",
  asr: "Asr",
  maghrib: "Maghrib",
  isha: "Isha",
};

export type CalculationMethodKey =
  | "MuslimWorldLeague"
  | "Egyptian"
  | "Karachi"
  | "UmmAlQura"
  | "Dubai"
  | "MoonsightingCommittee"
  | "NorthAmerica"
  | "Kuwait"
  | "Qatar"
  | "Singapore"
  | "Tehran"
  | "Turkey";

export const CALCULATION_METHOD_OPTIONS: { value: CalculationMethodKey; label: string }[] = [
  { value: "MuslimWorldLeague", label: "Muslim World League" },
  { value: "UmmAlQura", label: "Umm al-Qura (Makkah)" },
  { value: "Egyptian", label: "Egyptian General Authority" },
  { value: "Karachi", label: "Karachi (University of Islamic Sciences)" },
  { value: "Dubai", label: "Dubai" },
  { value: "MoonsightingCommittee", label: "Moonsighting Committee" },
  { value: "NorthAmerica", label: "ISNA (North America)" },
  { value: "Kuwait", label: "Kuwait" },
  { value: "Qatar", label: "Qatar" },
  { value: "Singapore", label: "Singapore" },
  { value: "Tehran", label: "Tehran" },
  { value: "Turkey", label: "Turkey (Diyanet)" },
];

export type MadhabKey = "Shafi" | "Hanafi";
