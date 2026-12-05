// Offline copy of the wine list.
// - wines.json: network first (edits show up right away), the last copy we saw when offline.
// - App shell: served from the cache, refreshed in the background. Bump VERSION whenever a
//   shell file changes so old caches are dropped.
const VERSION = "v3";
const SHELL = `shell-${VERSION}`, DATA = "data", FONTS = "fonts";
const SHELL_FILES = ["./", "index.html", "rack.html", "manifest.webmanifest", "icon.svg", "icon-180.png", "icon-192.png", "icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(SHELL_FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith("shell-") && k !== SHELL).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET") return;                      // e.g. the HEAD for "as of": straight to the network

  if (url.origin === location.origin && url.pathname.endsWith("/wines.json")) {
    e.respondWith(fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(DATA).then(c => c.put("wines.json", copy)); }
      return res;
    }).catch(() => caches.open(DATA).then(c => c.match("wines.json")).then(r => r || Response.error())));
    return;
  }

  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    e.respondWith(caches.open(FONTS).then(c => c.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok || res.type === "opaque") c.put(req, res.clone());
      return res;
    }))));
    return;
  }

  if (url.origin !== location.origin) return;            // GitHub API etc.: not ours to cache

  e.respondWith(caches.open(SHELL).then(async c => {
    const key = req.mode === "navigate" ? new URL(url.pathname, url) : req;
    const hit = await c.match(key, { ignoreSearch: true });
    const fresh = fetch(req).then(res => { if (res.ok) c.put(key, res.clone()); return res; });
    if (hit) { e.waitUntil(fresh.catch(() => {})); return hit; }
    return fresh;
  }));
});
