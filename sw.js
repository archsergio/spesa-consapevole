const CACHE = "spesa-consapevole-v25";

const CORE_FILES = [
  "./",
  "./index.html",
  "./rules.js",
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
        await Promise.allSettled(OPTIONAL_FILES.map(f => cache.add(f)));
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k.startsWith("spesa-consapevole-") && k !== CACHE).map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isShell =
    req.mode === "navigate" ||
    url.pathname.endsWith("/") ||
    url.pathname.endsWith("/index.html") ||
    url.pathname.endsWith("/app.js") ||
    url.pathname.endsWith("/rules.js");

  if (isShell) {
    event.respondWith(
      fetch(new Request(req, { cache: "no-store" }))
        .then(res => {
          if (res.ok) {
            const copy = res.clone();
            event.waitUntil(caches.open(CACHE).then(c => c.put(req, copy)));
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  event.respondWith(caches.match(req).then(c => c || fetch(req)));
});
