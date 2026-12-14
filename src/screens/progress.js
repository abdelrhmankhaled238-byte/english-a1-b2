import { el, fmt, ratio } from '../ui.js';
import { status, dueCards } from '../srs.js';
import { streakOf } from './today.js';
import { skillStats, lastDays, weeklyReport, focusFor } from '../stats.js';
import { tasksFor, currentDay } from '../plan.js';
import { bestStreak } from '../milestones.js';

export function progressScreen(ctx) {
  const { state, course } = ctx;
  const recs = Object.entries(state.srs);
  const mastered = recs.filter(([, r]) => status(r) === 'mastered').length;
  const weak = recs.filter(([, r]) => status(r) === 'weak').length;
  const due = dueCards(state, ctx.course).length;
  const seen = recs.length;

  const days = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push({ key: d.toISOString().slice(0, 10), xp: state.days[d.toISOString().slice(0, 10)] || 0 });
  }
  const max = Math.max(1, ...days.map((d) => d.xp));

  const host = el('div', { class: 'stack' });
  host.appendChild(el('div', { class: 'stack' }, [
    el('p', { class: 'screen-title', text: 'تقدمي' }),
    el('p', { class: 'screen-sub', text: 'اللي اتحسن، واللي محتاج شغل.' })
  ]));

  host.appendChild(el('div', { class: 'stat-grid' }, [
    el('div', { class: 'stat' }, [el('b', { text: fmt.n(streakOf(state.days)) }), el('small', { text: 'ستريك' })]),
    el('div', { class: 'stat' }, [el('b', { text: fmt.n(state.xp) }), el('small', { text: 'نقطة' })]),
    el('div', { class: 'stat' }, [el('b', { text: fmt.n(seen) }), el('small', { text: 'كلمة دخلت جدولك' })]),
    el('div', { class: 'stat' }, [el('b', { text: fmt.n(bestStreak(state)) }), el('small', { text: 'أطول ستريك' })])
  ]));

  host.appendChild(el('button', {
    class: 'card row-between',
    style: 'text-align:right; width:100%',
    onclick: () => ctx.go('#/milestones')
  }, [
    el('div', { class: 'stack' }, [
      el('p', { class: 'card-title', text: 'اللي وصلت ليه' }),
      el('p', { class: 'card-sub', text: 'القدرات والإنجازات، وكل واحدة ناقصة إيه' })
    ]),
    el('span', { class: 'pill', text: 'افتح' })
  ]));

  host.appendChild(el('div', { class: 'card stack' }, [
    el('div', { class: 'row-between' }, [
      el('p', { class: 'card-title', text: 'آخر 14 يوم' }),
      el('span', { class: 'pill', text: days.some((d) => d.xp) ? `${fmt.n(days.reduce((s, d) => s + d.xp, 0))} نقطة` : 'لسه مفيش نشاط' })
    ]),
    el('div', { class: 'chart' }, days.map((d) => el('i', {
      class: d.xp ? '' : 'zero',
      style: `height: ${Math.round((d.xp / max) * 100)}%`,
      title: `${d.key}: ${d.xp}`
    })))
  ]));

  const skills = skillStats(state);
  const week = lastDays(state, 7);
  const SKILL_AR = { vocab: 'المفردات', grammar: 'القواعد', listening: 'الاستماع', speaking: 'الكلام', reading: 'القراءة', writing: 'الكتابة' };
  host.appendChild(el('div', { class: 'card stack' }, [
    el('div', { class: 'row-between' }, [
      el('p', { class: 'card-title', text: 'مهاراتك' }),
      el('span', { class: 'pill', text: week.n ? `${fmt.n(week.n)} مهمة الأسبوع ده` : 'لسه مفيش' })
    ]),
    ...skills.map((row) => el('div', { class: 'stack', style: 'gap: var(--s1)' }, [
      el('div', { class: 'row-between' }, [
        el('span', { class: 'card-sub', text: SKILL_AR[row.skill] }),
        el('span', { class: 'pill' + (row.n >= 6 && row.acc >= 0.8 ? ' good' : '') }, [
          row.n ? ratio(row.c, row.n) : el('span', { text: 'لسه' })
        ])
      ]),
      el('div', { class: 'meter' }, [el('i', { style: `width: ${row.n ? fmt.pct(row.c, row.n) : 0}%` })])
    ])),
    el('p', { class: 'card-sub', text: week.active ? `${fmt.n(week.active)} يوم فيهم نشاط الأسبوع ده، و${fmt.n(week.t)} دقيقة مهام.` : 'لسه مفيش نشاط الأسبوع ده. أول مهمة تبدأ منها.' })
  ]));

  host.appendChild(el('div', { class: 'card stack' }, [
    el('p', { class: 'card-title', text: 'حالة كلماتك' }),
    seen ? bar('متقنة', mastered, seen, 'var(--good)') : el('p', { class: 'card-sub', text: 'لسه مفيش كلمات دخلت جدول المراجعة. خلّص مهمة كلمات اليوم وهتلاقي أرقامك هنا.' }),
    seen ? bar('ضعيفة', weak, seen, 'var(--warn)') : null,
    seen ? bar('مستنية مراجعة', due, seen, 'var(--accent)') : null,
    el('p', { class: 'card-sub', text: seen ? `من ${fmt.n(course.wordCount)} كلمة في المنهج، دخل ${fmt.n(seen)} في جدول المراجعة بتاعك.` : `${fmt.n(course.wordCount)} كلمة مستنياك في المنهج.` })
  ]));

  return host;
}

function bar(label, value, total, color) {
  return el('div', { class: 'stack', style: 'gap: var(--s1)' }, [
    el('div', { class: 'row-between' }, [
      el('span', { class: 'card-sub', text: label }),
      el('span', { class: 'pill' }, [ratio(value, total)])
    ]),
    el('div', { class: 'meter' }, [el('i', { style: `width: ${fmt.pct(value, total)}%; background: ${color}` })])
  ]);
}

/* --- تقرير الأسبوع ------------------------------------------------------------------------
   The week he just had, and what the app did about it. It reads only what is on the device
   (stats.js weeklyReport / focusFor), so it opens with no network and costs the entry screen
   nothing. The last card is not a promise: it builds the day's plan twice, with the week's
   weights and without them, and shows the difference between the two lists. If nothing changed,
   it says so.

   It lives in this file rather than a module of its own because the shell's precache list is
   owned elsewhere: a new src/ file that is not in it would be missing on an offline cold start,
   and an import that fails offline takes the whole app down with it. */

const TASK_AR = {
  words: 'كلمات اليوم', exercise: 'تمرين الكلمات', lesson: 'الدرس',
  grammar: 'تمارين الدرس', listen: 'استماع وإملاء', speak: 'نطق وكلام', weekreview: 'مراجعة الأسبوع'
};

export function reportScreen(ctx) {
  const { state, course } = ctx;
  const week = weeklyReport(state);
  const focus = focusFor(state);
  const host = el('div', { class: 'stack' });

  host.appendChild(el('button', {
    class: 'btn btn-ghost',
    style: 'justify-content:flex-start',
    onclick: () => ctx.go('#/today')
  }, ['→ النهارده']));
  host.appendChild(el('p', { class: 'screen-sub', text: 'آخر 7 أيام من اللي اتسجل على موبايلك، ومن غير نت.' }));

  if (week.empty) {
    host.appendChild(el('div', { class: 'card stack' }, [
      el('p', { class: 'card-title', text: 'لسه مفيش حاجة الأسبوع ده' }),
      el('p', { class: 'card-sub', text: 'التقرير بيتبني من شغلك إنت: إجاباتك، الغلطات اللي بتتكرر، ونتايج الاختبارات. مفيش أرقام من عندي.' }),
      el('p', { class: 'card-sub', text: 'خلّص مهمتين وارجع هنا، هتلاقي اللي بتغلط فيه والخطة اللي اتظبطت عليه.' }),
      el('button', { class: 'btn btn-primary btn-block', onclick: () => ctx.go('#/today') }, ['ابدأ النهارده'])
    ]));
    return host;
  }

  host.appendChild(el('div', { class: 'stat-grid' }, [
    el('div', { class: 'stat' }, [el('b', { text: fmt.n(week.days.active) }), el('small', { text: 'أيام فيها شغل' })]),
    el('div', { class: 'stat' }, [el('b', { text: fmt.n(week.days.minutes) }), el('small', { text: 'دقيقة' })]),
    el('div', { class: 'stat' }, [el('b', { text: fmt.n(week.days.points) }), el('small', { text: 'نقطة' })])
  ]));

  /* which skills he practised, and how each one went */
  if (week.skills.length) {
    const card = el('div', { class: 'card stack' });
    card.appendChild(el('p', { class: 'card-title', text: 'مهاراتك الأسبوع ده' }));
    week.skills.slice(0, 5).forEach((row) => {
      card.appendChild(el('div', { class: 'stack', style: 'gap: var(--s1)' }, [
        el('div', { class: 'row-between' }, [
          el('span', { class: 'card-sub', text: row.ar }),
          el('span', { class: 'pill' + (row.acc >= 0.8 ? ' good' : ''), text: `${fmt.n(row.c)} من ${fmt.n(row.n)}` })
        ]),
        el('div', { class: 'meter' }, [el('i', { style: `width: ${fmt.pct(row.c, row.n)}%` })])
      ]));
    });
    host.appendChild(card);
  } else {
    host.appendChild(el('div', { class: 'card stack' }, [
      el('p', { class: 'card-title', text: 'مهاراتك الأسبوع ده' }),
      el('p', { class: 'card-sub', text: `اتعمل ${fmt.n(week.days.reviews)} كلمة مراجعة و${fmt.n(week.days.listening)} مهمة استماع. نسبة الصح لكل مهارة بتبدأ تتحسب من أول إجابة بعد التحديث ده.` })
    ]));
  }

  /* what keeps coming back, with the sentence itself */
  if (week.recurring.length) {
    const card = el('div', { class: 'card stack' });
    card.appendChild(el('p', { class: 'card-title', text: 'اللي بتغلط فيه' }));
    week.recurring.slice(0, 3).forEach((group) => {
      const block = el('div', { class: 'stack', style: 'gap: var(--s1)' });
      block.appendChild(el('div', { class: 'row-between' }, [
        el('span', { class: 'rep-line', text: group.ar }),
        el('span', { class: 'pill', text: `${fmt.n(group.count)} مرة` })
      ]));
      const row = group.rows[0];
      if (row) {
        if (row.answer) block.appendChild(el('p', { class: 'rep-en', text: row.answer }));
        if (row.chosen && row.chosen !== row.answer) {
          block.appendChild(el('p', { class: 'rep-line' }, ['كتبت: ', el('span', { class: 'rep-was', dir: 'ltr', text: row.chosen })]));
        }
        if (row.ar && !row.answer) block.appendChild(el('p', { class: 'rep-line', text: row.ar }));
      }
      card.appendChild(block);
    });
    card.appendChild(el('button', {
      class: 'btn btn-block',
      onclick: () => ctx.go('#/session/review')
    }, ['راجع الغلطات دي']));
    host.appendChild(card);
  }

  /* what he passed and what he failed, newest first */
  const results = [...week.passed, ...week.failed].sort((a, b) => b.at - a.at).slice(0, 3);
  if (results.length) {
    const card = el('div', { class: 'card stack' });
    card.appendChild(el('p', { class: 'card-title', text: 'نتايج الأسبوع' }));
    results.forEach((row) => {
      const detail = row.kind === 'unit' ? `${fmt.n(row.ok)} من ${fmt.n(row.total)}` : row.pct != null ? `${fmt.n(row.pct)}٪` : 'تم';
      card.appendChild(el('div', { class: 'row-between' }, [
        el('span', { class: 'card-sub', text: row.label }),
        el('span', { class: 'pill' + (row.passed ? ' good' : ''), text: row.passed ? `عدّيت · ${detail}` : `محتاج تاني · ${detail}` })
      ]));
    });
    host.appendChild(card);
  }

  /* what it changed, built from the two plans rather than described */
  const day = currentDay(state, course);
  const plan = day ? tasksFor(day, course, state.onb, state) : [];
  const plain = day ? tasksFor(day, course, state.onb) : [];
  const added = plan.filter((task) => !plain.some((other) => other.id === task.id));
  const dropped = plain.filter((task) => !plan.some((other) => other.id === task.id));
  const firstNow = plan[0];
  const firstBefore = plain[0];
  const lines = [];
  const promoted = firstNow && firstBefore && firstNow.id !== firstBefore.id ? firstNow.id : '';
  if (promoted) lines.push(`«${TASK_AR[promoted] || firstNow.title}» بقى أول مهمة في يومك.`);
  added.forEach((task) => {
    if (task.id === promoted) return;
    lines.push(`«${TASK_AR[task.id] || task.title}» دخل الخطة عشان المهارة دي.`);
  });
  dropped.forEach((task) => lines.push(`«${TASK_AR[task.id] || task.title}» خرج من يومك الضيق عشان المكان يبقى للي إنت محتاجه.`));
  focus.objectives.slice(0, 2).forEach((objective) => {
    lines.push(`وحدة «${objective.title || objective.unitId}»: بتعرفها لما تشوفها ومش بتنتجها لوحدك، فرجعتلك في الخطة.`);
  });

  const changeCard = el('div', { class: 'card stack' });
  changeCard.appendChild(el('p', { class: 'card-title', text: 'الخطة اتظبطت إزاي' }));
  if (lines.length) {
    lines.slice(0, 3).forEach((line) => changeCard.appendChild(el('p', { class: 'card-sub', text: line })));
  } else {
    changeCard.appendChild(el('p', { class: 'card-sub', text: 'مفيش حاجة محتاجة تتغير الأسبوع ده: مفيش مهارة نازلة ولا غلطة بتتكرر، فالخطة ماشية زي ما هي.' }));
  }
  changeCard.appendChild(el('button', {
    class: 'btn btn-primary btn-block',
    onclick: () => ctx.go('#/today')
  }, ['شوف خطة النهارده']));
  host.appendChild(changeCard);

  return host;
}
