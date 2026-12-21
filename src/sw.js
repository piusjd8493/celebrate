/* Offline support for the website: keeps the app files so it opens without internet. */
var CACHE = "celebrate-__BUILD__";
var FILES = ["./", "index.html", "app.css", "config.js", "vendor/firebase-app-compat.js", "vendor/firebase-auth-compat.js", "vendor/firebase-firestore-compat.js", "firebase-config.js", "i18n.js", "i18n/sw.js", "i18n/fr.js", "i18n/es.js", "i18n/pt.js", "i18n/ar.js",
  "vendor/qrcode.js", "store.js", "invite.js", "app.js", "team.js", "michango.js", "budget.js", "reports.js", "account.js", "extras.js", "vendor/tz-voice.js", "vendor/tz-emoji.js", "room.js", "look.js", "pwtoggle.js", "logo.svg", "icon-192.png", "icon-512.png", "manifest.webmanifest",
  "fonts/Great-Vibes.woff2", "fonts/Playfair-Display.woff2", "fonts/Cormorant-Garamond.woff2", "fonts/Dancing-Script.woff2", "fonts/Montserrat.woff2", "fonts/Cinzel.woff2"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(function (r) { var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); return r; }).catch(function () { return caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || caches.match("index.html"); }); }));
});
