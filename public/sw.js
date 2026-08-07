// Hilal service worker — runtime caching only.
//
// Deliberately NOT using a precache manifest of hashed build assets:
// Next.js/Turbopack renames chunk files on every build, so a static
// list baked into this file would go stale (and 404) the moment a
// new version deploys, without some build-time injection step (what
// next-pwa/Workbox normally provide). Instead, this caches whatever
// the client actually fetches as it navigates — the app shell fills
// in naturally on first visit, and offline visits after that are
// served from whatever's already been cached.

// Bump this version string any time you ship a change and want to be
// certain no previously-cached HTML shell can linger — the `activate`
// handler below deletes any cache whose name doesn't match this one.
// Navigations are network-first already (see below), so this mostly
// matters for the offline fallback shell and cached static assets.
const CACHE_NAME = "hilal-cache-v2";
const OFFLINE_URL = "/";

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names.filter((name) => name !== CACHE_NAME).map((name) => caches.delete(name))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;

  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // leave cross-origin (fonts CDN, APIs) to the network

  // Page navigations: network-first, so users get fresh content when
  // online, falling back to the cache (or the cached app shell) when
  // offline.
  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);
          const cache = await caches.open(CACHE_NAME);
          cache.put(request, response.clone());
          return response;
        } catch {
          const cache = await caches.open(CACHE_NAME);
          return (
            (await cache.match(request)) ||
            (await cache.match(OFFLINE_URL)) ||
            Response.error()
          );
        }
      })()
    );
    return;
  }

  // Static assets (hashed JS/CSS chunks, icons, images): cache-first.
  // Safe to treat as immutable — a hashed filename that's already in
  // the cache will never change contents, and anything not yet
  // cached is fetched and stored for next time.
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request);
      if (cached) return cached;

      try {
        const response = await fetch(request);
        if (response.ok) cache.put(request, response.clone());
        return response;
      } catch {
        return cached || Response.error();
      }
    })()
  );
});
