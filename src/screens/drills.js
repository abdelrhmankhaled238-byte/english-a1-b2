/* Three small drills the old app had and this one did not: cloze on the word's own example
   sentence, a five-pair memory match, and a word builder from shuffled letters. All of them
   grade the word in the schedule and count into the skill numbers like every other answer. */
import { el, clear, toast, fmt, icon } from '../ui.js';
import * as audio from '../audio.js';
import { grade, newRecord } from '../srs.js';
import { recordAnswer, logDay } from '../stats.js';

const voice = (ctx) => ctx.state.voice || 'f';

function shuffle(list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const wordsOf = (ctx) => Object.values(ctx.course.words || {}).filter((w) => w && w.en && w.ex);
const weekOf = (ctx) => {
  const day = ctx.course.days.find((d) => d.words.length) || ctx.course.days[0];
  return (day ? day.words : []).map((id) => ctx.course.words[id]).filter(Boolean);
};

function header(ctx, title, sub, back = '#/drill') {
  return el('div', { class: 'stack' }, [
    el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start', onclick: () => ctx.go(back) }, ['→ اتمرن']),
    el('p', { class: 'screen-title', text: title }),
    el('p', { class: 'screen-sub', text: sub })
  ]);
}

function gradeWord(ctx, word, ok) {
  if (!word) return;
  const rec = ctx.state.srs[word.id] || newRecord();
  ctx.state.srs[word.id] = grade(rec, ok ? 'good' : 'again');
  recordAnswer(ctx.state, 'vocab', ok);
  logDay(ctx.state, { v: 1 });
  ctx.save();
}

/* ---------------- cloze ---------------- */
export function clozeScreen(ctx) {
  const pool = weekOf(ctx).filter((w) => w.ex && w.en);
  const host = el('div', { class: 'stack' });
  host.appendChild(header(ctx, 'كمّل الجملة', 'الكلمة الناقصة من جملة الكلمة نفسها.'));
  const body = el('div', { class: 'stack' });
  host.appendChild(body);
  if (pool.length < 3) {
    body.appendChild(el('div', { class: 'card' }, [el('p', { class: 'card-sub', text: 'مفيش كلمات كفاية في الأسبوع ده.' })]));
    return host;
  }
  const items = shuffle(pool).slice(0, 8);
  let i = 0;
  let right = 0;
  const draw = () => {
    clear(body);
    if (i >= items.length) {
      body.appendChild(el('div', { class: 'card stack' }, [
        el('p', { class: 'card-title', text: 'خلصت' }),
        el('p', { class: 'card-sub', text: `عرفت ${fmt.n(right)} من ${fmt.n(items.length)}.` }),
        el('button', { class: 'btn btn-primary btn-block', onclick: () => ctx.go('#/drill') }, ['→ اتمرن'])
      ]));
      return;
    }
    const w = items[i];
    const blank = w.ex.replace(new RegExp(`\\b${w.en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i'), '____');
    const distractors = shuffle(pool.filter((o) => o.id !== w.id)).slice(0, 2).map((o) => o.en);
    const options = shuffle([w.en, ...distractors]);
    let done = false;
    body.appendChild(el('p', { class: 'screen-sub', text: `${fmt.n(i + 1)} من ${fmt.n(items.length)}` }));
    body.appendChild(el('p', { class: 'card-title', dir: 'ltr', text: blank.includes('____') ? blank : `${w.ex} (____)` }));
    body.appendChild(el('p', { class: 'card-sub', text: w.ar }));
    const grid = el('div', { class: 'answer-grid', style: 'margin-top: var(--s3)' });
    options.forEach((option) => {
      grid.appendChild(el('button', {
        class: 'answer',
        onclick: (e) => {
          if (done) return;
          done = true;
          const ok = option === w.en;
          if (ok) right += 1;
          e.currentTarget.classList.add(ok ? 'ok' : 'no');
          if (!ok) [...grid.children].forEach((b) => { if (b.textContent === w.en) b.classList.add('ok'); });
          gradeWord(ctx, w, ok);
          body.appendChild(el('p', { class: ok ? 'pill good' : 'pill', style: 'width: fit-content', text: ok ? 'صح' : `الصح: ${w.en}` }));
          body.appendChild(el('button', { class: 'btn btn-ghost', onclick: () => audio.play(w.ex, { voice: voice(ctx) }) }, [icon('speaker'), ' اسمع الجملة كاملة']));
          body.appendChild(el('button', { class: 'btn btn-primary btn-block', onclick: () => { i += 1; draw(); } }, [i + 1 >= items.length ? 'شوف النتيجة' : 'التالي']));
        }
      }, [option]));
    });
    body.appendChild(grid);
  };
  draw();
  return host;
}

/* ---------------- memory match ---------------- */
export function matchScreen(ctx) {
  const pool = shuffle(wordsOf(ctx).filter((w) => w.ar)).slice(0, 5);
  const host = el('div', { class: 'stack' });
  host.appendChild(header(ctx, 'لعب الذاكرة', 'خمس أزواج: الكلمة الإنجليزي ومعناها. لاقي كل زوج.'));
  const body = el('div', { class: 'stack' });
  host.appendChild(body);
  if (pool.length < 5) {
    body.appendChild(el('div', { class: 'card' }, [el('p', { class: 'card-sub', text: 'مفيش كلمات كفاية.' })]));
    return host;
  }
  const cards = shuffle(pool.flatMap((w) => [
    { key: w.id, text: w.en, ltr: true, word: w },
    { key: w.id, text: w.ar, ltr: false, word: w }
  ]));
  const state = { open: [], matched: new Set(), moves: 0 };
  const grid = el('div', { class: 'match-grid' });
  const status = el('p', { class: 'card-sub', text: 'اختار كرتين' });
  const draw = () => {
    clear(grid);
    cards.forEach((card, index) => {
      const isOpen = state.open.includes(index) || state.matched.has(card.key);
      grid.appendChild(el('button', {
        class: 'answer' + (isOpen ? ' ok' : ''),
        style: 'min-height: 56px',
        dir: card.ltr ? 'ltr' : 'auto',
        disabled: state.matched.has(card.key),
        onclick: () => {
          if (state.open.includes(index) || state.matched.has(card.key)) return;
          state.open.push(index);
          if (state.open.length === 2) {
            state.moves += 1;
            const [a, b] = state.open;
            if (cards[a].key === cards[b].key) {
              state.matched.add(cards[a].key);
              gradeWord(ctx, cards[a].word, true);
              state.open = [];
              if (state.matched.size === pool.length) {
                draw();
                body.appendChild(el('div', { class: 'card stack' }, [
                  el('p', { class: 'card-title', text: 'خلصت الأزواج الخمسة' }),
                  el('p', { class: 'card-sub', text: `في ${fmt.n(state.moves)} حركة.` }),
                  el('button', { class: 'btn btn-primary btn-block', onclick: () => ctx.go('#/drill') }, ['→ اتمرن'])
                ]));
                toast('خلصت اللعب');
                return;
              }
            } else {
              setTimeout(() => { state.open = []; draw(); }, 700);
            }
          }
          draw();
        }
      }, [isOpen ? card.text : '؟']));
    });
    status.textContent = `حركات: ${fmt.n(state.moves)} · أزواج: ${fmt.n(state.matched.size)} من ${fmt.n(pool.length)}`;
  };
  body.appendChild(status);
  body.appendChild(grid);
  draw();
  return host;
}

/* ---------------- word builder ---------------- */
export function builderScreen(ctx) {
  const pool = shuffle(wordsOf(ctx).filter((w) => /^[a-z]+$/i.test(w.en) && w.en.length >= 4 && w.en.length <= 9)).slice(0, 6);
  const host = el('div', { class: 'stack' });
  host.appendChild(header(ctx, 'كوّن الكلمة', 'الحروف مبعترة. رتّبها تطلع الكلمة.'));
  const body = el('div', { class: 'stack' });
  host.appendChild(body);
  if (!pool.length) {
    body.appendChild(el('div', { class: 'card' }, [el('p', { class: 'card-sub', text: 'مفيش كلمات كفاية.' })]));
    return host;
  }
  let i = 0;
  let built = '';
  let tiles = [];
  const draw = () => {
    clear(body);
    if (i >= pool.length) {
      body.appendChild(el('div', { class: 'card stack' }, [
        el('p', { class: 'card-title', text: 'خلصت' }),
        el('button', { class: 'btn btn-primary btn-block', onclick: () => ctx.go('#/drill') }, ['→ اتمرن'])
      ]));
      return;
    }
    const w = pool[i];
    /* the tiles are fixed per word: rebuilding them on every redraw put the used letter back */
    if (!tiles.length) tiles = shuffle(w.en.toLowerCase().split(''));
    body.appendChild(el('p', { class: 'screen-sub', text: `${fmt.n(i + 1)} من ${fmt.n(pool.length)}` }));
    body.appendChild(el('p', { class: 'card-title', text: w.ar }));
    body.appendChild(el('p', { class: 'card-sub', text: `${fmt.n(w.en.length)} حرف` }));
    const slot = el('p', { dir: 'ltr', style: 'font-size: 1.4rem; font-weight: 700; min-height: 2rem', text: built || '—' });
    body.appendChild(slot);
    const row = el('div', { class: 'row', style: 'flex-wrap: wrap; gap: var(--s2); margin-top: var(--s3)' });
    tiles.forEach((ch, index) => {
      row.appendChild(el('button', {
        class: 'answer',
        style: 'min-width: 44px',
        onclick: () => { if (built.length >= w.en.length) return; built += ch; tiles.splice(index, 1); check(); }
      }, [ch]));
    });
    body.appendChild(row);
    const actions = el('div', { class: 'row', style: 'gap: var(--s2); margin-top: var(--s3)' });
    actions.appendChild(el('button', { class: 'btn', onclick: () => {
      const last = built.slice(-1);
      built = built.slice(0, -1);
      if (last) tiles.push(last);
      draw();
    } }, ['امسح حرف']));
    actions.appendChild(el('button', { class: 'btn', onclick: () => audio.play(w.en, { voice: voice(ctx) }) }, [icon('speaker'), ' اسمع']));
    body.appendChild(actions);
    function check() {
      if (built.length < w.en.length) { draw(); return; }
      const ok = built.toLowerCase() === w.en.toLowerCase();
      gradeWord(ctx, w, ok);
      draw();
      body.appendChild(el('p', { class: ok ? 'pill good' : 'pill', style: 'width: fit-content', text: ok ? 'صح' : `الصح: ${w.en}` }));
      body.appendChild(el('button', {
        class: 'btn btn-primary btn-block',
        onclick: () => { i += 1; built = ''; tiles = []; draw(); }
      }, [i + 1 >= pool.length ? 'خلصت' : 'التالي']));
    }
  };
  draw();
  return host;
}
