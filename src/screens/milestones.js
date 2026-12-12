/* اللي وصلت ليه: abilities and achievements, with the numbers that are still missing shown,
   so it reads as a list of next steps rather than a wall of locked badges. */
import { el, fmt, ratio } from '../ui.js';
import { abilities, achievements, ABILITY_AR, skillName, bestStreak } from '../milestones.js';

export function milestonesScreen(ctx) {
  const state = ctx.state;
  const host = el('div', { class: 'stack' });
  host.appendChild(el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start', onclick: () => ctx.go('#/progress') }, ['→ تقدمي']));

  const ach = achievements(state);
  const got = ach.filter((a) => a.got).length;
  host.appendChild(el('div', { class: 'stack' }, [
    el('p', { class: 'screen-title', text: 'اللي وصلت ليه' }),
    el('p', { class: 'screen-sub', text: `${fmt.n(got)} من ${fmt.n(ach.length)} إنجاز، و${fmt.n(bestStreak(state))} يوم أطول ستريك ليك.` })
  ]));

  host.appendChild(el('div', { class: 'card stack' }, [
    el('p', { class: 'card-title', text: 'إنجازات' }),
    ...ach.map((a) => el('div', { class: 'row-between', style: 'gap: var(--s2); align-items: flex-start' }, [
      el('div', { class: 'stack', style: 'gap: 2px' }, [
        el('b', { text: a.ar }),
        el('small', { class: 'card-sub', text: a.got ? 'وصلتها' : a.hint })
      ]),
      a.got
        ? el('span', { class: 'pill good', text: 'تم' })
        : el('span', { class: 'pill' }, [ratio(a.have, a.need)])
    ]))
  ]));

  const ab = abilities(state);
  const done = ab.filter((a) => a.status === 'done').length;
  host.appendChild(el('div', { class: 'card stack' }, [
    el('p', { class: 'card-title', text: `قدرات (${fmt.n(done)} من ${fmt.n(ab.length)})` }),
    ...ab.map((a) => el('div', { class: 'stack', style: 'gap: 2px; padding: var(--s2) 0; border-top: 1px solid var(--line)' }, [
      el('div', { class: 'row-between' }, [
        el('b', { text: a.ar }),
        el('span', { class: 'pill' + (a.status === 'done' ? ' good' : ''), text: ABILITY_AR[a.status] })
      ]),
      el('small', { class: 'card-sub', text: `${a.cefr} · ${skillName(a.skill)}` }),
      ...a.checks.map((c) => el('small', { class: 'card-sub', text: `${c.ok ? '✓' : '•'} ${c.ar}` }))
    ]))
  ]));

  return host;
}
