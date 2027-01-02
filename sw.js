// Webbappen fungerar även utan nät: senaste versionen hämtas när det går, annars används den sparade
const CACHE = "health-log";
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(["./", "icon.png"]))); });
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin || /karta/.test(new URL(e.request.url).pathname)) return;
  const key = e.request.mode === "navigate" ? "./" : e.request.url;
  e.respondWith((async () => {
    const saved = await caches.match(key);
    const net = fetch(e.request.url, { cache: "no-cache" }).then(async r => { if (r.ok) await (await caches.open(CACHE)).put(key, r.clone()); return r; });
    if (!saved) return net;
    return Promise.race([net.then(r => r.ok ? r : saved, () => saved), new Promise(ok => setTimeout(() => ok(saved), 3000))]);
  })());
});
