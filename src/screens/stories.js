/* Stories, scenes and songs from the old app's own content file. The Arabic runs beside the
   English line by line, and each story ends with its questions. */
import { el, clear, toast, fmt, icon } from '../ui.js';
import * as audio from '../audio.js';

let cache = null;
async function load() {
  if (cache) return cache;
  const res = await fetch('content/extras.json');
  cache = await res.json();
  return cache;
}

const voice = (ctx) => ctx.state.voice || 'f';

export function storiesScreen(ctx, params) {
  const host = el('div', { class: 'stack' });
  const kind = (params && params[0]) || 'stories';
  const id = params && params[1];
  host.appendChild(el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start', onclick: () => ctx.go(id ? `#/${kind}` : '#/drill') }, ['→ رجوع']));

  const box = el('div', { class: 'stack' });
  host.appendChild(box);

  load().then((data) => {
    const list = data[kind === 'scenes' ? 'SCENES' : kind === 'songs' ? 'SONGS' : 'STORIES'] || [];
    if (id) { renderOne(data, kind, id); return; }
    clear(box);
    box.appendChild(el('div', { class: 'stack' }, [
      el('p', { class: 'screen-title', text: kind === 'scenes' ? 'مشاهد' : kind === 'songs' ? 'أغاني' : 'قصص' }),
      el('p', { class: 'screen-sub', text: kind === 'scenes' ? 'مشاهد قصيرة من الحياة اليومية.' : kind === 'songs' ? 'أغاني تسمعها وتتعلم منها.' : 'قصص متدرجة من A1 لـ B2، وبعدها أسئلة.' })
    ]));
    list.forEach((item) => {
      box.appendChild(el('button', { class: 'card card-tight', style: 'text-align:right; width:100%', onclick: () => ctx.go(`#/${kind}/${item.id}`) }, [
        el('div', { class: 'row-between' }, [
          el('div', { class: 'stack' }, [
            el('p', { class: 'card-title', text: item.title }),
            el('p', { class: 'card-sub', text: (item.en && item.en[0] ? String(item.en[0]).slice(0, 70) : '') + '…' })
          ]),
          el('span', { class: 'pill', text: item.level || '' })
        ])
      ]));
    });
  }).catch(() => {
    clear(box);
    box.appendChild(el('div', { class: 'card' }, [el('p', { class: 'card-sub', text: 'المحتوى ده مش محمّل.' })]));
  });

  function renderOne(data, kind2, wanted) {
    const list = data[kind2 === 'scenes' ? 'SCENES' : kind2 === 'songs' ? 'SONGS' : 'STORIES'] || [];
    const item = list.find((x) => x.id === wanted);
    clear(box);
    if (!item) {
      box.appendChild(el('div', { class: 'card' }, [el('p', { class: 'card-sub', text: 'مش لاقي العنصر ده.' })]));
      return;
    }
    box.appendChild(el('p', { class: 'screen-title', text: item.title }));
    box.appendChild(el('p', { class: 'screen-sub', text: item.level || '' }));

    (item.en || []).forEach((line, i) => {
      box.appendChild(el('div', { class: 'card stack', style: 'gap: var(--s2)' }, [
        el('p', { dir: 'ltr', style: 'font-size: var(--fs-body)', text: line }),
        el('p', { class: 'card-sub', text: (item.ar || [])[i] || '' }),
        el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start', onclick: () => audio.play(line, { voice: voice(ctx) }) }, [icon('speaker'), ' اسمع'])
      ]));
    });

    const qs = item.qs || [];
    if (qs.length) {
      const quiz = el('div', { class: 'card stack' }, [el('p', { class: 'card-title', text: 'أسئلة' })]);
      let answered = 0;
      qs.forEach((q) => {
        const block = el('div', { class: 'stack', style: 'gap: var(--s2); padding: var(--s2) 0' }, [
          el('p', { dir: 'ltr', style: 'font-weight:600', text: q.q })
        ]);
        const grid = el('div', { class: 'answer-grid' });
        let done = false;
        (q.opts || []).forEach((opt, oi) => {
          grid.appendChild(el('button', {
            class: 'answer',
            onclick: (e) => {
              if (done) return;
              done = true;
              const ok = oi === q.ans;
              e.currentTarget.classList.add(ok ? 'ok' : 'no');
              if (!ok) [...grid.children].forEach((b, bi) => { if (bi === q.ans) b.classList.add('ok'); });
              answered += 1;
              if (answered === qs.length) toast('خلصت القصة وأسئلتها', 2600);
            }
          }, [opt]));
        });
        block.appendChild(grid);
        quiz.appendChild(block);
      });
      box.appendChild(quiz);
    }
  }

  return host;
}
