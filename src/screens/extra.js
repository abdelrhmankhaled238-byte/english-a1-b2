/* The last three: difficult sounds, the level test, and the real-English deck.
   Audio is the shipped recordings where they exist and the device voice otherwise, which is
   the same honest fallback the rest of the app uses. */
import { el, clear, toast, fmt, icon } from '../ui.js';
import { grade, newRecord } from '../srs.js';
import { markDone } from '../plan.js';
import * as audio from '../audio.js';
import { clipFor } from '../audio.js';
import { listen, score as scoreSpeech, band, supported as micSupported } from '../speech.js';

const voice = (ctx) => ctx.state.voice || 'f';

function shuffle(list) {
  const out = (list || []).slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/* ---------------- difficult sounds ---------------- */
/* Built from words that are already in the shipped recordings, so every sound he hears is
   the same voice as the lessons. Textbook minimal pairs would need new audio in another
   voice, and a drill that switches voice teaches the wrong accent. */
const CONTRASTS = [
  { id: 'pb', left: { sound: 'p', words: ['please', 'sleep', 'happy'] }, right: { sound: 'b', words: ['big', 'bad', 'brother'] } },
  { id: 'vf', left: { sound: 'v', words: ['live', 'never', 'vegetable'] }, right: { sound: 'f', words: ['friend', 'father', 'family'] } },
  { id: 'ths', left: { sound: 'th', words: ['thanks', 'mother', 'brother'] }, right: { sound: 's', words: ['sorry', 'sister', 'study'] } },
  { id: 'shs', left: { sound: 'sh', words: ['shop', 'shirt', 'finish'] }, right: { sound: 's', words: ['sleep', 'sorry', 'sister'] } }
];

export function soundsScreen(ctx) {
  const host = el('div', { class: 'stack' });
  host.appendChild(el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start', onclick: () => ctx.go('#/drill') }, ['→ اتمرن']));
  host.appendChild(el('div', { class: 'stack' }, [
    el('p', { class: 'screen-title', text: 'أصوات صعبة' }),
    el('p', { class: 'card-sub', text: 'الأصوات اللي المصريين بيتلخبطوا فيها، بكلمات من المنهج وبنفس الصوت اللي بتسمعه في الدروس.' })
  ]));

  const findWord = (en) => Object.values(ctx.course.words).find((w) => w.en.toLowerCase() === en) || null;

  CONTRASTS.forEach((contrast) => {
    const card = el('div', { class: 'card stack' });
    card.appendChild(el('p', { class: 'card-title', text: `${contrast.left.sound} / ${contrast.right.sound}` }));
    [contrast.left, contrast.right].forEach((side) => {
      const row = el('div', { class: 'stack', style: 'gap: 2px' });
      row.appendChild(el('p', { class: 'pill', text: `صوت ${side.sound}` }));
      side.words.forEach((en) => {
        const word = findWord(en);
        row.appendChild(el('div', { class: 'rowitem' }, [
          el('span', { class: 'rowitem-main' }, [el('b', { dir: 'ltr', text: en }), el('small', { text: word ? word.ar : '' })]),
          el('button', { class: 'icon-btn', onclick: () => audio.play(en, { voice: voice(ctx) }) }, [icon('speaker')])
        ]));
      });
      card.appendChild(row);
    });

    const test = el('div', { class: 'stack', style: 'gap: var(--s2); margin-top: var(--s2)' });
    const start = el('button', { class: 'btn btn-primary btn-block' }, [icon('play'), ' اختبرني']);
    test.appendChild(start);
    card.appendChild(test);

    start.addEventListener('click', () => {
      clear(test);
      const options = [...contrast.left.words.slice(0, 2), ...contrast.right.words.slice(0, 2)];
      const target = options[Math.floor(Math.random() * options.length)];
      test.appendChild(el('p', { class: 'card-sub', text: 'اسمع الكلمة واختار اللي سمعته' }));
      test.appendChild(el('button', { class: 'btn btn-block', onclick: () => audio.play(target, { voice: voice(ctx) }) }, [icon('speaker'), ' اسمع']));
      const grid = el('div', { class: 'answer-grid' });
      let done = false;
      options.forEach((option) => {
        grid.appendChild(el('button', {
          class: 'answer',
          onclick: (e) => {
            if (done) return;
            done = true;
            const ok = option === target;
            e.currentTarget.classList.add(ok ? 'ok' : 'no');
            if (!ok) [...grid.children].forEach((b) => { if (b.textContent === target) b.classList.add('ok'); });
            const w = findWord(target);
            if (w) {
              const rec = ctx.state.srs[w.id] || newRecord();
              ctx.state.srs[w.id] = grade(rec, ok ? 'good' : 'again');
              ctx.save();
            }
            toast(ok ? 'صح' : `كانت: ${target}`, 2200);
            test.appendChild(el('button', { class: 'btn btn-block', onclick: () => start.click() }, ['جرب كلمة تانية']));
          }
        }, [option]));
      });
      test.appendChild(grid);
      if (micSupported()) {
        test.appendChild(el('button', {
          class: 'btn btn-block',
          onclick: async () => {
            const res = await listen({ timeout: 8000 });
            if (!res.ok) { toast('مسمعتش، جرّب تاني أو اسمع وقارن', 2600); return; }
            const scored = scoreSpeech(res.transcript, target);
            toast(`${band(scored.value).label} · ${fmt.n(scored.value)} / 100`, 3000);
          }
        }, [icon('mic'), ' قولها وقارن']));
      }
    });
    host.appendChild(card);
  });
  return host;
}

/* ---------------- level test ---------------- */
const LEVELS = [
  { level: 'A1', day: 1 },
  { level: 'A2', day: 29 },
  { level: 'B1', day: 57 },
  { level: 'B2', day: 73 }
];

/* one question per lesson across the course, so the test spans weeks 1 to 12 */
export function levelQuestions(ctx) {
  const pool = [];
  [0, 2, 4, 6, 8, 10].forEach((wi) => {
    const week = ctx.course.weeks[wi];
    if (!week) return;
    week.days.forEach((day) => {
      if (day.lesson && day.lesson.exercises.length && pool.length < 12) pool.push(day.lesson.exercises[0]);
    });
  });
  return pool.slice(0, 12);
}

function countQuestions(ctx) { return levelQuestions(ctx).length; }

export function levelScreen(ctx) {
  const { state, course } = ctx;
  const host = el('div', { class: 'stack' });
  host.appendChild(el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start', onclick: () => ctx.go('#/drill') }, ['→ اتمرن']));
  host.appendChild(el('div', { class: 'stack' }, [
    el('p', { class: 'screen-title', text: 'اختبار المستوى' }),
    el('p', { class: 'card-sub', text: `${fmt.n((ctx.placement || []).length || 12)} سؤال من أول المنهج لآخره. النتيجة بتقولك تبدأ من فين، وتقدمك الحالي مش بيتغير لوحده.` })
  ]));

  if (state.level || state.levelTest) {
    const last = state.levelTest;
    host.appendChild(el('div', { class: 'card stack' }, [
      el('p', { class: 'card-title', text: `تقديرك الحالي: ${(last && last.level) || state.level}` }),
      last
        ? el('p', { class: 'card-sub', text: `${fmt.n(last.score)} من ${fmt.n(last.total)} · ${new Date(last.at).toLocaleDateString('en-GB')}` })
        : el('p', { class: 'card-sub', text: 'ده تقديرك من النسخة القديمة. اعمل الاختبار تاني لو عايز تحدّثه.' })
    ]));
  }

  /* The old app's own 30-item placement bank, with the answer being the first option, which
     is how the whole course is authored ("She ___ a teacher." -> is, "I ___ from Egypt." -> am).
     Falls back to the lesson pool only if the bank is not loaded. */
  const bank = (ctx.placement || []).filter((item) => item && item.q && Array.isArray(item.opts) && item.opts.length);
  const questions = bank.length
    ? bank.map((item) => ({ sentence: item.q, options: item.opts, answer: item.opts[0], level: item.level }))
    : levelQuestions(ctx);

  const card = el('div', { class: 'card stack' });
  host.appendChild(card);
  let index = 0;
  let correct = 0;

  const show = () => {
    clear(card);
    if (!questions.length) {
      card.appendChild(el('p', { class: 'card-sub', text: 'الاختبار مش متاح دلوقتي.' }));
      return;
    }
    if (index >= questions.length) {
      const pct = correct / questions.length;
      const bandIndex = pct >= 0.85 ? 3 : pct >= 0.6 ? 2 : pct >= 0.35 ? 1 : 0;
      const result = LEVELS[bandIndex];
      const byLevel = {};
      (questions || []).forEach((q, qi) => {
        if (!q.level) return;
        byLevel[q.level] = byLevel[q.level] || { n: 0, ok: 0 };
        byLevel[q.level].n += 1;
      });
      card.appendChild(el('p', { class: 'card-title', text: `مستواك ${result.level}` }));
      card.appendChild(el('p', { class: 'card-sub', text: `جاوبت ${fmt.n(correct)} من ${fmt.n(questions.length)} صح. تقدر تبدأ من اليوم ${fmt.n(result.day)}.` }));
      card.appendChild(el('button', {
        class: 'btn btn-primary btn-block',
        onclick: () => {
          state.levelTest = { level: result.level, score: correct, total: questions.length, at: Date.now() };
          state.pos = { day: result.day, task: 0 };
          ctx.save();
          toast(`اتظبط: هتبدأ من اليوم ${fmt.n(result.day)}`);
          ctx.go('#/today');
        }
      }, ['ابدأ من هنا']));
      card.appendChild(el('button', {
        class: 'btn btn-block',
        onclick: () => { state.levelTest = { level: result.level, score: correct, total: questions.length, at: Date.now() }; ctx.save(); toast('النتيجة اتسجلت، وموقعك زي ما هو'); ctx.go('#/drill'); }
      }, ['سجّل النتيجة بس، من غير ما تغيّر مكاني']));
      return;
    }
    const q = questions[index];
    card.appendChild(el('p', { class: 'screen-sub', text: `${fmt.n(index + 1)} من ${fmt.n(questions.length)}` }));
    card.appendChild(el('p', { class: 'card-title', dir: 'ltr', text: q.sentence }));
    const grid = el('div', { class: 'answer-grid' });
    let done = false;
    const feedback = el('div', { class: 'stack', style: 'gap: var(--s2); margin-top: var(--s3)' });
    shuffle(q.options).forEach((option) => {
      grid.appendChild(el('button', {
        class: 'answer',
        onclick: (e) => {
          if (done) return;
          done = true;
          const ok = option === q.answer;
          if (ok) correct += 1;
          e.currentTarget.classList.add(ok ? 'ok' : 'no');
          if (!ok) [...grid.children].forEach((b) => { if (b.textContent === q.answer) b.classList.add('ok'); });
          feedback.appendChild(el('p', { class: ok ? 'pill good' : 'pill', style: 'width: fit-content', text: ok ? 'صح' : `لأ، الصح: ${q.answer}` }));
          feedback.appendChild(el('button', {
            class: 'btn btn-primary btn-block',
            onclick: () => { index += 1; show(); }
          }, [index + 1 >= questions.length ? 'شوف نتيجتك' : 'التالي']));
        }
      }, [option]));
    });
    card.appendChild(grid);
    card.appendChild(feedback);
  };
  show();
  return host;
}

/* ---------------- real English ---------------- */
const REAL = [
  { id: 'real:hi', book: 'How do you do?', real: "How's it going?", ar: 'إزيك؟ (الكتاب) / إيه الأخبار؟ (الواقع)' },
  { id: 'real:thanks', book: 'I am fine, thank you.', real: "Good, thanks. You?", ar: 'أنا بخير شكراً / تمام، شكراً. إنت؟' },
  { id: 'real:bye', book: 'Goodbye.', real: 'See you.', ar: 'مع السلامة / أشوفك' },
  { id: 'real:sorry', book: 'I beg your pardon?', real: 'Sorry, what?', ar: 'عذراً؟ / نعم؟ مش سامع' },
  { id: 'real:yes', book: 'Certainly.', real: 'Sure.', ar: 'بالتأكيد / أكيد' },
  { id: 'real:wait', book: 'Please wait a moment.', real: 'Hang on a sec.', ar: 'انتظر لحظة / استنى ثانية' },
  { id: 'real:agree', book: 'I concur.', real: "I'm with you.", ar: 'أوافق / أنا معاك' },
  { id: 'real:busy', book: 'I am rather busy.', real: "I'm swamped.", ar: 'أنا مشغول / أنا غرقان شغل' }
];

export function realScreen(ctx) {
  const state = ctx.state;
  const deck = state.realDeck || (state.realDeck = {});
  const host = el('div', { class: 'stack' });
  host.appendChild(el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start', onclick: () => ctx.go('#/drill') }, ['→ اتمرن']));
  host.appendChild(el('div', { class: 'stack' }, [
    el('p', { class: 'screen-title', text: 'إنجليزي حقيقي' }),
    el('p', { class: 'card-sub', text: 'اللي الكتاب بيقول واللي الناس بتقوله فعلاً. الاتنين صح، بس واحد هتسمعه في الشارع.' })
  ]));

  REAL.forEach((item) => {
    const inSrs = !!state.srs[item.id];
    const card = el('div', { class: 'card stack' }, [
      el('div', { class: 'row-between' }, [
        el('span', { class: 'pill', text: 'الكتاب' }),
        el('span', { class: 'card-sub', dir: 'ltr', text: item.book })
      ]),
      el('div', { class: 'row-between' }, [
        el('span', { class: 'pill good', text: 'الواقع' }),
        el('span', { class: 'card-sub', dir: 'ltr', style: 'font-weight:700', text: item.real })
      ]),
      el('p', { class: 'card-sub', text: item.ar }),
      el('div', { class: 'row', style: 'gap: var(--s2)' }, [
        /* a play button only where the phrase is actually in the shipped recordings: one card
           in a different voice would teach the wrong accent */
        ...(clipFor(item.real, voice(ctx)) ? [el('button', { class: 'btn', onclick: () => audio.play(item.real, { voice: voice(ctx) }) }, [icon('speaker'), ' اسمع'])] : []),
        el('button', {
          class: 'btn' + (inSrs ? '' : ' btn-primary'),
          disabled: inSrs,
          onclick: () => {
            state.srs[item.id] = newRecord();
            deck[item.id] = { en: item.real, ar: item.ar, book: item.book };
            ctx.save();
            toast('دخلت جدول المراجعة');
            ctx.go('#/real');
          }
        }, [inSrs ? 'في جدول المراجعة' : 'ضيفها للمراجعة'])
      ])
    ]);
    host.appendChild(card);
  });
  return host;
}
