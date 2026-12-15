/* اتعلم: the plan, read as weeks and days, with the unit that belongs to each day.

   The old screen was a wall: seven day cards showing four vocabulary words, then a separate
   flat list of seven «وحدة جديدة» cards, all tagged «جديد» and none of them tied to a day. The
   question he actually asks is "إيه شغلي النهارده، وإيه اللي بعده", so the plan is now built
   the other way round: one row per day, and the day's unit is the row's title. The week's
   header carries the progress. Every week opens with its days showing, so «مهام» sits beside every
   day of every week with no tap; the week he is on is pinned, and a week can still be folded by
   hand once he has read it. */
import { el, fmt, icon, toast } from '../ui.js';
import { bestOf } from './weektests.js';
import { CHECKPOINT_WEEKS, checkpointBest } from './checkpoints.js';
import { tasksFor, isDone, dayDone, currentDay } from '../plan.js';
import { UNITS, unitsForWeek, unitForDay, unitStatus, unitsDone } from '../units.js';
import { videoForUnit } from '../videos.js';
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

/* What the day's row is called. The scene is what tells two days apart: for weeks 2-9 the unit
   titles are all «<الموضوع> · يوم N», while the video's own title names the situation he will
   actually be in, so the scene leads and the minutes and level follow it. */
function dayTitle(day, unit, video, ctx) {
  if (video) return video.title;
  if (unit) return unit.title;
  /* weeks 10-12 carry one unit each and five vocabulary days; those days are named by the words
     they teach, which is the only thing that tells one from the next */
  const words = (day.words || []).map((id) => ctx.course.words[id]).filter(Boolean).map((w) => w.en);
  if (words.length) return `${words.slice(0, 3).join(' · ')}${words.length > 3 ? ' …' : ''}`;
  return `يوم ${fmt.n(day.global)}`;
}

function dayMeta(unit, video) {
  if (!unit) return 'كلمات اليوم · استماع ونطق';
  return `${fmt.n(unit.minutes)} دقيقة · ${video ? 'فيديو وشرح' : 'شرح وتدريب'}`;
}

/* The hero is the one place with room, so it carries the level the week header would otherwise
   repeat on every row. */
function heroMeta(unit, video) {
  if (!unit) return 'كلمات اليوم · استماع ونطق';
  return `${fmt.n(unit.minutes)} دقيقة · ${unit.level} · ${video ? 'فيديو وشرح وتدريب' : 'شرح وتدريب وكتابة'}`;
}

function unitPill(ctx, unit, isToday, locked) {
  if (locked) return { text: 'مقفول', cls: '' };
  if (!unit) return null;
  const status = unitStatus(ctx.state, unit.id);
  if (status === 'done') return { text: 'خلصت', cls: ' good' };
  if (status === 'started') return { text: 'كمّل', cls: '' };
  if (isToday) return { text: 'النهارده', cls: ' now' };
  return null;
}

/* One day, with its unit. The main button opens the unit; the small button on the far side opens
   the day itself, where the words, the exercises and the listening live. Both are real buttons
   side by side, never one inside the other. */
function dayRow(ctx, week, day, opts) {
  const unit = unitForDay(week.n, day.n);
  const video = unit ? videoForUnit(unit.id) : null;
  const { done, total } = dayDone(ctx.state, day, ctx.course);
  const status = unit ? unitStatus(ctx.state, unit.id) : 'new';
  const pill = unitPill(ctx, unit, opts.isToday, opts.locked);
  const row = el('div', {
    class: 'plan-day'
      + (opts.isToday ? ' is-today' : '')
      + (opts.locked ? ' is-locked' : '')
      + (status === 'done' ? ' is-done' : '')
  }, [
    el('button', {
      class: 'plan-day-main',
      onclick: () => {
        if (opts.locked) { toast(opts.reason || 'الأسبوع ده لسه مقفول.', 6000); return; }
        if (unit) ctx.go(`#/unit/${unit.id}`);
        else ctx.go(`#/day/w${week.n}d${day.n}`);
      }
    }, [
      el('span', { class: 'plan-day-n', text: fmt.n(day.n) }),
      el('span', { class: 'plan-day-body' }, [
        el('b', { text: dayTitle(day, unit, video, ctx) }),
        el('span', { class: 'plan-day-meta' }, [
          el('small', { text: dayMeta(unit, video) }),
          pill ? el('span', { class: 'pill' + pill.cls, text: pill.text }) : null
        ])
      ])
    ]),
    el('button', {
      class: 'plan-day-tasks',
      'aria-label': `مهام يوم ${fmt.n(day.n)}`,
      onclick: () => {
        if (opts.locked) { toast(opts.reason || 'الأسبوع ده لسه مقفول.', 6000); return; }
        ctx.go(`#/day/w${week.n}d${day.n}`);
      }
    }, [
      el('span', { text: 'مهام' }),
      el('b', { text: `${fmt.n(done)}/${fmt.n(total)}` })
    ])
  ]);
  return row;
}

function weekTestRow(ctx, week) {
  const best = bestOf(ctx.state, week.n);
  return el('button', { class: 'rowitem plan-extra', onclick: () => ctx.go(`#/weektest/${week.n}`) }, [
    el('span', { class: 'rowitem-main' }, [
      el('b', { text: 'اختبار الأسبوع' }),
      el('small', { text: best === null ? '20 سؤال من كلمات الأسبوع ودروسه' : 'أحسن نتيجة ليك في الأسبوع ده' })
    ]),
    el('span', { class: 'pill' + (best !== null && best >= 70 ? ' good' : ''), text: best === null ? 'لسه' : `${fmt.n(best)}٪` })
  ]);
}

function checkpointRow(ctx, checkpoint) {
  const cpBest = checkpointBest(ctx.state, checkpoint.id);
  return el('button', { class: 'rowitem plan-extra', onclick: () => ctx.go(`#/checkpoint/${checkpoint.id}`) }, [
    el('span', { class: 'rowitem-main' }, [
      el('b', { text: checkpoint.label }),
      el('small', { text: cpBest === null ? 'اختبار المرحلة كامل، والنجاح من 70٪' : 'أحسن نتيجة ليك في الاختبار ده' })
    ]),
    el('span', { class: 'pill' + (cpBest !== null && cpBest >= 70 ? ' good' : ''), text: cpBest === null ? 'لسه' : `${fmt.n(cpBest)}٪` })
  ]);
}

/* The days of one week, in order, then what closes it. */
function weekBody(ctx, week, locked) {
  const box = el('div', { class: 'plan-days' });
  const here = currentDay(ctx.state, ctx.course);
  const reason = locked ? weekState(ctx.state, ctx.course, week.n).reason : '';
  if (locked) box.appendChild(el('p', { class: 'card-sub plan-lock', text: reason }));
  week.days.forEach((day) => {
    box.appendChild(dayRow(ctx, week, day, {
      locked,
      reason,
      isToday: here && here.week === week.n && here.n === day.n
    }));
  });
  box.appendChild(weekTestRow(ctx, week));
  const checkpoint = CHECKPOINT_WEEKS[week.n];
  if (checkpoint) box.appendChild(checkpointRow(ctx, checkpoint));
  return box;
}

function weekHead(ctx, week) {
  const units = unitsForWeek(week.n);
  const done = units.filter((u) => unitStatus(ctx.state, u.id) === 'done').length;
  const lock = weekState(ctx.state, ctx.course, week.n);
  return {
    node: el('div', { class: 'plan-week-title' }, [
      el('p', { class: 'plan-week-k', text: `الأسبوع ${fmt.n(week.n)} · ${week.level || ''}`.replace(/ · $/, '') }),
      el('p', { class: 'card-title', text: week.title }),
      el('p', { class: 'card-sub', text: week.theme })
    ]),
    done,
    total: units.length,
    lock
  };
}

/* Under the header: the meter, and the two facts that belong with it — how many of the week's
   units are closed, and whether the week is open yet. Kept out of the header itself so the
   week's title gets the full width instead of wrapping around a pill. The week he is on says so
   here, because it is the one week that cannot be folded. */
function weekMetaRow(head, here) {
  return el('div', { class: 'plan-week-meter' }, [
    el('div', { class: 'meter' }, [el('i', { style: `width: ${fmt.pct(head.done, head.total)}%` })]),
    el('div', { class: 'plan-week-count' }, [
      el('span', { class: 'card-sub', text: `${fmt.n(head.done)} من ${fmt.n(head.total)} وحدة` }),
      here ? el('span', { class: 'pill now', text: 'إنت هنا' }) : null,
      head.lock.open ? null : el('span', { class: 'pill', text: 'مقفول' })
    ])
  ]);
}

/* A week's tasks: every one of its seven days' tasks, done and total. */
function weekTasks(ctx, week) {
  const done = week.days.reduce((sum, day) => sum + dayDone(ctx.state, day, ctx.course).done, 0);
  const total = week.days.reduce((sum, day) => sum + tasksFor(day, ctx.course, ctx.state.onb, ctx.state).length, 0);
  return { done, total };
}

/* The first day of a week he has not finished: where «ابدأ الأسبوع» goes. */
function firstOpenDay(ctx, week) {
  return week.days.find((day) => {
    const d = dayDone(ctx.state, day, ctx.course);
    return d.total === 0 || d.done < d.total;
  }) || week.days[0];
}

/* A week as the same card as «إنت هنا», element for element: the kicker and its pill on the top
   row, the week's name as the heading, one meta line, the task meter with its count under it, and
   the same two buttons — the small bordered «المهام» into the week screen (#/learn/N) on the left
   and the wide green one into the work. The day rows stay under all of it, one row per day, each
   with its own «مهام done/total», and every week renders open: nothing is behind a tap. */
function weekSection(ctx, week, opts) {
  const pinned = !!opts.pinned;
  const lock = weekState(ctx.state, ctx.course, week.n);
  const units = unitsForWeek(week.n);
  const { done, total } = weekTasks(ctx, week);
  const allDaysDone = week.days.every((day) => {
    const d = dayDone(ctx.state, day, ctx.course);
    return d.total > 0 && d.done === d.total;
  });
  /* his own week carries no pill: the hero above it already says «النهارده», and its kicker
     already says «إنت هنا», so the pill there was the same fact a third time */
  const pill = !lock.open ? { text: 'مقفول', cls: '' }
    : !pinned && allDaysDone ? { text: 'خلصت', cls: ' good' }
      : null;
  const here = currentDay(ctx.state, ctx.course);
  const kicker = pinned
    ? `إنت هنا · الأسبوع ${fmt.n(week.n)} · اليوم ${fmt.n(here.global)} من ${fmt.n(ctx.course.days.length)}`
    : `الأسبوع ${fmt.n(week.n)} · ${week.level || ''} · ${fmt.n(week.days.length)} أيام`.replace(/ · $/, '');
  const meta = `${fmt.n(units.length)} وحدة · ${fmt.n((week.words || []).length)} كلمة · فيديو وشرح`;

  /* the wide green button: into today's unit, into the week's first unfinished day, or the reason */
  let main;
  if (!lock.open) {
    main = el('button', { class: 'btn btn-primary btn-block', onclick: () => toast(lock.reason, 6000) }, ['مقفول']);
  } else if (pinned) {
    const unit = unitForDay(here.week, here.n);
    main = el('button', {
      class: 'btn btn-primary btn-block',
      onclick: () => ctx.go(unit ? `#/unit/${unit.id}` : `#/day/w${here.week}d${here.n}`)
    }, ['كمّل الوحدة']);
  } else {
    const day = firstOpenDay(ctx, week);
    main = el('button', {
      class: 'btn btn-primary btn-block',
      onclick: () => ctx.go(`#/day/w${day.week}d${day.n}`)
    }, ['ابدأ الأسبوع']);
  }

  return el('section', {
    class: 'card plan-week-card' + (pinned ? ' is-here' : '') + (lock.open ? '' : ' is-locked-week')
  }, [
    el('div', { class: 'stack plan-week-top' }, [
      el('div', { class: 'row-between' }, [
        el('p', { class: 'plan-hero-k', text: kicker }),
        pill ? el('span', { class: 'pill' + pill.cls, text: pill.text }) : null
      ]),
      el('p', { class: 'card-title', text: week.title }),
      el('p', { class: 'card-sub', text: meta }),
      el('div', { class: 'meter', style: 'margin-top: var(--s2)' }, [el('i', { style: `width: ${fmt.pct(done, total)}%` })]),
      el('p', { class: 'card-sub', text: `مهام الأسبوع: ${fmt.n(done)} من ${fmt.n(total)}` }),
      el('div', { class: 'row', style: 'gap: var(--s2); margin-top: var(--s2)' }, [
        main,
        el('button', { class: 'btn', onclick: () => ctx.go(`#/learn/${week.n}`) }, ['المهام'])
      ])
    ]),
    weekBody(ctx, week, !lock.open)
  ]);
}

/* Where he is now: the day, its unit, and one button into it. */
function heroCard(ctx) {
  const { state, course } = ctx;
  const day = currentDay(state, course);
  const unit = unitForDay(day.week, day.n);
  const video = unit ? videoForUnit(unit.id) : null;
  const status = unit ? unitStatus(state, unit.id) : 'new';
  const { done, total } = dayDone(state, day, course);
  const cta = status === 'done' ? 'راجع الوحدة' : status === 'started' ? 'كمّل الوحدة' : 'ابدأ الوحدة';

  return el('div', { class: 'card stack plan-hero' }, [
    el('div', { class: 'row-between' }, [
      el('p', { class: 'plan-hero-k', text: `إنت هنا · الأسبوع ${fmt.n(day.week)} · اليوم ${fmt.n(day.global)} من ${fmt.n(course.days.length)}` }),
      el('span', { class: 'pill' + (status === 'done' ? ' good' : ' now'), text: status === 'done' ? 'خلصتها' : 'النهارده' })
    ]),
    el('p', { class: 'card-title', text: unit ? dayTitle(day, unit, video, ctx) : 'مهام النهارده' }),
    el('p', { class: 'card-sub', text: unit ? heroMeta(unit, video) : heroMeta(null, null) }),
    el('div', { class: 'meter', style: 'margin-top: var(--s2)' }, [el('i', { style: `width: ${fmt.pct(done, total)}%` })]),
    el('p', { class: 'card-sub', text: `مهام النهارده: ${fmt.n(done)} من ${fmt.n(total)}` }),
    el('div', { class: 'row', style: 'gap: var(--s2); margin-top: var(--s2)' }, [
      el('button', {
        class: 'btn btn-primary btn-block',
        onclick: () => ctx.go(unit ? `#/unit/${unit.id}` : `#/day/w${day.week}d${day.n}`)
      }, [unit ? cta : 'افتح مهام النهارده']),
      unit ? el('button', { class: 'btn', onclick: () => ctx.go(`#/day/w${day.week}d${day.n}`) }, ['المهام']) : null
    ])
  ]);
}

/* Everything that is not the 12-week plan, in one card of rows instead of three cards of copy,
   so the plan is the first thing on the screen and the doors are still one tap away. */
function otherCard(ctx) {
  const careerLevel = levelOf(ctx.state);
  const below = !atLeast(careerLevel, 'B1');
  const row = (title, sub, pill, route) => el('button', { class: 'rowitem', onclick: () => ctx.go(route) }, [
    el('span', { class: 'rowitem-main' }, [el('b', { text: title }), el('small', { text: sub })]),
    el('span', { class: 'pill', text: pill })
  ]);
  return el('div', { class: 'card stack' }, [
    el('p', { class: 'card-title', text: 'أقسام تانية' }),
    row('إنجليزي الشغل', below ? 'مقابلات، خدمة عملاء، كول سنتر · من B1، ومفيش قفل' : 'مقابلات، خدمة عملاء، كول سنتر', 'مفتوح', '#/career'),
    row('أسبوع خدمة العملاء', 'الـ 12 درس المشتركة · اختياري، مش من خطة الـ 12 أسبوع', '12 درس', '#/career/core'),
    row('محادثات مكتوبة', 'أربع محادثات ترد فيها بنفسك', '4', '#/scenarios'),
    row('مهام واقعية', 'ست مهام تعملها في حياتك', '6', '#/missions'),
    row('كل الدروس', 'دروس الشرح والتمارين، مع البحث', '24', '#/lessons')
  ]);
}

export function learnScreen(ctx, params) {
  const wanted = params && params[0] ? Number(params[0]) : null;
  const week = wanted ? ctx.course.weeks[wanted - 1] : null;
  if (week) return weekScreen(ctx, week);

  const host = el('div', { class: 'stack' });
  const done = unitsDone(ctx.state);
  host.appendChild(el('div', { class: 'stack' }, [
    el('p', { class: 'screen-title', text: 'الخطة' }),
    el('p', { class: 'screen-sub', text: `${fmt.n(ctx.course.weekCount)} أسبوع · ${fmt.n(UNITS.length)} وحدة · خلصت ${fmt.n(done)}` })
  ]));
  host.appendChild(heroCard(ctx));

  const here = currentDay(ctx.state, ctx.course);
  const weeks = el('div', { class: 'stack' });
  ctx.course.weeks.forEach((week) => weeks.appendChild(weekSection(ctx, week, {
    open: true,
    pinned: here.week === week.n
  })));
  host.appendChild(weeks);
  host.appendChild(otherCard(ctx));
  return host;
}

/* A week on its own, for the routes that already point at one (#/learn/4 from the week test,
   the reading and writing tasks, the checkpoint screens). It keeps the day rows and adds the
   way back to the whole plan. */
function weekScreen(ctx, week) {
  const host = el('div', { class: 'stack' });
  host.appendChild(el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start', onclick: () => ctx.go('#/learn') }, ['→ كل الأسابيع']));
  const head = weekHead(ctx, week);
  const lock = head.lock;
  host.appendChild(el('section', { class: 'card plan-week is-open' }, [
    el('div', { class: 'plan-week-head plan-week-head-static' }, [head.node]),
    weekMetaRow(head, false),
    weekBody(ctx, week, !lock.open)
  ]));
  if (!lock.open) {
    host.appendChild(el('button', {
      class: 'btn btn-block',
      onclick: () => ctx.go(`#/learn/${week.n - 1}`)
    }, [`افتح الأسبوع ${fmt.n(week.n - 1)}`]));
  }
  return host;
}

/* A day on its own: its unit first, because the unit is the lesson, then the day's tasks. */
export function dayScreen(ctx, params) {
  const m = /^w(\d+)d(\d+)$/.exec(params[0] || '');
  if (!m) return learnScreen(ctx, null);
  const week = ctx.course.weeks[Number(m[1]) - 1];
  const day = week.days[Number(m[2]) - 1];
  const host = el('div', { class: 'stack' });
  host.appendChild(el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start', onclick: () => ctx.go(`#/learn/${week.n}`) }, ['→ الأسبوع']));
  host.appendChild(el('div', { class: 'stack' }, [
    el('p', { class: 'screen-title', text: `اليوم ${fmt.n(day.global)}: ${week.title}` }),
    el('p', { class: 'screen-sub', text: 'الوحدة هي الدرس، والمهام تحتها تمرين على نفس اليوم.' })
  ]));

  const unit = unitForDay(week.n, day.n);
  if (unit) {
    const status = unitStatus(ctx.state, unit.id);
    const video = videoForUnit(unit.id);
    host.appendChild(el('div', { class: 'card stack' }, [
      el('div', { class: 'row-between' }, [
        el('div', { class: 'stack' }, [
          el('p', { class: 'plan-week-k', text: 'وحدة اليوم' }),
          el('p', { class: 'card-title', text: dayTitle(day, unit, video, ctx) }),
          el('p', { class: 'card-sub', text: heroMeta(unit, video) })
        ]),
        el('span', { class: 'pill' + (status === 'done' ? ' good' : ''), text: status === 'done' ? 'خلصت' : status === 'started' ? 'كمّل' : 'جديد' })
      ]),
      el('button', { class: 'btn btn-primary btn-block', onclick: () => ctx.go(`#/unit/${unit.id}`) }, [
        status === 'done' ? 'راجع الوحدة' : status === 'started' ? 'كمّل الوحدة' : 'ابدأ الوحدة'
      ])
    ]));
  }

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
  const card = el('div', { class: 'card' }, [el('p', { class: 'card-title', text: 'مهام اليوم', style: 'margin-bottom: var(--s2)' })]);
  const rows = el('div', { class: 'rows' });
  tasksFor(day, ctx.course, ctx.state.onb, ctx.state).forEach((task, i) => {
    const done = isDone(ctx.state, day, task.id);
    rows.appendChild(el('button', {
      class: 'rowitem',
      onclick: () => ctx.go(task.route || `#/session/${task.kind}/w${day.week}d${day.n}`)
    }, [
      el('span', { class: 'rowitem-n' + (done ? ' done' : '') }, done ? [icon('check', 16)] : [fmt.n(i + 1)]),
      el('span', { class: 'rowitem-main' }, [el('b', { text: task.title }), el('small', { text: task.sub })]),
      el('span', { class: 'pill' + (task.optional ? ' good' : ''), text: task.optional ? 'ركّز' : done ? 'خلصت' : 'ابدأ' })
    ]));
  });
  card.appendChild(rows);
  host.appendChild(card);
  return host;
}
