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

/* A story has English lines; a scene has where/what; a song has an artist. One row per item
   must say something real, not a lone ellipsis. */
function subtitle(item, kind) {
  const cut = (t, n = 80) => String(t || '').slice(0, n);
  if (kind === 'scenes') return cut(item.where || item.what || item.why);
  if (kind === 'songs') return cut([item.artist, item.year].filter(Boolean).join(' · ') || item.tip);
  return (item.en && item.en[0] ? cut(item.en[0], 70) : '') + '…';
}

function lineCard(text, ar, onSpeak) {
  const row = el('div', { class: 'card stack', style: 'gap: var(--s2)' }, [
    el('p', { dir: 'ltr', style: 'font-size: var(--fs-body)', text })
  ]);
  if (ar) row.appendChild(el('p', { class: 'card-sub', text: ar }));
  if (onSpeak) row.appendChild(el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start', onclick: onSpeak }, [icon('speaker'), ' اسمع']));
  return row;
}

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
            el('p', { class: 'card-sub', text: subtitle(item, kind) })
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

    if (kind2 === 'scenes') {
      const facts = [
        ['المكان', item.where],
        ['إيه اللي تعمله', item.what],
        ['ليه مفيد', item.why]
      ].filter(([, v]) => v);
      facts.forEach(([label, value]) => {
        box.appendChild(el('div', { class: 'card stack', style: 'gap: var(--s2)' }, [
          el('p', { class: 'card-sub', text: label }),
          el('p', { style: 'font-size: var(--fs-body)', text: value })
        ]));
      });
      (item.listen || []).forEach((line) => box.appendChild(lineCard(line, '', null)));
      const back = el('button', { class: 'btn btn-primary btn-block', onclick: () => ctx.go('#/scenes') }, ['→ كل المشاهد']);
      box.appendChild(back);
      return;
    }

    if (kind2 === 'songs') {
      box.appendChild(el('div', { class: 'card stack', style: 'gap: var(--s2)' }, [
        el('p', { class: 'card-title', text: [item.artist, item.year].filter(Boolean).join(' · ') || 'الأغنية' }),
        ...(item.listen || []).map((line) => el('p', { class: 'card-sub', text: line }))
      ]));
      (item.repeat || []).forEach((phrase) => {
        /* the shipped recordings are the course's own words and sentences; a song phrase is
           not in them, so it plays in the device voice and says so instead of looking broken */
        const shipped = !!audio.clipFor(phrase, voice(ctx));
        box.appendChild(el('div', { class: 'card row-between' }, [
          el('p', { dir: 'ltr', style: 'font-weight:600', text: phrase }),
          el('button', { class: 'btn', onclick: () => audio.play(phrase, { voice: voice(ctx) }) }, [
            icon('speaker'),
            shipped ? ' اسمع' : ' اسمع (صوت الجهاز)'
          ])
        ]));
      });
      if (item.tip) box.appendChild(el('div', { class: 'card' }, [el('p', { class: 'card-sub', text: item.tip })]));
      box.appendChild(el('button', { class: 'btn btn-primary btn-block', onclick: () => ctx.go('#/songs') }, ['→ كل الأغاني']));
      return;
    }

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
