import { el, fmt, icon, ratio, num, toast } from '../ui.js';
import { bestOf } from './weektests.js';
import { CHECKPOINT_WEEKS, checkpointBest } from './checkpoints.js';
import { tasksFor, isDone, dayDone, wordsInSchedule, currentDay } from '../plan.js';
import { unitsForWeek } from '../units.js';
import { levelOf, atLeast } from '../career.js';


/* A week opens when he has finished three of the previous week's days, or scored 80 on its
   test. The reason is shown, never just a lock. */
export function weekState(state, course, n) {
  if (n <= 1) return { open: true, reason: '' };
  const prev = course.weeks[n - 2];
  if (!prev) return { open: true, reason: '' };
  const doneDays = prev.days.filter((day) => {
    const { done, total } = dayDone(state, day, course);
    return total > 0 && done === total;
  }).length;
  const best = bestOf(state, prev.n);
  if (doneDays >= 3) return { open: true, reason: '' };
  if (best !== null && best >= 80) return { open: true, reason: '' };
  return {
    open: false,
    reason: `مقفول لحد ما تخلص ٣ أيام من الأسبوع ${fmt.n(prev.n)} (خلصت ${fmt.n(doneDays)})، أو تجيب ٨٠٪ في اختباره.`
  };
}

export function learnScreen(ctx, params) {
  const weekNo = params && params[0] ? Number(params[0]) : null;
  if (weekNo) return dayList(ctx, ctx.course.weeks[weekNo - 1]);

  const host = el('div', { class: 'stack' });
  host.appendChild(el('div', { class: 'stack' }, [
    el('p', { class: 'screen-title', text: 'الخطة' }),
    el('p', { class: 'screen-sub', text: `${fmt.n(ctx.course.weekCount)} أسبوع · ${fmt.n(ctx.course.wordCount)} كلمة · ${fmt.n(Object.keys(ctx.course.lessons).length)} درس` })
  ]));

  /* Career English sits alongside the course, so its door is here, with the gate said in words
     instead of a dead button. */
  const careerLevel = levelOf(ctx.state);
  const careerOpen = atLeast(careerLevel, 'B1');
  host.appendChild(el('div', { class: 'card stack' }, [
    el('div', { class: 'row-between' }, [
      el('p', { class: 'card-title', text: 'إنجليزي الشغل' }),
      el('span', { class: 'pill' + (careerOpen ? ' good' : ''), text: careerOpen ? 'مفتوح' : 'من B1' })
    ]),
    el('p', { class: 'card-sub', text: careerOpen
      ? 'مقابلات الشغل: 18 درس، 5 مشاهد شغل، ومقابلة تجريبية. مش درس إنجليزي في زي وظيفة: بتعمل الشغل نفسه.'
      : `القسم ده بيتفتح عند B1، وانت ${careerLevel} دلوقتي. عند A2 بتشوف مشهد واحد مجاني وتعرف الشكل.` }),
    el('button', { class: 'btn btn-block', onclick: () => ctx.go('#/career') }, [careerOpen ? 'افتح إنجليزي الشغل' : 'شوف المشهد المجاني'])
  ]));

  /* The shared service core doubles as an optional week here: it is real work practice, and it
     never counts toward a day, so the 12-week plan is untouched. */
  host.appendChild(el('div', { class: 'card stack' }, [
    el('div', { class: 'row-between' }, [
      el('p', { class: 'card-title', text: 'أسبوع خدمة العملاء (اختياري)' }),
      el('span', { class: 'pill', text: '12 درس' })
    ]),
    el('p', { class: 'card-sub', text: 'نفس الـ 12 درس المشتركة في إنجليزي الشغل: تفتح، تتحقق، توضّح، ترفض، تصعّد، وتقفل. مش جزء من خطة الـ 12 أسبوع، ومش بيمنع أي يوم.' }),
    el('button', { class: 'btn btn-block', onclick: () => ctx.go('#/career/core') }, ['افتح الأسبوع'])
  ]));

  host.appendChild(el('div', { class: 'card stack' }, [
    el('p', { class: 'card-title', text: 'مش كتاب بس' }),
    el('p', { class: 'card-sub', text: 'محادثات مكتوبة تعرف ترد فيها، ومهام تعملها في حياتك.' }),
    el('button', { class: 'btn btn-block', onclick: () => ctx.go('#/scenarios') }, ['محادثات مكتوبة (4)']),
    el('button', { class: 'btn btn-block', onclick: () => ctx.go('#/missions') }, ['مهام واقعية (6)']),
    el('button', { class: 'btn btn-block', onclick: () => ctx.go('#/lessons') }, ['كل الدروس'])
  ]));

  ctx.course.weeks.forEach((week) => {
    const done = week.days.reduce((sum, day) => sum + dayDone(ctx.state, day, ctx.course).done, 0);
    const total = week.days.reduce((sum, day) => sum + tasksFor(day, ctx.course, ctx.state.onb, ctx.state).length, 0);
    const lock = weekState(ctx.state, ctx.course, week.n);
    host.appendChild(el('button', { class: 'card card-tight', style: 'text-align:right; width:100%', onclick: () => (lock.open ? ctx.go(`#/learn/${week.n}`) : toast(lock.reason, 6000)) }, [
      el('div', { class: 'row-between' }, [
        el('div', { class: 'stack' }, [
          el('p', { class: 'card-title', text: `الأسبوع ${fmt.n(week.n)} · ${week.title}` }),
          el('p', { class: 'card-sub', text: week.theme }),
          el('p', { class: 'card-sub', text: wordsInSchedule(ctx.state, ctx.course, week) ? `${fmt.n(wordsInSchedule(ctx.state, ctx.course, week))} كلمة من الأسبوع ده في جدول مراجعتك` : 'لسه مفيش كلمات من الأسبوع ده في المراجعة' }),
          lock.open ? null : el('p', { class: 'card-sub', text: lock.reason })
        ]),
        lock.open
          ? el('span', { class: 'pill' + (done === total ? ' good' : '') }, [ratio(done, total)])
          : el('span', { class: 'pill', text: 'مقفول' })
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
  const lock = weekState(ctx.state, ctx.course, week.n);
  if (!lock.open) {
    host.appendChild(el('div', { class: 'card stack' }, [
      el('p', { class: 'card-title', text: 'الأسبوع ده لسه مقفول' }),
      el('p', { class: 'card-sub', text: lock.reason }),
      el('button', { class: 'btn btn-primary btn-block', onclick: () => ctx.go(`#/learn/${week.n - 1}`) }, [`افتح الأسبوع ${fmt.n(week.n - 1)}`])
    ]));
    return host;
  }
  const here = currentDay(ctx.state, ctx.course);
  week.days.forEach((day) => {
    const { done, total } = dayDone(ctx.state, day, ctx.course);
    const words = day.words.map((id) => ctx.course.words[id]).filter(Boolean);
    host.appendChild(el('button', {
      class: 'card card-tight' + (here && here.global === day.global ? ' card-on' : ''),
      style: 'text-align:right; width:100%',
      onclick: () => ctx.go(`#/day/w${day.week}d${day.n}`)
    }, [
      el('div', { class: 'row-between' }, [
        el('div', { class: 'stack' }, [
          el('p', { class: 'card-title', text: `اليوم ${fmt.n(day.global)}${here && here.global === day.global ? ' · إنت هنا' : ''}` }),
          el('p', { class: 'card-sub', text: `${words.map((w) => w.en).slice(0, 4).join(' · ')}${words.length > 4 ? ' …' : ''}` })
        ]),
        el('span', { class: 'pill' + (done === total ? ' good' : '') }, [num(done), ' من ', num(total)])
      ])
    ]));
  });
  /* rebuilt units, one at a time. A week with no unit simply has no row. */
  const units = unitsForWeek(week.n);
  units.forEach((unit) => {
    host.appendChild(el('button', {
      class: 'card card-tight',
      style: 'text-align:right; width:100%',
      onclick: () => ctx.go(`#/unit/${unit.id}`)
    }, [
      el('div', { class: 'row-between' }, [
        el('div', { class: 'stack' }, [
          el('p', { class: 'card-title', text: `وحدة جديدة · ${unit.title}` }),
          el('p', { class: 'card-sub', text: unit.sub })
        ]),
        el('span', { class: 'pill good', text: 'جديد' })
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
  /* move between days without going back to the week first */
  const prevDay = day.n > 1 ? week.days[day.n - 2] : null;
  const nextDay = day.n < week.days.length ? week.days[day.n] : null;
  host.appendChild(el('div', { class: 'row', style: 'gap: var(--s2)' }, [
    el('button', {
      class: 'btn',
      disabled: !prevDay,
      onclick: () => prevDay && ctx.go(`#/day/w${prevDay.week}d${prevDay.n}`)
    }, ['→ اليوم اللي قبله']),
    el('button', {
      class: 'btn',
      disabled: !nextDay,
      onclick: () => nextDay && ctx.go(`#/day/w${nextDay.week}d${nextDay.n}`)
    }, ['اليوم اللي بعده ←'])
  ]));
  const card = el('div', { class: 'card' });
  const rows = el('div', { class: 'rows' });
  tasksFor(day, ctx.course, ctx.state.onb, ctx.state).forEach((task, i) => {
    const done = isDone(ctx.state, day, task.id);
    rows.appendChild(el('button', {
      class: 'rowitem',
      onclick: () => ctx.go(task.route || `#/session/${task.kind}/w${day.week}d${day.n}`)
    }, [
      el('span', { class: 'rowitem-n' + (done ? ' done' : ''), }, done ? [icon('check', 16)] : [fmt.n(i + 1)]),,
      el('span', { class: 'rowitem-main' }, [el('b', { text: task.title }), el('small', { text: task.sub })]),
      el('span', { class: 'pill' + (task.optional ? ' good' : ''), text: task.optional ? 'ركّز' : done ? 'خلصت' : 'ابدأ' })
    ]));
  });
  card.appendChild(rows);
  host.appendChild(card);
  return host;
}
