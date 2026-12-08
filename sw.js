/* Offline support for the English A1-B2 app (GitHub Pages). */
const VERSION = 'v1-2026-12-08';
const CACHE = 'a1b2-' + VERSION;
const BASE = '/english-a1-b2/';
const PRECACHE = [
  BASE,
  BASE + 'index.html',
  BASE + 'assets/index-DaDQvUhr.js',
  BASE + 'assets/index-Vybz4NmZ.css',
  BASE + 'manifest.json',
  BASE + 'icon-192.png',
  BASE + 'icon-512.png',
  BASE + 'icon-maskable-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(PRECACHE.map((u) => new Request(u, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys.filter((k) => k.indexOf('a1b2-') === 0 && k !== CACHE).map((k) => caches.delete(k))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Page loads: serve the cached shell immediately, refresh it when online.
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(BASE + 'index.html');
      const network = fetch(req).then((res) => {
        if (res && res.ok) cache.put(BASE + 'index.html', res.clone());
        return res;
      }).catch(() => null);
      return cached || (await network) || new Response('', { status: 504, statusText: 'offline' });
    })());
    return;
  }

  // Assets: cache first, then network, and keep the cache warm.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req);
    if (hit) {
      fetch(req).then((res) => { if (res && res.ok) cache.put(req, res.clone()); }).catch(() => {});
      return hit;
    }
    try {
      const res = await fetch(req);
      if (res && res.ok) cache.put(req, res.clone());
      return res;
    } catch (err) {
      const shell = await cache.match(BASE + 'index.html');
      return shell || new Response('', { status: 504, statusText: 'offline' });
    }
  })());
});
