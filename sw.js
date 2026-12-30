// Service worker Bibliothèque : réseau d'abord, cache en secours hors-ligne.
// Mise à jour proposée par bandeau ; activation uniquement au clic « Mettre à jour ».
const CACHE = "bibliotheque-2026-12-30.14";
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(
    ["./", "index.html", "manifest.webmanifest", "icon.svg", "icon-180.png", "icon-192.png", "icon-512.png"].map(u => c.add(new Request(u, {cache: "reload"})))
  )));
});
self.addEventListener("message", e => {
  if (e.data && e.data.type === "SKIP_WAITING") self.skipWaiting();
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return;
  const nav = e.request.mode === "navigate" || u.pathname.endsWith("/index.html") || u.pathname.endsWith("/");
  e.respondWith(
    fetch(e.request, nav ? {cache: "no-store"} : undefined).then(r => {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
      return r;
    }).catch(() => caches.match(e.request, {ignoreSearch: true}))
  );
});
