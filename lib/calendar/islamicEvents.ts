/**
 * Islamic occasions that fall on a fixed Hijri month/day every year.
 * Deliberately excludes anything that depends on local moon-sighting
 * announcements beyond what the Hijri source already resolves (e.g.
 * exact Eid day can still shift by a day in practice — the same
 * caveat that applies to the Hijri date itself).
 */

export interface IslamicEvent {
  name: string;
  hijriMonth: number; // 1-12
  hijriDay: number;
  /** Tailwind-safe accent token for calendar dots/badges */
  accent: "gold" | "emerald" | "violet" | "teal" | "rose";
  description: string;
}

export const ISLAMIC_EVENTS: IslamicEvent[] = [
  {
    name: "Islamic New Year",
    hijriMonth: 1,
    hijriDay: 1,
    accent: "violet",
    description: "First day of Muharram, start of the Hijri year.",
  },
  {
    name: "Ashura",
    hijriMonth: 1,
    hijriDay: 10,
    accent: "rose",
    description: "10th of Muharram, a day of fasting and remembrance.",
  },
  {
    name: "Mawlid al-Nabi",
    hijriMonth: 3,
    hijriDay: 12,
    accent: "gold",
    description: "Commemoration of the Prophet Muhammad's ﷺ birth.",
  },
  {
    name: "Start of Ramadan",
    hijriMonth: 9,
    hijriDay: 1,
    accent: "emerald",
    description: "Beginning of the month of fasting.",
  },
  {
    name: "Laylatul Qadr (observed)",
    hijriMonth: 9,
    hijriDay: 27,
    accent: "gold",
    description:
      "Commonly observed on the 27th night — the exact night is among the odd-numbered last ten nights of Ramadan.",
  },
  {
    name: "Eid al-Fitr",
    hijriMonth: 10,
    hijriDay: 1,
    accent: "gold",
    description: "Festival marking the end of Ramadan.",
  },
  {
    name: "Day of Arafah",
    hijriMonth: 12,
    hijriDay: 9,
    accent: "teal",
    description: "The most significant day of the Hajj pilgrimage.",
  },
  {
    name: "Eid al-Adha",
    hijriMonth: 12,
    hijriDay: 10,
    accent: "gold",
    description: "Festival of sacrifice, marking the end of Hajj.",
  },
];

export function getIslamicEvent(
  hijriMonth: number,
  hijriDay: number
): IslamicEvent | undefined {
  return ISLAMIC_EVENTS.find(
    (event) => event.hijriMonth === hijriMonth && event.hijriDay === hijriDay
  );
}
