"use client";

import { useEffect } from "react";

/**
 * Registers /sw.js once the page has fully loaded (registering
 * earlier can compete with the initial page load for bandwidth/CPU
 * on slower connections). No-ops in browsers without service worker
 * support or during SSR.
 */
export function ServiceWorkerRegistration() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;

    function register() {
      navigator.serviceWorker.register("/sw.js").catch((err) => {
        console.error("Service worker registration failed", err);
      });
    }

    if (document.readyState === "complete") {
      register();
    } else {
      window.addEventListener("load", register);
      return () => window.removeEventListener("load", register);
    }
  }, []);

  return null;
}
