/* Offline support for the English A1-B2 app (GitHub Pages). v2 */
const VERSION = 'v2g-2026-12-12';
const CACHE = 'a1b2-' + VERSION;
const AUDIO = 'a1b2-audio-v1';
const BASE = '/english-a1-b2/';
const PRECACHE = [
  BASE,
  BASE + 'index.html',
  BASE + 'assets/index-DaDQvUhr.js',
  BASE + 'assets/index-Vybz4NmZ.css',
  BASE + 'patch.css',
  BASE + 'patch.js',
  BASE + 'manifest.json',
  BASE + 'icon-192.png',
  BASE + 'icon-512.png',
  BASE + 'icon-maskable-512.png',
  BASE + 'assets/a/index.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    for (const u of PRECACHE) {
      try { await cache.add(new Request(u, { cache: 'reload' })) } catch (e) {}
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys.filter((k) => k.indexOf('a1b2-') === 0 && k !== CACHE && k !== AUDIO).map((k) => caches.delete(k))
    );
    await self.clients.claim();
  })());
});

let warmVoice = null, warming = false;

async function warm(voice) {
  if (warming && warmVoice === voice) return;
  warmVoice = voice;
  warming = true;
  try {
    const cache = await caches.open(AUDIO);
    let idx = null;
    try {
      const r = await fetch(BASE + 'assets/a/index.json', { cache: 'no-cache' });
      if (r && r.ok) idx = await r.json();
    } catch (e) {}
    const files = (idx && idx.files && idx.files[voice]) || [];
    let i = 0;
    const worker = async () => {
      while (i < files.length) {
        const h = files[i++];
        const url = BASE + 'assets/a/' + voice + '/' + h + '.mp3';
        try {
          if (await cache.match(url)) continue;
          const res = await fetch(url);
          if (res && res.ok) await cache.put(url, res.clone());
        } catch (e) {}
      }
    };
    await Promise.all([worker(), worker(), worker()]);
  } catch (e) {}
  warming = false;
}

self.addEventListener('message', (event) => {
  const d = event.data || {};
  if (d.type === 'b2warm' && d.voice) event.waitUntil(warm(String(d.voice)));
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Shipped neural audio: cache first, fill from network, keep for offline.
  if (url.pathname.indexOf(BASE + 'assets/a/') === 0) {
    event.respondWith((async () => {
      const cache = await caches.open(AUDIO);
      const hit = await cache.match(req);
      if (hit) return hit;
      try {
        const res = await fetch(req);
        if (res && res.ok) cache.put(req, res.clone());
        return res;
      } catch (err) {
        return new Response('', { status: 504, statusText: 'offline' });
      }
    })());
    return;
  }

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
