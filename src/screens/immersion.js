/* إنجليزي حقيقي: the old app's 32 real-life tasks, eight per level. Six of them show on the
   day, starting where the old immersion() started, cycling that level's eight. Marking one
   done is kept per day so it does not nag him about the same task twice. */
import { el, clear, toast, fmt } from '../ui.js';
import { dateKey } from '../stats.js';

let cache = null;
async function load() {
  if (cache) return cache;
  const res = await fetch('content/immersion.json');
  cache = await res.json();
  return cache;
}

const LEVELS = ['A1', 'A2', 'B1', 'B2'];

/* the old rule: six consecutive tasks starting at (day * 3) % 8 */
export function immersionFor(items, level, dayNumber) {
  const list = items[level] || items.A1 || [];
  if (!list.length) return [];
  const start = ((Number(dayNumber) || 1) * 3) % list.length;
  const out = [];
  for (let i = 0; i < 6; i += 1) out.push({ ...list[(start + i) % list.length], index: (start + i) % list.length });
  return out;
}

export function immersionScreen(ctx) {
  const host = el('div', { class: 'stack' });
  host.appendChild(el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start', onclick: () => ctx.go('#/today') }, ['→ النهارده']));
  const body = el('div', { class: 'stack' });
  host.appendChild(body);
  body.appendChild(el('div', { class: 'card' }, [el('p', { class: 'card-sub', text: 'بحمّل…' })]));

  load().then((data) => {
    clear(body);
    const items = (data && data.immerse && data.immerse.items) || {};
    const level = LEVELS.includes(ctx.state.level) ? ctx.state.level : 'A1';
    const day = ctx.course.days[Math.min(ctx.course.days.length - 1, ((ctx.state.pos && ctx.state.pos.day) || 1) - 1)];
    const tasks = immersionFor(items, level, day ? day.global : 1);
    const today = dateKey();
    const done = (ctx.state.immerse || {})[today] || [];

    body.appendChild(el('div', { class: 'stack' }, [
      el('p', { class: 'screen-title', text: 'إنجليزي حقيقي' }),
      el('p', { class: 'screen-sub', text: `مهام بره التطبيق على مستوى ${level}. ستة في اليوم، ومجموع وقتها ${fmt.n(tasks.reduce((sum, t) => sum + (Number(t.m) || 0), 0))} دقيقة.` })
    ]));

    tasks.forEach((task) => {
      const isDone = done.includes(task.index);
      body.appendChild(el('div', { class: 'card stack', style: 'gap: var(--s2)' }, [
        el('p', { style: 'font-size: var(--fs-small)', text: task.t }),
        el('div', { class: 'row-between' }, [
          el('span', { class: 'pill', text: `${fmt.n(task.m)} دقيقة` }),
          el('button', {
            class: 'btn' + (isDone ? '' : ' btn-primary'),
            onclick: () => {
              const store = ctx.state.immerse || (ctx.state.immerse = {});
              const list = store[today] || (store[today] = []);
              if (list.includes(task.index)) return;
              list.push(task.index);
              ctx.save();
              toast('اتسجلت، تمام');
              ctx.render();
            }
          }, [isDone ? 'عملتها' : 'عملتها'])
        ])
      ]));
    });

    body.appendChild(el('p', { class: 'card-sub', text: `${fmt.n(done.length)} من ${fmt.n(tasks.length)} مهام النهارده اتسجلت. المهام بتتغير كل يوم، فمش هتزهق من نفس الحاجة.` }));
  }).catch(() => {
    clear(body);
    body.appendChild(el('div', { class: 'card' }, [el('p', { class: 'card-sub', text: 'المهام مش محمّلة.' })]));
  });
  return host;
}
