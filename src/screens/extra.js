/* The last three: difficult sounds, the level test, and the real-English deck.
   Audio is the shipped recordings where they exist and the device voice otherwise, which is
   the same honest fallback the rest of the app uses. */
import { el, clear, toast, fmt, icon } from '../ui.js';
import { grade, newRecord } from '../srs.js';
import { markDone } from '../plan.js';
import * as audio from '../audio.js';
import { listen, score as scoreSpeech, band, supported as micSupported } from '../speech.js';

const voice = (ctx) => ctx.state.voice || 'f';

/* ---------------- difficult sounds ---------------- */
const PAIRS = [
  { id: 'pb', label: 'p / b', a: 'pen', b: 'ben' },
  { id: 'pb2', label: 'p / b', a: 'cap', b: 'cab' },
  { id: 'vf', label: 'v / f', a: 'van', b: 'fan' },
  { id: 'vf2', label: 'v / f', a: 'save', b: 'safe' },
  { id: 'th', label: 'th', a: 'thin', b: 'tin' },
  { id: 'th2', label: 'th', a: 'three', b: 'tree' },
  { id: 'sh', label: 'ship / sheep', a: 'ship', b: 'sheep' },
  { id: 'sh2', label: 'ship / sheep', a: 'sit', b: 'seat' }
];

export function soundsScreen(ctx) {
  const host = el('div', { class: 'stack' });
  host.appendChild(el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start', onclick: () => ctx.go('#/drill') }, ['→ اتمرن']));
  host.appendChild(el('div', { class: 'stack' }, [
    el('p', { class: 'screen-title', text: 'أصوات صعبة' }),
    el('p', { class: 'card-sub', text: 'الأصوات اللي المصريين بيتلخبطوا فيها. هتسمع كلمة، اختار اللي سمعته.' })
  ]));

  let i = 0;
  let right = 0;
  const card = el('div', { class: 'card stack' });
  host.appendChild(card);

  const show = () => {
    clear(card);
    if (i >= PAIRS.length) {
      card.appendChild(el('p', { class: 'card-title', text: `خلصت: ${fmt.n(right)} من ${fmt.n(PAIRS.length)}` }));
      card.appendChild(el('p', { class: 'card-sub', text: right >= 6 ? 'أذنك مظبوطة. كررها كل أسبوع.' : 'الأصوات دي محتاجة تدريب، راجعها بكرة.' }));
      card.appendChild(el('button', { class: 'btn btn-primary btn-block', onclick: () => { i = 0; right = 0; show(); } }, ['تاني']));
      return;
    }
    const pair = PAIRS[i];
    const target = Math.random() < 0.5 ? pair.a : pair.b;
    card.appendChild(el('p', { class: 'screen-sub', text: `${fmt.n(i + 1)} من ${fmt.n(PAIRS.length)} · صوت ${pair.label}` }));
    card.appendChild(el('button', { class: 'btn btn-primary btn-block', onclick: () => audio.play(target, { voice: voice(ctx) }) }, [icon('speaker'), ' اسمع الكلمة']));
    const grid = el('div', { class: 'answer-grid', style: 'margin-top: var(--s2)' });
    [pair.a, pair.b].forEach((option) => {
      grid.appendChild(el('button', {
        class: 'answer',
        onclick: (e) => {
          const ok = option === target;
          if (ok) right += 1;
          e.currentTarget.classList.add(ok ? 'ok' : 'no');
          toast(ok ? 'صح' : `كانت: ${target}`, 2200);
          setTimeout(() => { i += 1; show(); }, 900);
        }
      }, [option]));
    });
    card.appendChild(grid);
    if (micSupported()) {
      card.appendChild(el('button', {
        class: 'btn btn-block',
        onclick: async () => {
          const res = await listen({ timeout: 8000 });
          if (!res.ok) { toast('مسمعتش، جرّب تاني أو اسمع وقارن', 2600); return; }
          const scored = scoreSpeech(res.transcript, target);
          toast(`${band(scored.value).label} · ${fmt.n(scored.value)} / 100`, 3000);
        }
      }, [icon('mic'), ' قولها وقارن']));
    }
  };
  show();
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
    el('p', { class: 'card-sub', text: '12 سؤال من أول المنهج لآخره. النتيجة بتقولك تبدأ من فين، وتقدمك الحالي مش بيتغير لوحده.' })
  ]));

  if (state.levelTest) {
    host.appendChild(el('div', { class: 'card stack' }, [
      el('p', { class: 'card-title', text: `آخر نتيجة: ${state.levelTest.level}` }),
      el('p', { class: 'card-sub', text: `${fmt.n(state.levelTest.score)} من ${fmt.n(state.levelTest.total)} · ${new Date(state.levelTest.at).toLocaleDateString('en-GB')}` })
    ]));
  }

  const questions = levelQuestions(ctx);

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
    q.options.forEach((option) => {
      grid.appendChild(el('button', {
        class: 'answer',
        onclick: (e) => {
          if (done) return;
          done = true;
          const ok = option === q.answer;
          if (ok) correct += 1;
          e.currentTarget.classList.add(ok ? 'ok' : 'no');
          if (!ok) [...grid.children].forEach((b) => { if (b.textContent === q.answer) b.classList.add('ok'); });
          setTimeout(() => { index += 1; show(); }, 700);
        }
      }, [option]));
    });
    card.appendChild(grid);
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
        el('button', { class: 'btn', onclick: () => audio.play(item.real, { voice: voice(ctx) }) }, [icon('speaker'), ' اسمع']),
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
