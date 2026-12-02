/* Rig Skills offline shell. Bump V when any game or page changes. */
var V = "rigskills-zh-v1";
var CORE = [
  "./index.html",
  "./manifest.webmanifest",
  "./img/osama.jpg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./mud.html",
  "./dw.html",
  "./eng.html",
  "./bop.html",
  "./fig1.jpg",
  "./fig2.jpg",
  "./fig3.jpg",
  "./fig4.jpg",
  "./fig5.jpg",
  "./fig6.jpg",
  "./fig7.jpg",
  "./fig9.jpg",
  "./fig10.jpg",
  "./fig11.jpg",
  "./fig12.jpg",
  "./fig13.jpg",
  "./fig14.jpg",
  "./fig15.jpg",
  "./fig16.jpg",
  "./fig17.jpg",
  "./fig18.jpg",
  "./fig19.jpg",
  "./fig20.jpg"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(V).then(function (c) {
      return Promise.all(CORE.map(function (u) {
        return c.add(new Request(u, { cache: "reload" })).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { if (k !== V) return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === "navigate") {
    e.respondWith(
      caches.match(req, { ignoreSearch: true }).then(function (hit) {
        if (hit) return hit;
        var alt = url.pathname.replace(/\/$/, "./index.html");
        return caches.match(alt).then(function (h2) {
          if (h2) return h2;
          return fetch(req).then(function (res) {
            var copy = res.clone();
            caches.open(V).then(function (c) { c.put(req, copy); });
            return res;
          }).catch(function () { return caches.match("./index.html"); });
        });
      })
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.status === 200 && res.type === "basic") {
          var copy = res.clone();
          caches.open(V).then(function (c) { c.put(req, copy); });
        }
        return res;
      });
    })
  );
});
