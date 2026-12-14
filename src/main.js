/* Boot, route and frame. Every screen is a function that returns nodes; this file owns
   the header, the tab bar and the hash router, and nothing else. */
import { load, save } from './store.js';
import { buildCourse } from './data.js';
import { applyLegacy } from './plan.js';
import { el, clear, fmt } from './ui.js';
import { loadIndex } from './audio.js';
import { todayScreen, streakOf } from './screens/today.js';
import { learnScreen, dayScreen } from './screens/learn.js';
import { drillScreen } from './screens/drill.js';
import { progressScreen, reportScreen } from './screens/progress.js';
import { accountScreen } from './screens/account.js';
import { notebookScreen } from './screens/notebook.js';
import { sessionScreen } from './screens/session.js';
import { chantScreen } from './screens/chant.js';
import { readingScreen, writingScreen, orderScreen } from './screens/tasks.js';
import { soundsScreen, levelScreen, realScreen } from './screens/extra.js';
import { storiesScreen } from './screens/stories.js';
import { wordsScreen } from './screens/words.js';
import { onboardScreen } from './screens/onboard.js';
import { weekTestScreen } from './screens/weektests.js';
import { checkpointScreen } from './screens/checkpoints.js';
import { extraHub, scenarioScreen, missionScreen } from './screens/scenarios.js';
import { milestonesScreen } from './screens/milestones.js';
import { clozeScreen, matchScreen, builderScreen } from './screens/drills.js';
import { lessonsScreen } from './screens/lessons.js';
import { diaryScreen } from './screens/diary.js';
import { immersionScreen } from './screens/immersion.js';
import { welcomeScreen, startRoute } from './screens/welcome.js';
import { unitScreen } from './screens/unit.js';
import { reviewScreen } from './screens/review.js';
import { careerRoute } from './screens/career.js';

const TABS = [
  { id: 'today', svg: "<svg viewBox='0 0 24 24' width='20' height='20' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round'><circle cx='12' cy='12' r='4'/><path d='M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19'/></svg>", label: 'النهارده', icon: '☀️', route: '#/today' },
  { id: 'learn', svg: "<svg viewBox='0 0 24 24' width='20' height='20' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5z'/><path d='M20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z'/></svg>", label: 'اتعلم', icon: '📚', route: '#/learn' },
  { id: 'drill', svg: "<svg viewBox='0 0 24 24' width='20' height='20' fill='none' stroke='currentColor' stroke-width='1.8'><circle cx='12' cy='12' r='9'/><circle cx='12' cy='12' r='4.5'/><circle cx='12' cy='12' r='1'/></svg>", label: 'اتمرن', icon: '🎯', route: '#/drill' },
  { id: 'progress', svg: "<svg viewBox='0 0 24 24' width='20' height='20' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M4 19h16'/><path d='M7 16V9M12 16V5M17 16v-5'/></svg>", label: 'تقدمي', icon: '📈', route: '#/progress' },
  { id: 'account', svg: "<svg viewBox='0 0 24 24' width='20' height='20' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round'><circle cx='12' cy='12' r='3'/><path d='M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1A1.7 1.7 0 0 0 9 19.4a1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z'/></svg>", label: 'حسابي', icon: '⚙️', route: '#/account' }
];

const root = document.getElementById('app');
let state = null;
let course = null;

const ctx = {
  get state() { return state; },
  get course() { return course; },
  save: () => save(state),
  go: (route) => { if (location.hash === route) render(); else location.hash = route; },
  render: () => render(),
  applyTheme: () => { document.documentElement.dataset.theme = state.theme === 'dark' ? 'dark' : 'light'; }
};

function parse() {
  const raw = (location.hash || '#/today').replace(/^#\/?/, '');
  const [head, ...rest] = raw.split('/').filter(Boolean);
  return { head: head || 'today', rest };
}

function screenFor({ head, rest }) {
  switch (head) {
    case 'learn': return learnScreen(ctx, rest);
    case 'day': return dayScreen(ctx, rest);
    case 'drill': return drillScreen(ctx);
    case 'progress': return progressScreen(ctx);
    case 'report': return reportScreen(ctx);
    case 'account': return accountScreen(ctx);
    case 'notebook': return notebookScreen(ctx);
    case 'session': return sessionScreen(ctx, rest);
    case 'chant': return chantScreen(ctx, rest);
    case 'reading': return readingScreen(ctx, rest);
    case 'writing': return writingScreen(ctx, rest);
    case 'order': return orderScreen(ctx, rest);
    case 'sounds': return soundsScreen(ctx, rest);
    case 'level': return levelScreen(ctx, rest);
    case 'real': return realScreen(ctx, rest);
    case 'stories': return storiesScreen(ctx, ['stories', ...rest]);
    case 'scenes': return storiesScreen(ctx, ['scenes', ...rest]);
    case 'songs': return storiesScreen(ctx, ['songs', ...rest]);
    case 'words': return wordsScreen(ctx);
    case 'onb': return onboardScreen(ctx);
    case 'weektest': return weekTestScreen(ctx, rest);
    case 'checkpoint': return checkpointScreen(ctx, rest);
    case 'scenarios': return extraHub(ctx, 'scenarios');
    case 'missions': return extraHub(ctx, 'missions');
    case 'scenario': return scenarioScreen(ctx, rest);
    case 'mission': return missionScreen(ctx, rest);
    case 'milestones': return milestonesScreen(ctx);
    case 'cloze': return clozeScreen(ctx);
    case 'match': return matchScreen(ctx);
    case 'builder': return builderScreen(ctx);
    case 'lessons': return lessonsScreen(ctx);
    case 'diary': return diaryScreen(ctx);
    case 'immersion': return immersionScreen(ctx);
    case 'welcome': return welcomeScreen(ctx);
    case 'unit': return unitScreen(ctx, rest);
    case 'video': return videoRoute(ctx, rest);
    case 'review': return reviewScreen(ctx);
    case 'career': return careerRoute(ctx, rest);
    default: return todayScreen(ctx);
  }
}

/* The video player is the biggest single screen module, and every other screen would pay for it on
   a cold start. It is loaded the first time a lesson is opened, not before. */
let videoModule = null;
function videoRoute(ctx, rest) {
  const host = el('div', { class: 'stack' }, [el('p', { class: 'card-sub', text: 'بحمّل الدرس…' })]);
  (videoModule ? Promise.resolve(videoModule) : import('./screens/video.js')).then((mod) => {
    videoModule = mod;
    clear(host);
    host.appendChild(mod.videoScreen(ctx, rest));
  }).catch((err) => {
    clear(host);
    host.appendChild(el('div', { class: 'card stack' }, [
      el('p', { class: 'card-title', text: 'الدرس مش عارف يفتح' }),
      el('p', { class: 'card-sub', text: 'محتاج نت مرة واحدة. جرّب تاني.' }),
      el('button', { class: 'btn', onclick: () => ctx.render(), text: 'جرّب تاني' })
    ]));
    console.warn('video module failed', err);
  });
  return host;
}

function tabFor(head) {
  if (head === 'day' || head === 'learn') return 'learn';
  if (['session', 'chant', 'reading', 'writing', 'order', 'sounds', 'level', 'real', 'stories', 'scenes', 'songs', 'words', 'notebook'].includes(head)) return 'drill';
  if (head === 'onb') return 'account';
  if (head === 'weektest') return 'learn';
  if (head === 'checkpoint') return 'learn';
  if (['scenarios', 'missions', 'scenario', 'mission'].includes(head)) return 'learn';
  if (head === 'milestones') return 'progress';
  if (head === 'report') return 'progress';
  if (['cloze', 'match', 'builder'].includes(head)) return 'drill';
  if (head === 'lessons') return 'learn';
  if (head === 'diary') return 'drill';
  if (head === 'immersion') return 'drill';
  if (head === 'welcome') return 'account';
  if (head === 'unit') return 'learn';
  if (head === 'career') return 'learn';
  return TABS.some((t) => t.id === head) ? head : 'today';
}

function header(activeTab) {
  const streak = streakOf(state.days);
  const xpToday = state.days[new Date().toISOString().slice(0, 10)] || 0;
  const titles = {
    today: ['النهارده', 'خطتك لليوم'],
    learn: ['اتعلم', 'المنهج كله'],
    drill: ['اتمرن', 'مراجعة وتمارين'],
    progress: ['تقدمي', 'اللي اتحسن'],
    report: ['تقرير الأسبوع', 'آخر 7 أيام'],
    account: ['حسابي', 'الإعدادات'],
    career: ['إنجليزي الشغل', 'الشغل بالإنجليزي']
  };
  const [title, sub] = titles[activeTab] || titles.today;
  return el('header', { class: 'top' }, [
    el('div', { class: 'top-title' }, [
      el('b', { text: title }),
      el('small', { text: sub })
    ]),
    el('div', { class: 'chips' }, [
      el('span', { class: 'chip' }, [el('b', { text: fmt.n(streak) }), ' يوم']),
      el('span', { class: 'chip' }, [el('b', { text: fmt.n(xpToday) }), ' نقطة النهارده'])
    ])
  ]);
}

function tabs(active) {
  return el('nav', { class: 'tabs', role: 'tablist' }, TABS.map((tab) => el('button', {
    class: 'tab' + (tab.id === active ? ' on' : ''),
    role: 'tab',
    'aria-selected': tab.id === active ? 'true' : 'false',
    onclick: () => ctx.go(tab.route)
  }, [
    el('span', { class: 'tab-i', 'aria-hidden': 'true', html: tab.svg }),
    el('span', { text: tab.label })
  ])));
}

function render() {
  const route = parse();
  const active = tabFor(route.head);
  clear(root);
  /* the front page is the app's face, not a tab: it stands alone, full screen */
  if (route.head === 'welcome') {
    root.classList.add('app-welcome');
    try {
      const node = screenFor(route);
      if (node) root.appendChild(node);
    } catch (err) {
      console.error(err);
      root.appendChild(el('div', { class: 'main' }, [el('div', { class: 'card' }, [
        el('p', { class: 'card-title', text: 'حصلت مشكلة في الشاشة دي' }),
        el('p', { class: 'card-sub', text: String(err && err.message || err) })
      ])]));
    }
    document.querySelectorAll('.toast').forEach((n) => n.remove());
    window.scrollTo({ top: 0 });
    return;
  }
  root.classList.remove('app-welcome');
  root.appendChild(header(route.head === 'report' ? 'report' : route.head === 'career' ? 'career' : active));
  const main = el('main', { class: 'main' });
  try {
    [].concat(screenFor(route)).forEach((node) => node && main.appendChild(node));
  } catch (err) {
    console.error(err);
    main.appendChild(el('div', { class: 'card' }, [
      el('p', { class: 'card-title', text: 'حصلت مشكلة في الشاشة دي' }),
      el('p', { class: 'card-sub', text: String(err && err.message || err) })
    ]));
  }
  root.appendChild(main);
  root.appendChild(tabs(active));
  /* a toast belongs to the screen that raised it */
  document.querySelectorAll('.toast').forEach((n) => n.remove());
  window.scrollTo({ top: 0 });
}

async function boot() {
  try {
    const res = await fetch('content/weeks.json');
    course = buildCourse(await res.json());
  } catch (err) {
    root.appendChild(el('div', { class: 'main' }, [el('div', { class: 'card' }, [
      el('p', { class: 'card-title', text: 'المنهج مش محمّل' }),
      el('p', { class: 'card-sub', text: 'افتح التطبيق تاني، ولو المشكلة فضلت قولّي.' })
    ])]));
    return;
  }
  state = load();
  if (applyLegacy(state, course)) save(state);
  if (!state.voice) state.voice = 'f';
  if (!state.goal) state.goal = 15;
  ctx.applyTheme();
  loadIndex();
  fetch('content/extra.json')
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => { if (data) { ctx.extra = data; if (Array.isArray(data.PLACEMENT)) ctx.placement = data.PLACEMENT; render(); } })
    .catch(() => {});
  if (!location.hash) location.replace(startRoute(state));
  window.addEventListener('hashchange', render);
  render();
}

boot();

/* Keeping an installed app on the current build.
   An installed PWA that was left suspended resumes without a navigation, so the browser never runs
   its own update check and the page keeps the shell it woke up with. Three things keep him current:
   1. an update check on boot and on every resume (visibilitychange), not only on a cold navigation;
   2. skipWaiting + clients.claim in the worker, with one reload when the new worker takes over;
   3. a visible «تحديث» button whenever the running build differs from the deployed sw.js, so a shell
      the automatic path cannot reach is still one tap from fixed, with no settings navigation. */
const BUILD = '202612141428';
const MIDWORK = ['#/video', '#/session', '#/unit', '#/review', '#/chant', '#/weektest'];

function updateButton() {
  if (document.getElementById('app-update')) return;
  const b = document.createElement('button');
  b.id = 'app-update';
  b.type = 'button';
  b.textContent = 'تحديث';
  b.setAttribute('aria-label', 'تحديث التطبيق لآخر نسخة');
  b.setAttribute('style', [
    'position:fixed', 'left:50%', 'transform:translateX(-50%)',
    'bottom:calc(env(safe-area-inset-bottom, 0px) + 74px)',
    'z-index:9999', 'border:0', 'cursor:pointer',
    'background:#0f5f52', 'color:#fff', 'font:inherit', 'font-size:15px', 'font-weight:600',
    'padding:10px 22px', 'border-radius:999px', 'box-shadow:0 6px 18px rgba(0,0,0,.22)'
  ].join(';'));
  b.addEventListener('click', () => {
    b.textContent = 'بيتحدّث…';
    b.disabled = true;
    const done = () => location.replace(location.pathname + '?u=' + Date.now() + (location.hash || ''));
    Promise.all([
      navigator.serviceWorker.getRegistrations()
        .then((regs) => Promise.all(regs.map((r) => r.unregister().catch(() => null))))
        .catch(() => null),
      (window.caches ? caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k)))).catch(() => null) : Promise.resolve(null))
    ]).then(done, done);
  });
  document.body.appendChild(b);
}

/* The worker's bytes carry its version, so the deployed file is the authority on what is current. */
function checkBuild() {
  fetch('sw.js', { cache: 'no-store' })
    .then((r) => (r.ok ? r.text() : null))
    .then((text) => {
      const m = text && text.match(/const VERSION = '([^']+)'/);
      if (!m) return;
      if (!m[1].endsWith(BUILD)) updateButton();
    })
    .catch(() => {});
}

if ('serviceWorker' in navigator) {
  let reg = null;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' })
      .then((r) => { reg = r; r.update().catch(() => {}); })
      .catch(() => {});
    checkBuild();
  });
  /* A suspended app resumes without navigating, which is exactly the case that left him on the old
     shell: check on every resume instead of waiting for a cold open. */
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    if (reg) reg.update().catch(() => {});
    checkBuild();
  });
  /* A new worker taking over means new code is live. Reload once so it is used, but never in the
     middle of a lesson or a session: there the build is re-checked and the button offered instead of
     pulling the screen out from under him. A page that had no controller when it loaded (first
     install, or right after a manual update) has nothing to refresh, so it is left alone. */
  const hadController = !!navigator.serviceWorker.controller;
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloaded || !hadController) return;
    reloaded = true;
    if (MIDWORK.some((h) => location.hash.startsWith(h))) { checkBuild(); return; }
    location.reload();
  });
}
