/* Kadya Jewels : cache léger (Network-First) pour une ouverture rapide, sans jamais mettre en cache l'API ni l'administration. */
var CACHE = "kadya-v2";
var PRECACHE = [
  "/",
  "/logo.webp",
  "/favicon.png",
  "/icon-512.png",
  "/cgv.html",
  "/livraison-retours.html",
  "/confidentialite.html"
];

self.addEventListener("install", function(e){
  e.waitUntil(
    caches.open(CACHE)
      .then(function(c){ return c.addAll(PRECACHE); })
      .then(function(){ return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function(e){
  e.waitUntil(
    caches.keys()
      .then(function(keys){
        return Promise.all(
          keys.filter(function(n){ return n !== CACHE; })
              .map(function(n){ return caches.delete(n); })
        );
      })
      .then(function(){ return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function(e){
  var r = e.request;
  if (r.method !== "GET") return;
  var url = new URL(r.url);
  if (url.origin !== self.location.origin) return;
  /* Ne jamais mettre en cache les futures routes serveur (/api/) ni l'espace d'administration (/admin). */
  if (url.pathname.indexOf("/api/") === 0 || url.pathname.indexOf("/admin") === 0) return;

  e.respondWith(
    fetch(r).then(function(res){
      if (res && res.ok && res.type === "basic") {
        var copie = res.clone();
        caches.open(CACHE).then(function(c){ c.put(r, copie); });
      }
      return res;
    }).catch(function(){
      return caches.match(r).then(function(m){ return m || caches.match("/"); });
    })
  );
});
