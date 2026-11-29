const CACHE = "krishimarket-v2";
const HOME_ROUTES = ["/", "/en", "/hi", "/mr"];
const PRECACHE = ["/manifest.json", "/icon.svg", "/favicon.ico"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll([...PRECACHE, ...HOME_ROUTES.slice(1)]))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys
        .filter((key) => key.startsWith("krishimarket-") && key !== CACHE)
        .map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    const publicHome = HOME_ROUTES.includes(url.pathname) && !url.search;
    if (!publicHome) return;
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const response = await fetch(request);
        if (response.ok) await cache.put(request, response.clone()).catch(() => {});
        return response;
      } catch (error) {
        const cached = await cache.match(request);
        if (cached) return cached;
        throw error;
      }
    })());
    return;
  }

  const staticAsset = url.pathname.startsWith("/_next/static/") ||
    (["image", "font"].includes(request.destination) && !url.pathname.startsWith("/uploads/")) ||
    PRECACHE.includes(url.pathname);
  if (!staticAsset || request.headers.has("Authorization") || url.pathname.startsWith("/api/")) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(request);
    if (cached) return cached;
    const response = await fetch(request);
    if (response.ok && !/no-store|private/i.test(response.headers.get("Cache-Control") || "")) {
      await cache.put(request, response.clone()).catch(() => {});
    }
    return response;
  })());
});
