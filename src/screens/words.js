/* كل الكلمات: browse the whole bank, filter it, hear any word, and see where it is taught. */
import { el, clear, fmt, icon } from '../ui.js';
import * as audio from '../audio.js';

export function wordsScreen(ctx) {
  const { state, course } = ctx;
  const all = Object.values(course.words);
  const host = el('div', { class: 'stack' });
  host.appendChild(el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start', onclick: () => ctx.go('#/drill') }, ['→ اتمرن']));
  host.appendChild(el('div', { class: 'stack' }, [
    el('p', { class: 'screen-title', text: 'كل الكلمات' }),
    el('p', { class: 'card-sub', text: `${fmt.n(all.length)} كلمة في المنهج. دوّر على أي كلمة واسمعلها.` })
  ]));

  const search = el('input', { class: 'nb-textarea', style: 'min-height:0;height:52px', placeholder: 'دوّر بالإنجليزي أو بالعربي…' });
  host.appendChild(el('div', { class: 'card stack' }, [
    search,
    el('p', { class: 'card-sub', text: 'الكلمة اللي في جدول مراجعتك عليها نقطة خضرا.' })
  ]));

  const list = el('div', { class: 'card' });
  const rows = el('div', { class: 'rows' });
  list.appendChild(rows);
  host.appendChild(list);
  const count = el('p', { class: 'card-sub' });
  host.appendChild(count);

  const draw = () => {
    const q = (search.value || '').trim().toLowerCase();
    const items = q ? all.filter((w) => w.en.toLowerCase().includes(q) || w.ar.includes(q)) : all;
    clear(rows);
    items.slice(0, 120).forEach((w) => {
      const inSchedule = !!state.srs[w.id];
      rows.appendChild(el('div', { class: 'rowitem' }, [
        el('span', { class: 'rowitem-main' }, [
          el('b', { dir: 'ltr', text: w.en }),
          el('small', { text: `${w.ar} · الأسبوع ${fmt.n(w.week)}` })
        ]),
        inSchedule ? el('span', { class: 'pill good', text: 'في المراجعة' }) : null,
        el('button', { class: 'icon-btn', onclick: () => audio.play(w.en, { voice: state.voice || 'f' }) }, [icon('speaker')])
      ]));
    });
    count.textContent = items.length > 120
      ? `بتبين ${fmt.n(120)} من ${fmt.n(items.length)} كلمة. ضيّق البحث أكتر.`
      : `${fmt.n(items.length)} كلمة`;
  };
  search.addEventListener('input', draw);
  draw();
  return host;
}
