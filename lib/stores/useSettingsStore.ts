"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type HijriSource = "calculated" | "api";
export type AnimationIntensity = "full" | "reduced" | "off";

interface SettingsState {
  showHijri: boolean;
  hijriSource: HijriSource;
  hijriAdjustmentDays: number; // manual +/- 1 day correction some users need
  animationIntensity: AnimationIntensity;
  weekStartsOn: 0 | 1 | 6; // 0 = Sunday, 1 = Monday, 6 = Saturday
  use24HourClock: boolean;
  accentColor: "gold" | "emerald" | "violet" | "teal" | "rose";

  setShowHijri: (value: boolean) => void;
  setHijriSource: (value: HijriSource) => void;
  setHijriAdjustmentDays: (value: number) => void;
  setAnimationIntensity: (value: AnimationIntensity) => void;
  setWeekStartsOn: (value: 0 | 1 | 6) => void;
  setUse24HourClock: (value: boolean) => void;
  setAccentColor: (value: SettingsState["accentColor"]) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      showHijri: true,
      hijriSource: "calculated",
      hijriAdjustmentDays: 0,
      animationIntensity: "full",
      weekStartsOn: 1,
      use24HourClock: false,
      accentColor: "gold",

      setShowHijri: (value) => set({ showHijri: value }),
      setHijriSource: (value) => set({ hijriSource: value }),
      setHijriAdjustmentDays: (value) => set({ hijriAdjustmentDays: value }),
      setAnimationIntensity: (value) => set({ animationIntensity: value }),
      setWeekStartsOn: (value) => set({ weekStartsOn: value }),
      setUse24HourClock: (value) => set({ use24HourClock: value }),
      setAccentColor: (value) => set({ accentColor: value }),
    }),
    { name: "hilal-settings" }
  )
);
