/* Keeps the lock page and the still-encrypted guide on the device, for use offline.
   The newest copy wins when there's a connection; a slow one gives way after 4 seconds. */
"use strict";
const CACHE = "guide-study";
const FILES = ["./", "lock.js", "guide.bin", "manifest.webmanifest", "icon-180.png", "icon-192.png"];
self.addEventListener("install", (event) => event.waitUntil(
  caches.open(CACHE).then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || !request.url.startsWith(self.registration.scope)) return;
  const address = request.url.split(/[?#]/)[0];
  const fresh = fetch(address, { cache: "no-cache" }).then(async (response) => {
    if (response.ok) await (await caches.open(CACHE)).put(address, response.clone());
    return response;
  });
  event.waitUntil(fresh.catch(() => {}));
  event.respondWith((async () => {
    const saved = await (await caches.open(CACHE)).match(address);
    if (!saved) return fresh;
    const late = new Promise((done) => setTimeout(done, 4000, null));
    const first = await Promise.race([fresh.catch(() => null), late]);
    return first && first.ok ? first : saved;
  })());
});
