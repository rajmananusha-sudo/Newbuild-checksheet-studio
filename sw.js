const CACHE_NAME = "indus-africa-checksheets-v58";
const APP_ASSETS = [
  "./",
  "./index.html",
  "./styles.css?v=20261221-checksheet-updates-v58",
  "./templates.js?v=20261221-checksheet-updates-v58",
  "./templates-extra.js?v=20261221-checksheet-updates-v58",
  "./templates-hoto.js?v=20261221-checksheet-updates-v58",
  "./backend-config.js?v=20261221-checksheet-updates-v58",
  "./app.js?v=20261221-checksheet-updates-v58",
  "./vendor/html2pdf.bundle.min.js?v=0.14.0",
  "./manifest.webmanifest",
  "./icon.svg",
  "./icon.svg?v=20261221-checksheet-updates-v58"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  const isNavigation =
    event.request.mode === "navigate" ||
    (url.origin === self.location.origin && (url.pathname === "/" || url.pathname.endsWith("/index.html")));

  if (isNavigation) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.ok && response.type === "basic") {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => caches.match(event.request).then((cached) => cached || caches.match("./index.html")))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (response && response.ok && (response.type === "basic" || response.type === "cors")) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      });
    })
  );
});
