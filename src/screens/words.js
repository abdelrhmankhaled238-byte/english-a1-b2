/* كل الكلمات: the whole bank, filtered by where each word is in the schedule, with the due
   line and the two buttons that move it. Paged rather than capped, so nothing is hidden. */
import { el, clear, toast, fmt, icon } from '../ui.js';
import * as audio from '../audio.js';
import { status, grade, newRecord, todayNumber } from '../srs.js';
import { recordAnswer } from '../stats.js';

const PAGE = 60;

const FILTERS = [
  { id: 'all', label: 'الكل' },
  { id: 'due', label: 'محتاجة مراجعة' },
  { id: 'weak', label: 'ضعيفة' },
  { id: 'mastered', label: 'متقنة' }
];

const MASTERY_AR = { new: 'جديدة', learning: 'بتتعلم', review: 'مراجعة', weak: 'ضعيفة', mastered: 'متقنة' };

/* "بترجع بعد 3 يوم" / "مستنية النهارده" — the line that says when a word comes back */
function dueLine(rec) {
  if (!rec) return 'لسه مش في جدول المراجعة';
  const today = todayNumber();
  const diff = (Number(rec.d) || today) - today;
  if (diff <= 0) return 'مستنية مراجعة النهارده';
  if (diff === 1) return 'بترجع بكرة';
  return `بترجع بعد ${fmt.n(diff)} يوم`;
}

export function wordsScreen(ctx) {
  const { state, course } = ctx;
  const all = Object.values(course.words);
  const host = el('div', { class: 'stack' });
  host.appendChild(el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start', onclick: () => ctx.go('#/drill') }, ['→ اتمرن']));
  host.appendChild(el('div', { class: 'stack' }, [
    el('p', { class: 'screen-title', text: 'كل الكلمات' }),
    el('p', { class: 'card-sub', text: `${fmt.n(all.length)} كلمة في المنهج. صفّيها، اسمعها، وحرّكها في جدول المراجعة.` })
  ]));

  const search = el('input', { class: 'nb-textarea', style: 'min-height:0;height:52px', placeholder: 'دوّر بالإنجليزي أو بالعربي…' });
  const filterRow = el('div', { class: 'row', style: 'flex-wrap: wrap; gap: var(--s2)' });
  let filter = 'all';
  let page = 0;

  host.appendChild(el('div', { class: 'card stack' }, [
    search,
    filterRow,
    el('p', { class: 'card-sub', text: '«عارفها» بتبعدها في الجدول، و«صعبة» بترجّعها بكرة.' })
  ]));

  const list = el('div', { class: 'card' });
  const rows = el('div', { class: 'rows' });
  list.appendChild(rows);
  host.appendChild(list);
  const count = el('p', { class: 'card-sub' });
  host.appendChild(count);
  const pager = el('div', { class: 'row', style: 'gap: var(--s2); justify-content: center' });
  host.appendChild(pager);

  const drawFilters = () => {
    clear(filterRow);
    FILTERS.forEach((f) => {
      filterRow.appendChild(el('button', {
        class: 'pill' + (filter === f.id ? ' good' : ''),
        style: 'padding: 8px 12px',
        'aria-pressed': filter === f.id ? 'true' : 'false',
        onclick: () => { filter = f.id; page = 0; draw(); }
      }, [f.label]));
    });
  };

  const matches = () => {
    const q = (search.value || '').trim().toLowerCase();
    return all.filter((w) => {
      if (q && !w.en.toLowerCase().includes(q) && !w.ar.includes(q)) return false;
      const rec = state.srs[w.id];
      const st = rec ? status(rec) : 'new';
      if (filter === 'due') return !!rec && (Number(rec.d) || 0) <= todayNumber();
      if (filter === 'weak') return st === 'weak';
      if (filter === 'mastered') return st === 'mastered';
      return true;
    });
  };

  const draw = () => {
    drawFilters();
    const items = matches();
    const pages = Math.max(1, Math.ceil(items.length / PAGE));
    if (page >= pages) page = pages - 1;
    const slice = items.slice(page * PAGE, page * PAGE + PAGE);
    clear(rows);
    slice.forEach((w) => {
      const rec = state.srs[w.id];
      const st = rec ? status(rec) : 'new';
      rows.appendChild(el('div', { class: 'stack', style: 'gap: var(--s2); padding: var(--s3) 0; border-bottom: 1px solid var(--line)' }, [
        el('div', { class: 'row-between' }, [
          el('div', { class: 'stack', style: 'gap: 2px' }, [
            el('b', { dir: 'ltr', text: w.en }),
            el('small', { class: 'card-sub', text: `${w.ar} · الأسبوع ${fmt.n(w.week)}` }),
            el('small', { class: 'card-sub', text: dueLine(rec) })
          ]),
          el('span', { class: 'pill' + (st === 'mastered' ? ' good' : ''), text: MASTERY_AR[st] || st })
        ]),
        el('div', { class: 'row', style: 'gap: var(--s2)' }, [
          el('button', { class: 'btn btn-ghost', onclick: () => audio.play(w.en, { voice: state.voice || 'f' }) }, [icon('speaker'), ' اسمع']),
          el('button', {
            class: 'btn',
            onclick: () => {
              state.srs[w.id] = grade(state.srs[w.id] || newRecord(), 'easy');
              recordAnswer(state, 'vocab', true);
              ctx.save();
              toast(`«${w.en}» عارفها، هترجع بعد ${fmt.n(state.srs[w.id].i)} يوم`);
              draw();
            }
          }, ['عارفها']),
          el('button', {
            class: 'btn',
            onclick: () => {
              state.srs[w.id] = grade(state.srs[w.id] || newRecord(), 'again');
              recordAnswer(state, 'vocab', false);
              ctx.save();
              toast(`«${w.en}» في بنك الصعب، بترجع بكرة`);
              draw();
            }
          }, ['صعبة'])
        ])
      ]));
    });
    if (!items.length) {
      rows.appendChild(el('p', { class: 'empty', text: 'مفيش كلمة في التصنيف ده. غيّر التصنيف أو امسح البحث.' }));
    }
    count.textContent = `${fmt.n(items.length)} كلمة · صفحة ${fmt.n(page + 1)} من ${fmt.n(pages)}`;
    clear(pager);
    if (pages > 1) {
      pager.appendChild(el('button', { class: 'btn', disabled: page === 0, onclick: () => { page -= 1; draw(); } }, ['اللي قبله']));
      pager.appendChild(el('button', { class: 'btn', disabled: page >= pages - 1, onclick: () => { page += 1; draw(); } }, ['التالي']));
    }
  };
  search.addEventListener('input', () => { page = 0; draw(); });
  draw();
  return host;
}
