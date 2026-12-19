const CACHE_NAME = "civil-checksheet-studio-v49";
const APP_ASSETS = [
  "./",
  "./index.html",
  "./styles.css?v=20260503-durable-mail-drive-v49",
  "./templates.js?v=20260503-durable-mail-drive-v49",
  "./templates-extra.js?v=20260503-durable-mail-drive-v49",
  "./templates-hoto.js?v=20260503-durable-mail-drive-v49",
  "./backend-config.js?v=20260503-durable-mail-drive-v49",
  "./app.js?v=20260503-durable-mail-drive-v49",
  "./vendor/html2pdf.bundle.min.js?v=0.14.0",
  "./manifest.webmanifest",
  "./icon.svg"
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
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return response;
      });
    })
  );
});
