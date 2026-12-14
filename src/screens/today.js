import { el, icon } from '../ui.js';
import { tasksFor, isDone, dayDone, currentDay } from '../plan.js';
import { dueCards } from '../srs.js';
import { dueObjectives } from './review.js';
import { VIDEOS } from '../videos.js';
import { fmt, ratio } from '../ui.js';
import { challenges, recommendations } from '../challenges.js';
import { weeklyReport } from '../stats.js';
import { unitForDay } from '../units.js';


export function todayScreen(ctx) {
  const { state, course } = ctx;
  const day = currentDay(state, course);
  const week = course.weeks[day.week - 1];
  const due = dueCards(state, course).length;
  const { done, total } = dayDone(state, day, course);
  const goal = state.goal || 15;
  const xpToday = state.days[new Date().toISOString().slice(0, 10)] || 0;
  const streak = streakOf(state.days);

  const plan = tasksFor(day, course, state.onb, state);
  /* one optional step from the career section, only once he has started a track */
  if (state.careerNext && state.careerNext.route) {
    plan.push({
      id: 'career',
      kind: 'career',
      optional: true,
      title: state.careerNext.label,
      sub: `إنجليزي الشغل · ${state.careerNext.trackAr}`,
      route: state.careerNext.route
    });
  }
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

  /* The skills he earned in a lesson come back here on their own day. Quiet when nothing is due:
     no empty card, no placeholder. */
  const dueSkills = dueObjectives(state);
  const skillCard = dueSkills.length ? el('div', { class: 'card' }, [
    el('div', { class: 'row-between' }, [
      el('div', { class: 'stack' }, [
        el('p', { class: 'card-title', text: 'مراجعة مهارة مستنية' }),
        el('p', { class: 'card-sub', text: `${fmt.n(dueSkills.length)} مهارة كسبتها في درس ووصل معادها. الجواب من غير مساعدة هو اللي بيقدّمها.` })
      ]),
      el('button', { class: 'btn btn-primary', onclick: () => ctx.go('#/review') }, ['راجع'])
    ])
  ]) : null;

  /* One tap to the video lessons. A single card, one row per lesson, so the entry screen he
     settled on keeps its shape: it sits right under the unit card and nothing else moves. */
  const videos = state.videos || {};
  const videoCard = VIDEOS.length ? el('div', { class: 'card stack' }, [
    el('p', { class: 'card-title', text: 'دروس الفيديو' }),
    el('p', { class: 'card-sub', text: `${fmt.n(VIDEOS.length)} دروس بمشاهد متحركة، وكل درس فيه وقفة على اللي اتعلمته.` }),
    el('div', { class: 'rows' }, VIDEOS.map((v) => {
      const seen = videos[v.id] || {};
      const status = seen.runs ? 'خلصته' : seen.lastBeat ? 'كمّل' : 'ابدأ';
      return el('button', { class: 'rowitem', onclick: () => ctx.go(`#/video/${v.id}`) }, [
        el('span', { class: 'rowitem-main' }, [
          el('b', { text: `${v.level} · ${v.title}` }),
          el('small', { text: 'محادثة متحركة · مشهد تفاعلي في الآخر' })
        ]),
        el('span', { class: 'pill' + (seen.runs ? ' good' : ''), text: status })
      ]);
    }))
  ]) : null;

  const ch = challenges(state, course);
  const tips = recommendations(state, course);
  const chCard = el('div', { class: 'card stack' }, [
    el('div', { class: 'row-between' }, [
      el('p', { class: 'card-title', text: 'تحديات' }),
      el('span', { class: 'pill', text: `${fmt.n(ch.filter((c) => c.done).length)} من ${fmt.n(ch.length)}` })
    ]),
    ...ch.map((c) => el('div', { class: 'row-between', style: 'gap: var(--s2); align-items: flex-start' }, [
      el('span', { class: 'card-sub', text: c.ar }),
      c.done ? el('span', { class: 'pill good', text: 'تم' }) : el('span', { class: 'pill' }, [ratio(c.have, c.need)])
    ]))
  ]);
  const whyCard = el('div', { class: 'card stack' }, [
    el('p', { class: 'card-title', text: 'ليه النهارده كده' }),
    ...tips.map((line) => el('p', { class: 'card-sub', text: line }))
  ]);

  /* The week, one tap from here. Everything on it is read from what the app already recorded, so
     it costs no network and no request on the way in. */
  const weekly = weeklyReport(state);
  const weakest = weekly.skills.slice().sort((a, b) => a.acc - b.acc)[0];
  const topError = weekly.recurring[0];
  const weekBits = [];
  if (weekly.days.active) weekBits.push(`${fmt.n(weekly.days.active)} أيام شغل`);
  if (topError) weekBits.push(`أكتر غلطة: ${topError.ar} (${fmt.n(topError.count)})`);
  if (weakest && weakest.acc < 0.8) weekBits.push(`أضعف مهارة: ${weakest.ar}`);
  const weekCard = el('button', {
    class: 'card row-between',
    style: 'text-align:right; width:100%',
    onclick: () => ctx.go('#/report')
  }, [
    el('div', { class: 'stack' }, [
      el('p', { class: 'card-title', text: 'تقرير الأسبوع' }),
      el('p', { class: 'card-sub', text: weekBits.length ? weekBits.join(' · ') : 'لسه مفيش نشاط الأسبوع ده. خلّص يومين وأنا أوريك اللي بيتكرر.' })
    ]),
    el('span', { class: 'pill', text: 'افتح' })
  ]);

  const unitToday = unitForDay(day.week, day.n);
  const unitCard = unitToday ? el('div', { class: 'card stack' }, [
    el('div', { class: 'row-between' }, [
      el('div', { class: 'stack' }, [
        el('p', { class: 'card-title', text: `وحدة يوم ${fmt.n(day.global)} · ${unitToday.title}` }),
        el('p', { class: 'card-sub', text: `${fmt.n(unitToday.minutes)} دقيقة · شرح، تدريب، كتابة، واختبار إتقان` })
      ]),
      el('span', { class: 'pill good', text: 'جديد' })
    ]),
    el('button', { class: 'btn btn-primary btn-block', onclick: () => ctx.go(`#/unit/${unitToday.id}`) }, ['ابدأ الوحدة'])
  ]) : null;

  return [
    ...(setupBanner ? [setupBanner] : []),
    ...(unitCard ? [unitCard] : []),
    weekCard,
    ...(videoCard ? [videoCard] : []),
    chCard,
    whyCard,
    el('div', { class: 'card' }, [
      el('div', { class: 'row-between' }, [
        el('div', { class: 'stack' }, [
          el('p', { class: 'screen-title', text: `اليوم ${fmt.n(day.global)} من ${fmt.n(course.days.length)}` }),
          el('p', { class: 'screen-sub', text: `الأسبوع ${fmt.n(day.week)} · ${week.title}` })
        ]),
        el('div', { class: 'pill' + (xpToday >= goal ? ' good' : ''), text: xpToday >= goal ? 'وصلت هدف النهارده' : `هدفك ${fmt.n(goal)} نقطة` })
      ]),
      el('div', { class: 'meter', style: 'margin-top: var(--s3)' }, [
        el('i', { style: `width: ${fmt.pct(done, total)}%` })
      ]),
      el('p', { class: 'card-sub', style: 'margin-top: var(--s2)', text: `${fmt.n(done)} من ${fmt.n(total)} مهام خلصتها النهارده` }),
      el('div', { class: 'row', style: 'margin-top: var(--s4); gap: var(--s2)' }, [
        el('button', {
          class: 'btn btn-primary btn-block',
          onclick: () => ctx.go(startTask.route || `#/session/${startTask.kind}/w${day.week}d${day.n}`)
        }, [isDone(state, day, startTask.id) ? 'راجع تاني' : 'ابدأ النهارده']),
        el('button', { class: 'btn', onclick: () => ctx.go('#/learn') }, ['الخطة'])
      ])
    ]),

    el('div', { class: 'stat-grid' }, [
      el('div', { class: 'stat' }, [el('b', { text: fmt.n(streak) }), el('small', { text: 'يوم ورا يوم' })]),
      el('div', { class: 'stat' }, [el('b', { text: fmt.n(state.xp) }), el('small', { text: 'نقطة' })]),
      el('div', { class: 'stat' }, [el('b', { text: fmt.n(due) }), el('small', { text: 'مستنية مراجعة' })])
    ]),

    ...(skillCard ? [skillCard] : []),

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
        onclick: () => ctx.go(task.route || `#/session/${task.kind}/w${day.week}d${day.n}`)
      }, [
        el('span', { class: 'rowitem-n' + (isDone(state, day, task.id) ? ' done' : ''), }, isDone(state, day, task.id) ? [icon('check', 16)] : [fmt.n(i + 1)]),,
        el('span', { class: 'rowitem-main' }, [
          el('b', { text: task.title }),
          el('small', { text: task.sub })
        ]),
        el('span', { class: 'pill' + (task.optional ? ' good' : ''), text: task.optional ? 'ركّز' : isDone(state, day, task.id) ? 'خلصت' : 'ابدأ' })
      ])))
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
