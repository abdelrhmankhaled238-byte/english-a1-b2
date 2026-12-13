/* صفحة التطبيق: the front page. It is a layer in front of the app, not a screen inside it,
   so it gets no header and no tab bar, and one clear action. A visitor with no progress sees
   it first; anyone who already has progress goes straight to النهارده and only sees this page
   when he opens it himself from حسابي.

   Every line on it is a fact the app can back: 12 weeks of 7 days, 480 words that each have
   an example sentence and a recorded clip, 24 lessons, a test every week, and nothing leaves
   the phone. No numbers are invented and there are no reviews. */
import { el, icon } from '../ui.js';

const NAME = 'مسار';
const MARK = "<svg viewBox='0 0 48 48' width='30' height='30' fill='none' stroke='currentColor' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'><path d='M9 35h7a4 4 0 0 0 4-4V19a4 4 0 0 1 4-4h11'/><circle cx='9' cy='35' r='2.6'/><circle cx='37' cy='15' r='2.6'/></svg>";

const POINTS = [
  { icon: 'calendar', t: 'خطة 84 يوم', s: '12 أسبوع، 15 دقيقة في اليوم' },
  { icon: 'book', t: '480 كلمة بصوت مسجّل', s: 'كل كلمة بترجمة وجملة، والاتنين بصوت' },
  { icon: 'mic', t: 'كلام وسمع', s: 'نطق بالمايك، ترديد، حوارات وقصص' },
  { icon: 'chart', t: 'اختبار كل أسبوع', s: 'وكل نقطة بتتحسب في تقدمك' }
];

const on = (value) => Boolean(value) && typeof value === 'object' && Object.keys(value).length > 0;

/* Saved work of any kind means the app is already his, so it must open on his day. */
export function hasProgress(state) {
  if (!state) return false;
  return Boolean(
    Number(state.xp) > 0
    || state.migratedAt
    || (state.onb && state.onb.done)
    || on(state.days)
    || on(state.srs)
    || on(state.progress && state.progress.done)
    || on(state.log)
  );
}

/* Where a cold open lands. The front page is a first-visit thing only: once he has pressed
   ابدأ, or already has progress, the app opens where he left off and never blocks. */
export function startRoute(state) {
  if (!state || state.welcomeSeen) return '#/today';
  return hasProgress(state) ? '#/today' : '#/welcome';
}

export function welcomeScreen(ctx) {
  const { state } = ctx;
  const returning = hasProgress(state);
  const host = el('section', { class: 'wl', dir: 'rtl' });

  /* a way out, only when there is somewhere to go back to */
  if (returning) {
    host.appendChild(el('button', {
      class: 'wl-back',
      onclick: () => ctx.go('#/today')
    }, ['← رجوع']));
  }

  const body = el('div', { class: 'wl-body' });
  body.appendChild(el('div', { class: 'wl-hero' }, [
    el('div', { class: 'wl-mark', html: MARK }),
    el('h1', { class: 'wl-name', text: NAME }),
    /* three short lines, each inside the tag's measure, so the level range never breaks across a
       line and the tagline reads as a plan plus a material range, not a promise */
    el('p', { class: 'wl-tag' }, [
      el('span', { text: 'خطة 12 أسبوع' }),
      el('br'),
      el('span', { text: '15 دقيقة في اليوم' }),
      el('br'),
      el('span', { text: 'مواد من A1 لـ B2' })
    ])
  ]));

  body.appendChild(el('div', { class: 'wl-tiles' }, POINTS.map((point) => el('div', { class: 'wl-tile' }, [
    el('span', { class: 'wl-ico' }, [icon(point.icon, 18)]),
    el('div', { class: 'wl-tile-main' }, [
      el('b', { text: point.t }),
      el('small', { text: point.s })
    ])
  ]))));
  host.appendChild(body);

  host.appendChild(el('p', {
    class: 'wl-note',
    text: 'شغال من غير نت. مفيش حساب ولا اشتراك، وتقدمك محفوظ على موبايلك.'
  }));

  const start = () => {
    state.welcomeSeen = true;
    ctx.save();
    /* a brand-new visitor sets his plan first; anyone who already did goes to his day */
    ctx.go(state.onb && state.onb.done ? '#/today' : '#/onb');
  };
  const resume = () => {
    state.welcomeSeen = true;
    ctx.save();
    ctx.go('#/today');
  };

  const actions = el('div', { class: 'wl-actions' }, [
    el('button', { class: 'btn btn-primary btn-block', onclick: start }, ['ابدأ'])
  ]);
  if (returning) {
    actions.appendChild(el('button', { class: 'btn btn-block', onclick: resume }, ['كمّل من حيث وقفت']));
  }
  host.appendChild(actions);

  return host;
}
