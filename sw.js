/* InspectionSync service worker — v21 */
const V = "insp-v21-2026-12-25-dirb4";
const SHELL = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png"];
const LIBS = [
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js",
  "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js",
  "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Noto+Naskh+Arabic:wght@400;600;700&display=swap"
];

self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const c = await caches.open(V);
    await Promise.allSettled([...SHELL, ...LIBS].map(u => c.add(new Request(u, { cache: "reload" })).catch(() => {})));
    /* do not skipWaiting: the page asks the user before switching */
  })());
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== V) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener("message", e => {
  if (e.data && e.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  const sameOrigin = u.origin === self.location.origin;
  const cdn = /(^|\.)(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(u.hostname);
  if (!sameOrigin && !cdn) return;

  if (r.mode === "navigate") {
    e.respondWith((async () => {
      try {
        const fresh = await fetch(r);
        const c = await caches.open(V);
        c.put("index.html", fresh.clone());
        return fresh;
      } catch (err) {
        const c = await caches.open(V);
        return (await c.match("index.html")) || (await c.match("./")) || Response.error();
      }
    })());
    return;
  }

  e.respondWith((async () => {
    const c = await caches.open(V);
    const hit = await c.match(r);
    if (hit) {
      fetch(r).then(x => { if (x && (x.ok || x.type === "opaque")) c.put(r, x); }).catch(() => {});
      return hit;
    }
    try {
      const x = await fetch(r);
      if (x && (x.ok || x.type === "opaque")) c.put(r, x.clone());
      return x;
    } catch (err) {
      return hit || Response.error();
    }
  })());
});
