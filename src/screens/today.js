import { el, icon } from '../ui.js';
import { tasksFor, isDone, dayDone, currentDay } from '../plan.js';
import { dueCards } from '../srs.js';
import { fmt, ratio } from '../ui.js';
import { challenges, recommendations } from '../challenges.js';

export function todayScreen(ctx) {
  const { state, course } = ctx;
  const day = currentDay(state, course);
  const week = course.weeks[day.week - 1];
  const due = dueCards(state, course).length;
  const { done, total } = dayDone(state, day, course);
  const goal = state.goal || 15;
  const xpToday = state.days[new Date().toISOString().slice(0, 10)] || 0;
  const streak = streakOf(state.days);

  const plan = tasksFor(day, course, state.onb);
  const startTask = plan.find((t) => !isDone(state, day, t.id)) || plan[0];
  const atEnd = day.global >= course.days.length;
  const finished = atEnd && done === total;

  if (finished) {
    return [
      el('div', { class: 'card stack', style: 'text-align:center' }, [
        el('p', { class: 'screen-title', text: 'خلصت المنهج كله' }),
        el('p', { class: 'card-sub', text: `آخر يوم في الخطة، اليوم ${fmt.n(course.days.length)}. ${fmt.n(state.xp)} نقطة و${fmt.n(streak)} يوم ورا يوم.` }),
        el('p', { class: 'card-sub', text: 'اللي بعده: راجع كلماتك من اتمرن، واكتب في دفترك كل يوم عشان اللي اتعلمته ما يطيرش.' }),
        el('div', { class: 'stack', style: 'margin-top: var(--s4)' }, [
          el('button', { class: 'btn btn-primary btn-block', onclick: () => ctx.go('#/drill') }, ['راجع كلماتك']),
          el('button', { class: 'btn btn-block', onclick: () => ctx.go('#/notebook') }, ['افتح دفتر جملّي'])
        ])
      ]),
      el('div', { class: 'stat-grid' }, [
        el('div', { class: 'stat' }, [el('b', { text: fmt.n(streak) }), el('small', { text: 'يوم ورا يوم' })]),
        el('div', { class: 'stat' }, [el('b', { text: fmt.n(state.xp) }), el('small', { text: 'نقطة' })]),
        el('div', { class: 'stat' }, [el('b', { text: fmt.n(Object.keys(state.srs).length) }), el('small', { text: 'كلمة في جدولك' })])
      ])
    ];
  }

  const setupBanner = (state.onb && state.onb.done) ? null : el('div', { class: 'card stack' }, [
    el('p', { class: 'card-title', text: 'ظبط خطتك الأول' }),
    el('p', { class: 'card-sub', text: 'خمس أسئلة صغيرة: هدفك، وقتك في اليوم، وإيه أصعب حاجة عندك. خطة النهارده بعدها بتتظبط على إجاباتك.' }),
    el('button', { class: 'btn btn-primary btn-block', onclick: () => ctx.go('#/onb') }, ['ظبط خطتك (دقيقة)'])
  ]);

  const ch = challenges(state, course);
  const tips = recommendations(state, course);

  /* the challenges are a summary row that opens, not a wall: they are the second thing he
     looks at, never the first */
  const chList = el('div', { class: 'stack', style: 'display: none; gap: var(--s2)' }, ch.map((c) => el('div', { class: 'row-between', style: 'gap: var(--s2); align-items: flex-start' }, [
    el('span', { class: 'card-sub', text: c.ar }),
    c.done ? el('span', { class: 'pill good', text: 'تم' }) : el('span', { class: 'pill' }, [ratio(c.have, c.need)])
  ])));
  const chToggle = el('button', { class: 'btn btn-block' }, ['شوف التحديات']);
  chToggle.addEventListener('click', () => {
    const open = chList.style.display !== 'none';
    chList.style.display = open ? 'none' : 'flex';
    chToggle.textContent = open ? 'شوف التحديات' : 'اخفيهم';
  });

  return [
    ...(setupBanner ? [setupBanner] : []),

    /* one obvious thing to do today, before any number */
    el('div', { class: 'card stack' }, [
      el('p', { class: 'screen-sub', text: `اليوم ${fmt.n(day.global)} من ${fmt.n(course.days.length)} · الأسبوع ${fmt.n(day.week)}` }),
      el('p', { class: 'screen-title', text: isDone(state, day, startTask.id) ? `راجع: ${startTask.title}` : startTask.title }),
      el('p', { class: 'card-sub', text: startTask.sub }),
      el('button', {
        class: 'btn btn-primary btn-block',
        style: 'margin-top: var(--s3)',
        onclick: () => ctx.go(`#/session/${startTask.kind}/w${day.week}d${day.n}`)
      }, [isDone(state, day, startTask.id) ? 'راجعها تاني' : 'ابدأ دلوقتي']),
      el('div', { class: 'meter', style: 'margin-top: var(--s4)' }, [
        el('i', { style: `width: ${fmt.pct(done, total)}%` })
      ]),
      el('div', { class: 'row-between', style: 'margin-top: var(--s2)' }, [
        el('span', { class: 'card-sub', text: `${fmt.n(done)} من ${fmt.n(total)} مهام النهارده` }),
        el('button', { class: 'btn btn-ghost', onclick: () => ctx.go('#/learn') }, ['الخطة كلها'])
      ])
    ]),

    due > 0 ? el('div', { class: 'card' }, [
      el('div', { class: 'row-between' }, [
        el('div', { class: 'stack' }, [
          el('p', { class: 'card-title', text: 'مراجعة مستنية' }),
          el('p', { class: 'card-sub', text: `${fmt.n(due)} كلمة وصل معادها. المراجعة هي اللي بتخلي الكلمة تثبت.` })
        ]),
        el('button', { class: 'btn btn-primary', onclick: () => ctx.go('#/session/review') }, ['راجع'])
      ])
    ]) : null,

    el('div', { class: 'card' }, [
      el('div', { class: 'section-h', style: 'margin-bottom: var(--s2)' }, [
        el('h2', { text: 'مهام النهارده' }),
        el('button', { text: 'الخطة كلها', onclick: () => ctx.go('#/learn') })
      ]),
      el('div', { class: 'rows' }, plan.map((task, i) => el('button', {
        class: 'rowitem',
        onclick: () => ctx.go(`#/session/${task.kind}/w${day.week}d${day.n}`)
      }, [
        el('span', { class: 'rowitem-n' + (isDone(state, day, task.id) ? ' done' : ''), }, isDone(state, day, task.id) ? [icon('check', 16)] : [fmt.n(i + 1)]),
        el('span', { class: 'rowitem-main' }, [
          el('b', { text: task.title }),
          el('small', { text: task.sub })
        ]),
        el('span', { class: 'pill', text: isDone(state, day, task.id) ? 'خلصت' : 'ابدأ' })
      ])))
    ]),

    el('div', { class: 'card stack' }, [
      el('div', { class: 'row-between' }, [
        el('p', { class: 'card-title', text: 'تحديات' }),
        el('span', { class: 'pill', text: `${fmt.n(ch.filter((c) => c.done).length)} من ${fmt.n(ch.length)}` })
      ]),
      chToggle,
      chList
    ]),

    el('div', { class: 'card stack' }, [
      el('p', { class: 'card-title', text: 'ليه النهارده كده' }),
      ...tips.map((line) => el('p', { class: 'card-sub', text: line }))
    ]),

    el('div', { class: 'stat-grid' }, [
      el('div', { class: 'stat' }, [el('b', { text: fmt.n(streak) }), el('small', { text: 'يوم ورا يوم' })]),
      el('div', { class: 'stat' }, [el('b', { text: fmt.n(state.xp) }), el('small', { text: 'نقطة' })]),
      el('div', { class: 'stat' }, [el('b', { text: fmt.n(due) }), el('small', { text: 'مستنية مراجعة' })])
    ]),

    el('div', { class: 'card card-tight' }, [
      el('div', { class: 'row-between' }, [
        el('div', { class: 'stack' }, [
          el('p', { class: 'card-title', text: 'دفتر جملّي' }),
          el('p', { class: 'card-sub', text: notebookSub(state) })
        ]),
        el('button', { class: 'btn', onclick: () => ctx.go('#/notebook') }, ['افتح'])
      ])
    ])
  ];
}

function notebookSub(state) {
  const cards = state.notebook || [];
  const due = cards.filter((c) => (c.dueAt || 0) <= Date.now()).length;
  if (!cards.length) return 'اكتب أول جملة بكلامك إنت';
  return due ? `${fmt.n(due)} جملة مستنية مراجعة من ${fmt.n(cards.length)}` : `${fmt.n(cards.length)} جملة محفوظة`;
}

export function streakOf(days) {
  let n = 0;
  const d = new Date();
  for (;;) {
    const key = d.toISOString().slice(0, 10);
    if ((days[key] || 0) > 0) { n++; d.setDate(d.getDate() - 1); } else break;
  }
  return n;
}
