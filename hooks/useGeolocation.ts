"use client";

import { useCallback, useState } from "react";

export type GeolocationStatus = "idle" | "loading" | "granted" | "denied" | "error";

interface GeolocationState {
  status: GeolocationStatus;
  errorMessage: string | null;
}

/**
 * Deliberately request-triggered rather than auto-run on mount: firing
 * a geolocation permission prompt the instant a page loads is poor
 * UX (and some browsers restrict auto-triggering it entirely without
 * a user gesture). Call `request()` from a button's onClick.
 */
export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({ status: "idle", errorMessage: null });

  const request = useCallback((): Promise<{ latitude: number; longitude: number } | null> => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setState({ status: "error", errorMessage: "Geolocation isn't available in this browser." });
      return Promise.resolve(null);
    }

    setState({ status: "loading", errorMessage: null });

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setState({ status: "granted", errorMessage: null });
          resolve({ latitude: position.coords.latitude, longitude: position.coords.longitude });
        },
        (error) => {
          setState({
            status: error.code === error.PERMISSION_DENIED ? "denied" : "error",
            errorMessage: error.message,
          });
          resolve(null);
        },
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 5 * 60 * 1000 }
      );
    });
  }, []);

  return { ...state, request };
}
