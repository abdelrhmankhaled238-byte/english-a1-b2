/* Offline support. The shell and the whole course are precached on install; audio is cached
   the first time it is played, so a lesson he has heard keeps working with no network. */
const VERSION = 'b92-202612141757';
const SHELL = 'shell-' + VERSION;
const AUDIO = 'audio-v1';
const ASSETS = [
  './',
  'index.html',
  'manifest.json',
  'icon-192.png',
  'icon-512.png',
  'styles/tokens.css?v=202612141757',
  'styles/app.css?v=202612141757',
  'content/weeks.json',
  'content/audio-index.json',
  'content/extras.json',
  'content/extra.json',
  'content/checkpoints.json',
  'content/career/index.json',
  'content/career/scenes.json',
  'content/career/exam.json',
  'src/career.js',
  'src/scene-view.js',
  'src/screens/career.js',
  'content/immersion.json',
  'src/main.js',
  'content/units/cc01.json',
  'content/units/cc02.json',
  'content/units/cc03.json',
  'content/units/cc04.json',
  'content/units/cc05.json',
  'content/units/cc06.json',
  'content/units/cc07.json',
  'content/units/cc08.json',
  'content/units/cc09.json',
  'content/units/cc10.json',
  'content/units/cc11.json',
  'content/units/cc12.json',
  'content/units/cc13.json',
  'content/units/cc14.json',
  'content/units/cc15.json',
  'content/units/cc16.json',
  'content/units/cc17.json',
  'content/units/cc18.json',
  'content/units/cs01.json',
  'content/units/cs02.json',
  'content/units/cs03.json',
  'content/units/cs04.json',
  'content/units/cs05.json',
  'content/units/cs06.json',
  'content/units/cs07.json',
  'content/units/cs08.json',
  'content/units/cs09.json',
  'content/units/cs10.json',
  'content/units/cs11.json',
  'content/units/cs12.json',
  'content/units/cs13.json',
  'content/units/sv01.json',
  'content/units/sv02.json',
  'content/units/sv03.json',
  'content/units/sv04.json',
  'content/units/sv05.json',
  'content/units/sv06.json',
  'content/units/sv07.json',
  'content/units/sv08.json',
  'content/units/sv09.json',
  'content/units/sv10.json',
  'content/units/sv11.json',
  'content/units/sv12.json',
  'content/units/ci01.json',
  'content/units/ci02.json',
  'content/units/ci03.json',
  'content/units/ci04.json',
  'content/units/ci05.json',
  'content/units/ci06.json',
  'content/units/ci07.json',
  'content/units/ci08.json',
  'content/units/ci09.json',
  'content/units/ci10.json',
  'content/units/ci11.json',
  'content/units/ci12.json',
  'content/units/ci13.json',
  'content/units/ci14.json',
  'content/units/ci15.json',
  'content/units/ci16.json',
  'content/units/ci17.json',
  'content/units/ci18.json',
  'src/store.js',
  'src/srs.js',
  'src/units.js',
  'src/stats.js',
  'src/milestones.js',
  'src/challenges.js',
  'src/screens/milestones.js',
  'src/screens/drills.js',
  'src/screens/lessons.js',
  'src/screens/diary.js',
  'src/screens/immersion.js',
  'src/screens/welcome.js',
  'src/feedback.js',
  'src/screens/unit.js',
  'src/screens/video.js',
  'src/speech-practice.js',
  'src/screens/review.js',
  'src/videos.js',
  'content/videos/index.json',
  'content/videos/v-w1u1.json',
  'content/videos/v-w1u2.json',
  'content/videos/v-w1u3.json',
  'content/videos/v-w1u4.json',
  'content/videos/v-w1u5.json',
  'content/videos/v-w1u6.json',
  'content/videos/v-w1u7.json',
  'content/videos/v-w2u1.json',
  'content/videos/v-w2u2.json',
  'content/videos/v-w2u3.json',
  'content/videos/v-w2u4.json',
  'content/videos/v-w2u5.json',
  'content/videos/v-w2u6.json',
  'content/videos/v-w2u7.json',
  'content/videos/v-w3u1.json',
  'content/videos/v-w3u2.json',
  'content/videos/v-w3u3.json',
  'content/videos/v-w3u4.json',
  'content/videos/v-w3u5.json',
  'content/videos/v-w3u6.json',
  'content/videos/v-w3u7.json',
  'content/videos/v-w4u1.json',
  'content/videos/v-w4u2.json',
  'content/videos/v-w4u3.json',
  'content/videos/v-w4u4.json',
  'content/videos/v-w4u5.json',
  'content/videos/v-w4u6.json',
  'content/videos/v-w4u7.json',
  'content/videos/v-w5u1.json',
  'content/videos/v-w5u2.json',
  'content/videos/v-w5u3.json',
  'content/videos/v-w5u4.json',
  'content/videos/v-w5u5.json',
  'content/videos/v-w5u6.json',
  'content/videos/v-w5u7.json',
  'content/videos/v-w6u1.json',
  'content/videos/v-w6u2.json',
  'content/videos/v-w6u3.json',
  'content/videos/v-w6u4.json',
  'content/videos/v-w6u5.json',
  'content/videos/v-w6u6.json',
  'content/videos/v-w6u7.json',
  'content/videos/v-w7u1.json',
  'content/videos/v-w7u2.json',
  'content/videos/v-w7u3.json',
  'content/videos/v-w7u4.json',
  'content/videos/v-w7u5.json',
  'content/videos/v-w7u6.json',
  'content/videos/v-w7u7.json',
  'content/videos/v-w8u1.json',
  'content/videos/v-w8u2.json',
  'content/videos/v-w8u3.json',
  'content/videos/v-w8u4.json',
  'content/videos/v-w8u5.json',
  'content/videos/v-w8u6.json',
  'content/videos/v-w8u7.json',
  'content/videos/v-w9u1.json',
  'content/videos/v-w9u2.json',
  'content/videos/v-w9u3.json',
  'content/videos/v-w9u4.json',
  'content/videos/v-w9u5.json',
  'content/videos/v-w9u6.json',
  'content/videos/v-w9u7.json',
  'content/videos/v-w10u1.json',
  'content/videos/v-w11u1.json',
  'content/videos/v-w12u1.json',
  'content/units/w1u1.json',
  'content/units/w9u7.json',
  'content/units/w9u6.json',
  'content/units/w9u5.json',
  'content/units/w9u4.json',
  'content/units/w9u3.json',
  'content/units/w9u2.json',
  'content/units/w9u1.json',
  'content/units/w8u7.json',
  'content/units/w8u6.json',
  'content/units/w8u5.json',
  'content/units/w8u4.json',
  'content/units/w8u3.json',
  'content/units/w8u2.json',
  'content/units/w8u1.json',
  'content/units/w7u7.json',
  'content/units/w7u6.json',
  'content/units/w7u5.json',
  'content/units/w7u4.json',
  'content/units/w7u3.json',
  'content/units/w7u2.json',
  'content/units/w7u1.json',
  'content/units/w6u7.json',
  'content/units/w6u6.json',
  'content/units/w6u5.json',
  'content/units/w6u4.json',
  'content/units/w6u3.json',
  'content/units/w6u2.json',
  'content/units/w6u1.json',
  'content/units/w5u7.json',
  'content/units/w5u6.json',
  'content/units/w5u5.json',
  'content/units/w5u4.json',
  'content/units/w5u3.json',
  'content/units/w5u2.json',
  'content/units/w5u1.json',
  'content/units/w4u7.json',
  'content/units/w4u6.json',
  'content/units/w4u5.json',
  'content/units/w4u4.json',
  'content/units/w4u3.json',
  'content/units/w4u2.json',
  'content/units/w4u1.json',
  'content/units/w3u7.json',
  'content/units/w3u6.json',
  'content/units/w3u5.json',
  'content/units/w3u4.json',
  'content/units/w3u3.json',
  'content/units/w3u2.json',
  'content/units/w3u1.json',
  'content/units/w2u7.json',
  'content/units/w2u6.json',
  'content/units/w2u5.json',
  'content/units/w2u4.json',
  'content/units/w2u3.json',
  'content/units/w2u2.json',
  'content/units/w2u1.json',
  'content/units/w1u7.json',
  'content/units/w1u6.json',
  'content/units/w1u5.json',
  'content/units/w1u3.json',
  'content/units/w1u2.json',
  'content/units/w1u4.json',
  'content/units/w10u1.json',
  'content/units/w11u1.json',
  'content/units/w12u1.json',
  'src/data.js',
  'src/plan.js',
  'src/audio.js',
  'src/chant.js',
  'src/ui.js',
  'src/screens/today.js',
  'src/screens/learn.js',
  'src/screens/session.js',
  'src/screens/notebook.js',
  'src/screens/drill.js',
  'src/screens/progress.js',
  'src/screens/account.js',
  'src/screens/chant.js',
  'src/screens/stories.js',
  'src/screens/words.js',
  'src/screens/onboard.js',
  'src/screens/weektests.js',
  'src/screens/checkpoints.js',
  'src/screens/scenarios.js',
  'src/speech.js',
  'src/screens/tasks.js',
  'src/screens/extra.js'
];

self.addEventListener('install', (event) => {
  /* One entry at a time: cache.addAll is all-or-nothing, and a single 404 would fail every future
     install, which is how an installed app gets stuck on an old shell forever. */
  event.waitUntil(
    caches.open(SHELL)
      .then((cache) => Promise.all(ASSETS.map((path) => cache.add(path).catch(() => null))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== SHELL && k !== AUDIO).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== location.origin) return;

  if (url.pathname.includes('/assets/a/') && url.pathname.endsWith('.mp3')) {
    event.respondWith(
      caches.open(AUDIO).then((cache) => cache.match(request).then((hit) => {
        if (hit) return hit;
        return fetch(request).then((response) => {
          if (response.ok) cache.put(request, response.clone());
          return response;
        }).catch(() => new Response('', { status: 504 }));
      }))
    );
    return;
  }

  const code = /\.(?:js|css|html|json)$/.test(url.pathname) || url.pathname.endsWith('/');
  event.respondWith(code ? networkFirst(request) : staleWhileRevalidate(request));
});

/* Code goes to the network first, so a deploy lands on the next load; the cache is the
   offline fallback. Data files and images stay cache-first and refresh in the background. */
function networkFirst(request) {
  /* cache:'reload' so a deploy lands on the next load instead of waiting out the HTTP cache */
  return fetch(request, { cache: 'reload' }).then((response) => {
    if (response && response.ok) caches.open(SHELL).then((cache) => cache.put(request, response.clone()));
    return response;
  }).catch(() => caches.match(request).then((hit) => hit || caches.match('index.html')));
}

function staleWhileRevalidate(request) {
  return caches.match(request).then((hit) => {
    const fresh = fetch(request).then((response) => {
      if (response && response.ok) caches.open(SHELL).then((cache) => cache.put(request, response.clone()));
      return response;
    }).catch(() => null);
    return hit || fresh.then((r) => r || new Response('', { status: 504 }));
  });
}
