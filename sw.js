// Lets the app open with no signal. Always tries the network first, so a new
// deploy shows up right away; the saved copy is only a fallback.
// Party data is never handled here: /api/items goes straight to the network and
// app.js keeps the last synced copy itself.
const CACHE = 'party-v1', SHELL = ['/', '/app.js', '/style.css', '/icon.svg', '/manifest.webmanifest'];
const MEDIA = 'party-media-v1'; // photos and fonts never change, so saved copies are used first

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => ![CACHE, MEDIA].includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim())));

const save = async (name, key, res) => { try { await (await caches.open(name)).put(key, res); } catch {} };

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  const photo = u.origin === location.origin && u.pathname === '/api/photo';
  if (photo || ['fonts.googleapis.com', 'fonts.gstatic.com'].includes(u.hostname)) {
    e.respondWith(caches.match(r.url).then(hit => hit || fetch(r).then(res => {
      if (res.ok || res.type === 'opaque') e.waitUntil(save(MEDIA, r.url, res.clone()));
      return res;
    })));
    return;
  }
  if (u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  const key = r.mode === 'navigate' ? '/' : u.pathname;
  e.respondWith((async () => {
    const net = fetch(r, { cache: 'no-cache' }).then(res => { if (res.ok) e.waitUntil(save(CACHE, key, res.clone())); return res; });
    const hit = await caches.match(key);
    if (!hit) return net;
    // With a saved copy, don't keep someone on a weak signal waiting
    return Promise.race([net.catch(() => hit), new Promise(ok => setTimeout(() => ok(hit), 4000))]);
  })());
});
