/* Keeps the lock page and the still-encrypted guide on the device. The kept copy always
   opens first, with no waiting; a newer one is then fetched behind it, for the next page. */
"use strict";
const CACHE = "guide-study";
const FILES = ["./", "lock.js", "manifest.webmanifest", "icon-180.png", "icon-192.png"]; // guide.bin follows when the page asks
const mark = (response) => response.headers.get("ETag") || response.headers.get("Last-Modified");
const busy = new Map();

async function renew(address) {
  const cache = await caches.open(CACHE);
  const saved = await cache.match(address);
  if (saved && mark(saved)) {
    const now = await fetch(address, { method: "HEAD", cache: "no-store" });
    if (!now.ok || mark(now) === mark(saved)) return;
  }
  const response = await fetch(address, { cache: "no-cache" });
  if (response.ok) await cache.put(address, response); // kept only once it has all arrived
}
/* One download at a time for each file, however many pages ask. */
function refresh(address) {
  if (!busy.has(address)) busy.set(address, renew(address).finally(() => busy.delete(address)));
  return busy.get(address);
}

self.addEventListener("install", (event) => event.waitUntil(
  caches.open(CACHE).then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || !request.url.startsWith(self.registration.scope)) return;
  const address = request.url.split(/[?#]/)[0];
  const kept = async () => (await caches.open(CACHE)).match(address);
  event.respondWith((async () => {
    const saved = await kept();
    if (saved) return saved;
    await refresh(address).catch(() => {}); // the first time, or no room to keep it
    return (await kept()) || fetch(address);
  })());
  event.waitUntil(kept().then((saved) => saved && refresh(address)).catch(() => {}));
});
