/* Premier Shift — mode hors ligne.
   - La page (index.html) : réseau d'abord, pour toujours avoir la dernière version ; copie de secours si pas de réseau.
   - Photos, miniatures, icônes : copie locale tout de suite, mise à jour en arrière-plan.
   - Vidéos : gardées sur le téléphone après la première lecture (lecture par morceaux gérée ici, nécessaire sur iPhone).
   Si tu remplaces une vidéo ou une photo SANS changer son nom, augmente le numéro de CACHE ci-dessous. */
const CACHE = "premier-shift-1";
const pending = new Set();

self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(["./", "./index.html"])).catch(() => {}));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith(".mp4")) { e.respondWith(video(req, url)); return; }
  if (req.mode === "navigate" || url.pathname.endsWith(".html") || url.pathname.endsWith("/")) { e.respondWith(networkFirst(req)); return; }
  e.respondWith(staleWhileRevalidate(req));
});

async function networkFirst(req) {
  const cache = await caches.open(CACHE);
  try {
    const res = await fetch(req);
    if (res.ok) cache.put(req, res.clone());
    return res;
  } catch (err) {
    return (await cache.match(req)) || (await cache.match("./index.html")) || Response.error();
  }
}

async function staleWhileRevalidate(req) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req);
  const update = fetch(req).then(res => { if (res.ok) cache.put(req, res.clone()); return res; }).catch(() => null);
  return hit || (await update) || Response.error();
}

async function video(req, url) {
  const cache = await caches.open(CACHE);
  const key = url.pathname;
  const full = await cache.match(key);
  if (!full) {
    /* Pas encore sur le téléphone : on lit depuis le réseau et on garde une copie complète en arrière-plan (une seule fois) */
    if (!pending.has(key)) {
      pending.add(key);
      fetch(key).then(res => (res.ok && res.status === 200) ? cache.put(key, res) : null).catch(() => {}).finally(() => pending.delete(key));
    }
    /* Réponse reconstruite, comme les extraits lus depuis le téléphone : le lecteur vidéo refuse de mélanger les deux sortes */
    const res = await fetch(req);
    return new Response(res.body, {status: res.status, statusText: res.statusText, headers: res.headers});
  }
  const range = req.headers.get("range");
  if (!range) return full;
  const buf = await full.arrayBuffer();
  const m = /bytes=(\d*)-(\d*)/.exec(range) || [];
  let start = m[1] ? parseInt(m[1], 10) : 0;
  let end = m[2] ? parseInt(m[2], 10) : buf.byteLength - 1;
  if (!m[1] && m[2]) { start = buf.byteLength - parseInt(m[2], 10); end = buf.byteLength - 1; }
  end = Math.min(end, buf.byteLength - 1);
  return new Response(buf.slice(start, end + 1), {
    status: 206,
    headers: {
      "Content-Type": "video/mp4",
      "Content-Range": `bytes ${start}-${end}/${buf.byteLength}`,
      "Content-Length": String(end - start + 1),
      "Accept-Ranges": "bytes"
    }
  });
}
