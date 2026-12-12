import { el, fmt, ratio } from '../ui.js';
import { status, dueCards } from '../srs.js';
import { streakOf } from './today.js';
import { skillStats, lastDays } from '../stats.js';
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
