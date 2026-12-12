/* Three of the old app's tasks, rebuilt on the new shell: the week's reading, the week's
   writing prompt, and sentence ordering. Each keeps its empty state inside its own card. */
import { el, clear, toast, fmt, icon } from '../ui.js';
import { grade, newRecord } from '../srs.js';
import { markDone } from '../plan.js';
import * as audio from '../audio.js';
import { weekNo as parseWeek } from '../data.js';

const voice = (ctx) => ctx.state.voice || 'f';

function shuffle(list) {
  const out = (list || []).slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function questions(raw) {
  if (!raw) return [];
  const list = Array.isArray(raw) ? raw : String(raw).split('\n').filter(Boolean);
  return list.map((line, i) => {
    if (typeof line === 'object') return line;
    const [q, ...options] = String(line).split('|').map((p) => p.trim());
    return { id: 'q' + i, q, options, answer: options[0] };
  });
}

function header(ctx, title, sub, back) {
  return el('div', { class: 'stack' }, [
    el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start', onclick: () => ctx.go(back) }, ['→ رجوع']),
    el('p', { class: 'screen-title', text: title }),
    el('p', { class: 'screen-sub', text: sub })
  ]);
}

/* ---------------- reading ---------------- */
export function readingScreen(ctx, params) {
  const weekNo = parseWeek(params && params[0]);
  const week = ctx.course.weeks[weekNo - 1] || ctx.course.weeks[0];
  const reading = week.reading;
  const host = el('div', { class: 'stack' });
  host.appendChild(header(ctx, 'قراءة', `الأسبوع ${fmt.n(week.n)} · ${week.title}`, `#/learn/${week.n}`));

  if (!reading) {
    host.appendChild(el('div', { class: 'card' }, [el('p', { class: 'card-sub', text: 'الأسبوع ده مفيهوش نص قراءة.' })]));
    return host;
  }

  const textCard = el('div', { class: 'card stack' }, [
    el('p', { class: 'card-title', text: reading.title || 'النص' }),
    el('p', { class: 'reading-text', dir: 'ltr', text: reading.text || '' })
  ]);
  host.appendChild(textCard);

  const wordsCard = el('div', { class: 'card stack' }, [
    el('p', { class: 'card-title', text: 'كلمات صعبة في النص' })
  ]);
  week.words.slice(0, 8).map((id) => ctx.course.words[id]).filter(Boolean).forEach((w) => {
    wordsCard.appendChild(el('div', { class: 'rowitem' }, [
      el('span', { class: 'rowitem-main' }, [el('b', { dir: 'ltr', text: w.en }), el('small', { text: w.ar })]),
      el('button', { class: 'icon-btn', onclick: () => audio.play(w.en, { voice: voice(ctx) }) }, [icon('speaker')])
    ]));
  });
  host.appendChild(wordsCard);

  const qs = questions(reading.qs);
  const quiz = el('div', { class: 'card stack' });
  quiz.appendChild(el('p', { class: 'card-title', text: 'أسئلة على النص' }));
  if (!qs.length) {
    quiz.appendChild(el('p', { class: 'card-sub', text: 'النص ده مفيهوش أسئلة.' }));
  }
  let answered = 0;
  qs.forEach((item) => {
    const block = el('div', { class: 'stack', style: 'gap: var(--s2); padding: var(--s2) 0' }, [
      el('p', { dir: 'ltr', style: 'font-weight:600', text: item.q })
    ]);
    const grid = el('div', { class: 'answer-grid' });
    let done = false;
    shuffle(item.options).forEach((option) => {
      grid.appendChild(el('button', {
        class: 'answer',
        onclick: (e) => {
          if (done) return;
          done = true;
          const ok = option === item.answer;
          e.currentTarget.classList.add(ok ? 'ok' : 'no');
          if (!ok) [...grid.children].forEach((b) => { if (b.textContent === item.answer) b.classList.add('ok'); });
          answered += 1;
          if (answered === qs.length) {
            const points = markDone(ctx.state, { week: week.n, n: 1 }, 'reading', 6) ? 6 : 0;
            ctx.state.xp += points;
            ctx.save();
            toast(points ? `خلصت القراءة، خدت ${fmt.n(points)} نقطة` : 'خلصت القراءة');
          }
        }
      }, [option]));
    });
    block.appendChild(grid);
    quiz.appendChild(block);
  });
  host.appendChild(quiz);
  return host;
}

/* ---------------- writing ---------------- */
/* What a screen can honestly check without a model: capital letter, full stop, a real
   sentence length, the pronoun I written as a capital, and whether the words of the model
   answer show up at all. Every note is one specific thing he can fix. */
export function assessWriting(text, model) {
  const modelWords = new Set(String(model || '').toLowerCase().match(/[a-z']+/g) || []);
  const rows = String(text || '')
    .split(/(?<=[.!?])\s+|\n+/)
    .map((t) => t.trim())
    .filter(Boolean)
    .map((sentence) => {
      const notes = [];
      const words = sentence.match(/[A-Za-z']+/g) || [];
      if (!/^[A-Z"']/.test(sentence)) notes.push('ابدأ الجملة بحرف كبير.');
      if (!/[.!?]$/.test(sentence)) notes.push('اقفل الجملة بنقطة.');
      if (words.length < 3) notes.push('الجملة قصيرة أوي؛ خليها 3 كلمات على الأقل.');
      if (/\bi\b/.test(sentence)) notes.push('الضمير I بيتكتب كابيتال دايمًا.');
      if (modelWords.size) {
        const hit = words.filter((w) => modelWords.has(w.toLowerCase())).length;
        if (words.length && hit / words.length < 0.3) notes.push('جرّب تستخدم كلمات من نموذج الإجابة، أو كلمات الأسبوع.');
      }
      return { text: sentence, ok: notes.length === 0, notes };
    });
  return { rows, ok: rows.filter((r) => r.ok).length, total: rows.length };
}

export function writingScreen(ctx, params) {
  const weekNo = parseWeek(params && params[0]);
  const week = ctx.course.weeks[weekNo - 1] || ctx.course.weeks[0];
  const raw = week.write;
  const prompt = Array.isArray(raw) ? raw[0] : String(raw || '').split('|')[0];
  const model = Array.isArray(raw) ? raw[1] : String(raw || '').split('|')[1] || '';
  const host = el('div', { class: 'stack' });
  host.appendChild(header(ctx, 'كتابة', `الأسبوع ${fmt.n(week.n)} · ${week.title}`, `#/learn/${week.n}`));

  const card = el('div', { class: 'card stack' });
  if (!prompt) {
    card.appendChild(el('p', { class: 'card-sub', text: 'الأسبوع ده مفيهوش مهمة كتابة.' }));
    host.appendChild(card);
    return host;
  }
  card.appendChild(el('p', { class: 'card-title', text: 'اكتب' }));
  card.appendChild(el('p', { class: 'card-sub', text: prompt }));
  const draftKey = `w${week.n}`;
  const drafts = ctx.state.drafts || (ctx.state.drafts = {});
  const area = el('textarea', { class: 'nb-textarea', dir: 'ltr', placeholder: 'Write here…' });
  area.value = drafts[draftKey] || '';
  /* what he types is kept as he types, so leaving and coming back does not lose it */
  area.addEventListener('input', () => {
    drafts[draftKey] = area.value;
    ctx.save();
  });
  card.appendChild(area);
  const modelCard = el('div', { class: 'card stack is-hidden' }, [
    el('p', { class: 'card-title', text: 'نموذج للإجابة' }),
    el('p', { class: 'card-sub', dir: 'ltr', text: model || 'مفيش نموذج محفوظ للأسبوع ده.' })
  ]);
  const marks = el('div', { class: 'stack' });
  card.appendChild(marks);
  card.appendChild(el('button', {
    class: 'btn btn-primary btn-block',
    onclick: () => {
      const text = (area.value || '').trim();
      if (text.length < 10) { toast('اكتب جملتين على الأقل الأول'); return; }
      clear(marks);
      const review = assessWriting(text, model);
      review.rows.forEach((row) => {
        marks.appendChild(el('div', { class: 'card stack', style: 'gap: var(--s2)' }, [
          el('p', { dir: 'ltr', style: 'font-size: var(--fs-body)', text: row.text }),
          el('p', { class: row.ok ? 'pill good' : 'pill', text: row.ok ? 'صح' : 'محتاجة شغل' }),
          ...(row.notes.length ? row.notes.map((n) => el('p', { class: 'card-sub', text: n })) : [])
        ]));
      });
      marks.appendChild(el('p', { class: 'card-sub', text: `${fmt.n(review.ok)} من ${fmt.n(review.total)} جملة سليمة.` }));
      modelCard.classList.remove('is-hidden');
      const passed = review.ok > 0 && review.ok * 2 >= review.total;
      const points = passed && markDone(ctx.state, { week: week.n, n: 1 }, 'writing', 6) ? 6 : 0;
      ctx.state.xp += points;
      ctx.save();
      if (points) toast(`اتسجلت، خدت ${fmt.n(points)} نقطة`);
      else if (passed) toast('اتسجلت قبل كده');
      else toast('شوف الملاحظات تحت كل جملة، وصحّح وأسلّم تاني', 5000);
    }
  }, ['سلّم وصحّحلي']));
  host.appendChild(card);
  host.appendChild(modelCard);
  return host;
}

/* ---------------- sentence ordering ---------------- */
export function orderScreen(ctx, params) {
  const weekNo = parseWeek(params && params[0]);
  const week = ctx.course.weeks[weekNo - 1] || ctx.course.weeks[0];
  const items = week.words.slice(0, 4).map((id) => ctx.course.words[id]).filter(Boolean);
  const host = el('div', { class: 'stack' });
  host.appendChild(header(ctx, 'رتّب الجملة', `الأسبوع ${fmt.n(week.n)}`, `#/learn/${week.n}`));

  if (!items.length) {
    host.appendChild(el('div', { class: 'card' }, [el('p', { class: 'card-sub', text: 'مفيش جمل في الأسبوع ده.' })]));
    return host;
  }

  let i = 0;
  const card = el('div', { class: 'card stack' });
  host.appendChild(card);

  const shuffle = (list) => {
    const out = list.slice();
    for (let k = out.length - 1; k > 0; k--) {
      const j = Math.floor(Math.random() * (k + 1));
      [out[k], out[j]] = [out[j], out[k]];
    }
    return out;
  };

  const show = () => {
    clear(card);
    if (i >= items.length) {
      const points = markDone(ctx.state, { week: week.n, n: 1 }, 'order', 6) ? 6 : 0;
      ctx.state.xp += points;
      ctx.save();
      card.appendChild(el('p', { class: 'card-title', text: 'خلصت التمرين' }));
      card.appendChild(el('p', { class: 'card-sub', text: points ? `خدت ${fmt.n(points)} نقطة` : 'تمام' }));
      card.appendChild(el('button', { class: 'btn btn-primary btn-block', onclick: () => ctx.go('#/drill') }, ['رجوع لاتمرن']));
      return;
    }
    const w = items[i];
    const target = String(w.ex).replace(/[.,!?]/g, '').split(/\s+/).filter(Boolean);
    let picked = [];
    const built = el('p', { class: 'word-ex', style: 'min-height:2.4em', text: ' ' });
    const pool = el('div', { class: 'answer-grid' });

    const draw = () => {
      built.textContent = picked.join(' ') || ' ';
      clear(pool);
      shuffle(target.map((word, idx) => ({ word, idx }))).forEach(({ word, idx }) => {
        if (picked.includes(word + '#' + idx)) return;
        pool.appendChild(el('button', {
          class: 'answer',
          onclick: () => {
            picked.push(word + '#' + idx);
            draw();
            if (picked.length === target.length) {
              const ok = picked.map((p) => p.split('#')[0]).join(' ') === target.join(' ');
              toast(ok ? 'صح' : `الصح: ${w.ex}`, 3200);
              const rec = ctx.state.srs[w.id] || newRecord();
              ctx.state.srs[w.id] = grade(rec, ok ? 'good' : 'again');
              setTimeout(() => { i += 1; picked = []; show(); }, ok ? 700 : 1900);
            }
          }
        }, [word]));
      });
    };

    card.appendChild(el('p', { class: 'screen-sub', text: `${fmt.n(i + 1)} من ${fmt.n(items.length)}` }));
    card.appendChild(built);
    card.appendChild(pool);
    card.appendChild(el('div', { class: 'row', style: 'gap: var(--s2)' }, [
      el('button', { class: 'btn', onclick: () => { picked = []; draw(); } }, ['امسح']),
      el('button', { class: 'btn', onclick: () => audio.play(w.ex, { voice: voice(ctx) }) }, [icon('speaker'), ' اسمع'])
    ]));
    draw();
  };
  show();
  return host;
}
