
const CACHE="spesa-consapevole-v11";

const FILES=[
  "./",
  "./index.html",
  "./app.js",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install",e=>{
  e.waitUntil(
    caches.open(CACHE)
      .then(c=>c.addAll(FILES))
      .then(()=>self.skipWaiting())
  );
});

self.addEventListener("activate",e=>{
  e.waitUntil(
    caches.keys()
      .then(a=>Promise.all(
        a.filter(x=>x!==CACHE).map(x=>caches.delete(x))
      ))
      .then(()=>self.clients.claim())
  );
});

self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);

  if(u.origin!==location.origin || e.request.method!=="GET") return;

  if(u.pathname.endsWith("/app.js")){
    e.respondWith(
      fetch(e.request)
        .then(response=>{
          if(response.ok){
            const copy=response.clone();
            caches.open(CACHE).then(c=>c.put(e.request,copy));
          }
          return response;
        })
        .catch(()=>caches.match(e.request))
    );
    return;
  }

  e.respondWith(
    caches.match(e.request)
      .then(response=>response || fetch(e.request))
  );
});

