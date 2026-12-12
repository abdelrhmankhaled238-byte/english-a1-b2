import { el, fmt, icon, ratio, num } from '../ui.js';
import { bestOf } from './weektests.js';
import { CHECKPOINT_WEEKS, checkpointBest } from './checkpoints.js';
import { tasksFor, isDone, dayDone, wordsInSchedule } from '../plan.js';

export function learnScreen(ctx, params) {
  const weekNo = params && params[0] ? Number(params[0]) : null;
  if (weekNo) return dayList(ctx, ctx.course.weeks[weekNo - 1]);

  const host = el('div', { class: 'stack' });
  host.appendChild(el('div', { class: 'stack' }, [
    el('p', { class: 'screen-title', text: 'الخطة' }),
    el('p', { class: 'screen-sub', text: `${fmt.n(ctx.course.weekCount)} أسبوع · ${fmt.n(ctx.course.wordCount)} كلمة · ${fmt.n(Object.keys(ctx.course.lessons).length)} درس` })
  ]));

  host.appendChild(el('div', { class: 'card stack' }, [
    el('p', { class: 'card-title', text: 'مش كتاب بس' }),
    el('p', { class: 'card-sub', text: 'محادثات مكتوبة تعرف ترد فيها، ومهام تعملها في حياتك.' }),
    el('button', { class: 'btn btn-block', onclick: () => ctx.go('#/scenarios') }, ['محادثات مكتوبة (4)']),
    el('button', { class: 'btn btn-block', onclick: () => ctx.go('#/missions') }, ['مهام واقعية (6)'])
  ]));

  ctx.course.weeks.forEach((week) => {
    const done = week.days.reduce((sum, day) => sum + dayDone(ctx.state, day, ctx.course).done, 0);
    const total = week.days.reduce((sum, day) => sum + tasksFor(day, ctx.course).length, 0);
    host.appendChild(el('button', { class: 'card card-tight', style: 'text-align:right; width:100%', onclick: () => ctx.go(`#/learn/${week.n}`) }, [
      el('div', { class: 'row-between' }, [
        el('div', { class: 'stack' }, [
          el('p', { class: 'card-title', text: `الأسبوع ${fmt.n(week.n)} · ${week.title}` }),
          el('p', { class: 'card-sub', text: week.theme }),
          el('p', { class: 'card-sub', text: wordsInSchedule(ctx.state, ctx.course, week) ? `${fmt.n(wordsInSchedule(ctx.state, ctx.course, week))} كلمة من الأسبوع ده في جدول مراجعتك` : 'لسه مفيش كلمات من الأسبوع ده في المراجعة' })
        ]),
        el('span', { class: 'pill' + (done === total ? ' good' : '') }, [ratio(done, total)])
      ]),
      el('div', { class: 'meter', style: 'margin-top: var(--s3)' }, [el('i', { style: `width: ${fmt.pct(done, total)}%` })])
    ]));
  });
  return host;
}

function dayList(ctx, week) {
  const host = el('div', { class: 'stack' });
  host.appendChild(el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start', onclick: () => ctx.go('#/learn') }, ['→ كل الأسابيع']));
  host.appendChild(el('div', { class: 'stack' }, [
    el('p', { class: 'screen-title', text: `الأسبوع ${fmt.n(week.n)}` }),
    el('p', { class: 'screen-sub', text: week.title })
  ]));
  week.days.forEach((day) => {
    const { done, total } = dayDone(ctx.state, day, ctx.course);
    const words = day.words.map((id) => ctx.course.words[id]).filter(Boolean);
    host.appendChild(el('button', {
      class: 'card card-tight',
      style: 'text-align:right; width:100%',
      onclick: () => ctx.go(`#/day/w${day.week}d${day.n}`)
    }, [
      el('div', { class: 'row-between' }, [
        el('div', { class: 'stack' }, [
          el('p', { class: 'card-title', text: `اليوم ${fmt.n(day.global)}` }),
          el('p', { class: 'card-sub', text: `${words.map((w) => w.en).slice(0, 4).join(' · ')}${words.length > 4 ? ' …' : ''}` })
        ]),
        el('span', { class: 'pill' + (done === total ? ' good' : '') }, [num(done), ' من ', num(total)])
      ])
    ]));
  });
  const checkpoint = CHECKPOINT_WEEKS[week.n];
  if (checkpoint) {
    const cpBest = checkpointBest(ctx.state, checkpoint.id);
    host.appendChild(el('button', {
      class: 'card card-tight',
      style: 'text-align:right; width:100%',
      onclick: () => ctx.go(`#/checkpoint/${checkpoint.id}`)
    }, [
      el('div', { class: 'row-between' }, [
        el('div', { class: 'stack' }, [
          el('p', { class: 'card-title', text: checkpoint.label }),
          el('p', { class: 'card-sub', text: cpBest === null ? 'اختبار المرحلة كامل، والنجاح من 70٪' : 'أحسن نتيجة ليك في الاختبار ده' })
        ]),
        el('span', { class: 'pill' + (cpBest !== null && cpBest >= 70 ? ' good' : ''), text: cpBest === null ? 'لسه' : `${fmt.n(cpBest)}٪` })
      ])
    ]));
  }

  /* the week closes with its own test, and the row carries the best score he has */
  const best = bestOf(ctx.state, week.n);
  host.appendChild(el('button', {
    class: 'card card-tight',
    style: 'text-align:right; width:100%',
    onclick: () => ctx.go(`#/weektest/${week.n}`)
  }, [
    el('div', { class: 'row-between' }, [
      el('div', { class: 'stack' }, [
        el('p', { class: 'card-title', text: 'اختبار الأسبوع' }),
        el('p', { class: 'card-sub', text: best === null ? '20 سؤال من كلمات الأسبوع ودروسه' : 'أحسن نتيجة ليك في الأسبوع ده' })
      ]),
      el('span', { class: 'pill' + (best !== null && best >= 70 ? ' good' : ''), text: best === null ? 'لسه' : `${fmt.n(best)}٪` })
    ])
  ]));
  return host;
}

export function dayScreen(ctx, params) {
  const m = /^w(\d+)d(\d+)$/.exec(params[0] || '');
  if (!m) return learnScreen(ctx, null);
  const week = ctx.course.weeks[Number(m[1]) - 1];
  const day = week.days[Number(m[2]) - 1];
  const host = el('div', { class: 'stack' });
  host.appendChild(el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start', onclick: () => ctx.go(`#/learn/${week.n}`) }, ['→ الأسبوع']));
  host.appendChild(el('div', { class: 'stack' }, [
    el('p', { class: 'screen-title', text: `اليوم ${fmt.n(day.global)}: ${week.title}` }),
    el('p', { class: 'screen-sub', text: 'اعمل المهام بالترتيب. النقاط بتتاخد مرة واحدة بس.' })
  ]));
  const card = el('div', { class: 'card' });
  const rows = el('div', { class: 'rows' });
  tasksFor(day, ctx.course, ctx.state.onb).forEach((task, i) => {
    const done = isDone(ctx.state, day, task.id);
    rows.appendChild(el('button', {
      class: 'rowitem',
      onclick: () => ctx.go(`#/session/${task.kind}/w${day.week}d${day.n}`)
    }, [
      el('span', { class: 'rowitem-n' + (done ? ' done' : ''), }, done ? [icon('check', 16)] : [fmt.n(i + 1)]),,
      el('span', { class: 'rowitem-main' }, [el('b', { text: task.title }), el('small', { text: task.sub })]),
      el('span', { class: 'pill', text: done ? 'خلصت' : 'ابدأ' })
    ]));
  });
  card.appendChild(rows);
  host.appendChild(card);
  return host;
}
