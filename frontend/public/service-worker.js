/* MW Drivers service worker.
 * Network-first for HTML and API so site updates and form submissions stay live.
 * Cache-first only for hashed /static assets and icons.
 * Videos are never cached. Old caches are cleared on activate.
 */
const CACHE_VERSION = "mw-drivers-v5";
const PRECACHE = [
  "/",
  "/index.html",
  "/training",
  "/careers/driver",
  "/driver/videos",
  "/driver/photos",
  "/driver/envelope",
  "/driver/expenses",
  "/driver/scan",
  "/driver/history",
  "/driver/trips",
  "/driver/account",
  "/driver/conditions",
  "/driver-app",
  "/manifest.json",
  "/favicon.svg",
  "/apple-touch-icon.png",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable-512.png",
  "/vendor/opencv.js",
  "/vendor/jscanify.js",
];

const isVideoRequest = (url, request) => {
  if (request.destination === "video" || request.destination === "audio") return true;
  if (url.pathname.startsWith("/videos/")) return true;
  return /\.(mp4|webm|ogg|mov|m4v)(\?|$)/i.test(url.pathname);
};

const isHashedStatic = (url) => url.pathname.startsWith("/static/");

const isIconAsset = (url) =>
  url.pathname.startsWith("/icons/") ||
  url.pathname === "/favicon.svg" ||
  url.pathname === "/apple-touch-icon.png";

const isHtmlRequest = (request, url) => {
  if (request.mode === "navigate" || request.destination === "document") return true;
  const accept = request.headers.get("accept") || "";
  if (accept.includes("text/html")) return true;
  return url.pathname === "/" || !url.pathname.split("/").pop().includes(".");
};

const isApiRequest = (url) => {
  if (url.pathname.startsWith("/api/") || url.pathname === "/api") return true;
  return url.hostname !== self.location.hostname;
};

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_VERSION)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_VERSION).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

const networkFirst = async (request, fallbackUrls = []) => {
  const cache = await caches.open(CACHE_VERSION);
  try {
    const fresh = await fetch(request);
    if (fresh && fresh.ok && request.method === "GET") {
      cache.put(request, fresh.clone()).catch(() => {});
    }
    return fresh;
  } catch (err) {
    const cached = await cache.match(request);
    if (cached) return cached;
    for (const url of fallbackUrls) {
      const fallback = await cache.match(url);
      if (fallback) return fallback;
    }
    throw err;
  }
};

const cacheFirst = async (request) => {
  const cache = await caches.open(CACHE_VERSION);
  const cached = await cache.match(request);
  if (cached) return cached;
  const fresh = await fetch(request);
  if (fresh && fresh.ok) {
    cache.put(request, fresh.clone()).catch(() => {});
  }
  return fresh;
};

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  if (isVideoRequest(url, request)) return;

  if (isHtmlRequest(request, url)) {
    event.respondWith(networkFirst(request, ["/training", "/index.html", "/"]));
    return;
  }

  if (isApiRequest(url)) {
    event.respondWith(networkFirst(request));
    return;
  }

  if (url.origin === self.location.origin && (isHashedStatic(url) || isIconAsset(url) || url.pathname.startsWith("/vendor/"))) {
    event.respondWith(cacheFirst(request));
  }
});

self.addEventListener("push", (event) => {
  let payload = { title: "MW Drivers", body: "New trip update" };
  try { payload = { ...payload, ...event.data.json() }; } catch { /* keep default */ }
  event.waitUntil(self.registration.showNotification(payload.title, { body: payload.body }));
});
