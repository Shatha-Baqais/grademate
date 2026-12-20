// GradeMate service worker: keeps the app working offline
const CACHE = "grademate-v1";
const FILES = [
  "./",
  "index.html",
  "manifest.json",
  "css/style.css",
  "js/scales.js",
  "js/i18n.js",
  "js/app.js",
  "assets/logo.svg",
  "assets/icon-192.png",
  "assets/icon-512.png",
];

// Install: save all files
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)));
  self.skipWaiting();
});

// Activate: delete old saved versions
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

// Fetch: try the internet first (to get updates), use the saved copy when offline
self.addEventListener("fetch", (event) => {
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(event.request, copy));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
