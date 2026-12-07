const CACHE = "spesa-consapevole-v14";

const CORE_FILES = [
  "./",
  "./index.html",
  "./app.js",
  "./manifest.webmanifest"
];

const OPTIONAL_FILES = [
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(async cache => {
        await cache.addAll(CORE_FILES);
        await Promise.allSettled(
          OPTIONAL_FILES.map(file => cache.add(file))
        );
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key =>
            key.startsWith("spesa-consapevole-") &&
            key !== CACHE
          )
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;

  // Per app.js, index.html e la root prova prima la rete per ricevere sempre gli aggiornamenti.
  const isAppShell =
    request.mode === "navigate" ||
    url.pathname.endsWith("/") ||
    url.pathname.endsWith("/index.html") ||
    url.pathname.endsWith("/app.js");

  if (isAppShell) {
    event.respondWith(
      fetch(new Request(request, { cache: "no-store" }))
        .then(response => {
          if (response.ok) {
            const copy = response.clone();
            event.waitUntil(
              caches.open(CACHE).then(cache => cache.put(request, copy))
            );
          }
          return response;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  // Per icone e manifest usa la cache, se disponibile.
  event.respondWith(
    caches.match(request)
      .then(cached => cached || fetch(request))
  );
});
