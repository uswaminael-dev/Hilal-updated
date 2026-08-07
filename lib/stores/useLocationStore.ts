"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CalculationMethodKey, MadhabKey } from "@/types/prayer";

export type LocationSource = "geolocation" | "manual" | null;

interface LocationState {
  latitude: number | null;
  longitude: number | null;
  source: LocationSource;
  calculationMethod: CalculationMethodKey;
  madhab: MadhabKey;

  setLocation: (latitude: number, longitude: number, source: LocationSource) => void;
  clearLocation: () => void;
  setCalculationMethod: (method: CalculationMethodKey) => void;
  setMadhab: (madhab: MadhabKey) => void;
}

export const useLocationStore = create<LocationState>()(
  persist(
    (set) => ({
      latitude: null,
      longitude: null,
      source: null,
      calculationMethod: "MuslimWorldLeague",
      madhab: "Shafi",

      setLocation: (latitude, longitude, source) => set({ latitude, longitude, source }),
      clearLocation: () => set({ latitude: null, longitude: null, source: null }),
      setCalculationMethod: (method) => set({ calculationMethod: method }),
      setMadhab: (madhab) => set({ madhab }),
    }),
    { name: "hilal-location" }
  )
);
