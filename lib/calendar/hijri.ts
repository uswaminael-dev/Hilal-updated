/**
 * Hijri date support, in two flavors (per the settings toggle):
 *
 *  - "calculated": a deterministic tabular arithmetic algorithm
 *    (30-year/11-leap-year cycle). This is instant, works fully
 *    offline, and is what most calendar apps default to — but it is
 *    NOT the same thing as the Umm al-Qura calendar that Saudi
 *    Arabia publishes, and it can land a day off from local
 *    moon-sighting announcements. Good default, clearly labeled.
 *
 *  - "api": defers to the Al Adhan API's g-to-H endpoint, which
 *    reflects the Umm al-Qura calendar used for prayer-time
 *    purposes. Requires network access and is cached via
 *    TanStack Query (see hooks/useHijriDate.ts).
 *
 * Both paths return the same HijriDate shape so the rest of the
 * app never needs to know which source produced it.
 */

export interface HijriDate {
  day: number;
  month: number; // 1-12
  year: number;
  monthName: string;
}

export const HIJRI_MONTH_NAMES = [
  "Muharram",
  "Safar",
  "Rabi' al-Awwal",
  "Rabi' al-Thani",
  "Jumada al-Awwal",
  "Jumada al-Thani",
  "Rajab",
  "Sha'ban",
  "Ramadan",
  "Shawwal",
  "Dhu al-Qi'dah",
  "Dhu al-Hijjah",
];

/** Gregorian calendar date -> Julian Day Number. */
function gregorianToJulianDay(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

/**
 * Julian Day Number -> tabular Hijri date, using the standard
 * 30-year cycle (11 leap years per cycle) civil arithmetic algorithm.
 */
function julianDayToTabularHijri(jdInput: number): HijriDate {
  let jd = jdInput - 1948440 + 1;
  const n = Math.floor((jd - 1) / 10631);
  jd = jd - 10631 * n + 354;
  const j =
    Math.floor((10985 - jd) / 5316) * Math.floor((50 * jd) / 17719) +
    Math.floor(jd / 5670) * Math.floor((43 * jd) / 15238);
  jd =
    jd -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const month = Math.floor((24 * jd) / 709);
  const day = jd - Math.floor((709 * month) / 24);
  const year = 30 * n + j;

  return {
    day,
    month,
    year,
    monthName: HIJRI_MONTH_NAMES[month - 1] ?? "",
  };
}

/**
 * Calculated Hijri date for a given Gregorian date, with an optional
 * manual +/- day adjustment (some users' local moon sighting runs a
 * day ahead or behind the arithmetic result — this is the standard
 * escape hatch every Islamic calendar app offers).
 */
export function getCalculatedHijriDate(
  gregorianDate: Date,
  adjustmentDays = 0
): HijriDate {
  const jd =
    gregorianToJulianDay(
      gregorianDate.getFullYear(),
      gregorianDate.getMonth() + 1,
      gregorianDate.getDate()
    ) + adjustmentDays;
  return julianDayToTabularHijri(jd);
}

/**
 * Fetches the whole Gregorian month's Hijri dates in a single call
 * (Al Adhan's gToHCalendar endpoint), keyed by "yyyy-MM-dd". Used to
 * populate the calendar grid without firing one request per cell.
 * Only covers days that belong to the requested Gregorian month —
 * the grid's leading/trailing padding days from adjacent months are
 * always shown via the calculated source, which is a deliberate
 * simplification (see useHijriMonthData.ts for the rationale).
 */
export async function fetchApiHijriMonth(
  gregorianYear: number,
  gregorianMonth: number, // 1-12
  adjustmentDays = 0
): Promise<Record<string, HijriDate>> {
  const response = await fetch(
    `https://api.aladhan.com/v1/gToHCalendar/${gregorianMonth}/${gregorianYear}?adjustment=${adjustmentDays}`
  );
  if (!response.ok) {
    throw new Error(`Al Adhan API responded with ${response.status}`);
  }
  const json = await response.json();
  const days = json?.data;
  if (!Array.isArray(days)) {
    throw new Error("Unexpected Al Adhan API response shape");
  }

  const result: Record<string, HijriDate> = {};
  for (const entry of days) {
    const g = entry.gregorian;
    const h = entry.hijri;
    if (!g?.day?.number || !g?.month?.number || !g?.year) continue;
    const key = `${g.year}-${String(g.month.number).padStart(2, "0")}-${String(
      g.day.number
    ).padStart(2, "0")}`;
    const monthNumber = Number(h.month.number);
    result[key] = {
      day: Number(h.day),
      month: monthNumber,
      year: Number(h.year),
      monthName: HIJRI_MONTH_NAMES[monthNumber - 1] ?? h.month.en,
    };
  }
  return result;
}
/**
 * Fetches the Umm al-Qura-aligned Hijri date from the Al Adhan API.
 * Thrown errors are expected to be handled by the caller (e.g. a
 * TanStack Query hook with a fallback to the calculated date).
 */
export async function fetchApiHijriDate(
  gregorianDate: Date,
  adjustmentDays = 0
): Promise<HijriDate> {
  const dd = String(gregorianDate.getDate()).padStart(2, "0");
  const mm = String(gregorianDate.getMonth() + 1).padStart(2, "0");
  const yyyy = gregorianDate.getFullYear();

  const params = new URLSearchParams({ date: `${dd}-${mm}-${yyyy}` });
  if (adjustmentDays !== 0) {
    params.set("adjustment", String(adjustmentDays));
  }

  const response = await fetch(
    `https://api.aladhan.com/v1/gToH/${dd}-${mm}-${yyyy}?adjustment=${adjustmentDays}`
  );
  if (!response.ok) {
    throw new Error(`Al Adhan API responded with ${response.status}`);
  }
  const json = await response.json();
  const hijri = json?.data?.hijri;
  if (!hijri) {
    throw new Error("Unexpected Al Adhan API response shape");
  }

  return {
    day: Number(hijri.day),
    month: Number(hijri.month.number),
    year: Number(hijri.year),
    monthName: HIJRI_MONTH_NAMES[Number(hijri.month.number) - 1] ?? hijri.month.en,
  };
}
