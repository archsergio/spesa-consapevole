
const CACHE = "spesa-consapevole-v14";

const FILES = [
  "./",
  "./index.html",
  "./app.js",
  "./archivio.js",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(FILES))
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

  // Per app.js e archivio.js scarica sempre la versione aggiornata.
  if (
    url.pathname.endsWith("/app.js") ||
    url.pathname.endsWith("/archivio.js")
  ) {
    event.respondWith(
      fetch(new Request(request, { cache: "no-store" }))
        .then(response => {
          if (response.ok) {
            const copy = response.clone();

            event.waitUntil(
              caches.open(CACHE)
                .then(cache => cache.put(request, copy))
            );
          }

          return response;
        })
        .catch(() => caches.match(request))
    );

    return;
  }

  // Per gli altri file usa la cache, se disponibile.
  event.respondWith(
    caches.match(request)
      .then(cached => cached || fetch(request))
  );
});
