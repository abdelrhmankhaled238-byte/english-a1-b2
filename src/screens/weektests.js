/* اختبار الأسبوع: twenty questions built from that week's own words and its own lesson
   exercises, never from another week's. The best score is kept per week and shown on the
   week screen, so he can see where he stands without a history nobody asked for. */
import { el, clear, toast, fmt, icon } from '../ui.js';
import * as audio from '../audio.js';
import { classify, explainError } from '../feedback.js';

const PASS = 70;

function shuffle(list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const voice = (ctx) => ctx.state.voice || 'f';

/* Twelve word questions and eight lesson-exercise questions, in the week's own material. */
export function buildWeekTest(course, weekNumber) {
  const week = course.weeks[weekNumber - 1];
  if (!week) return [];
  const words = week.words.map((id) => course.words[id]).filter(Boolean);
  const pool = words.filter((w) => w.ar && w.en);
  const questions = [];

  shuffle(pool).slice(0, 12).forEach((w) => {
    const others = shuffle(pool.filter((o) => o.id !== w.id)).slice(0, 2).map((o) => o.en);
    if (others.length < 2) return;
    questions.push({
      prompt: `إيه الكلمة الإنجليزي لـ: ${w.ar}`,
      options: shuffle([w.en, ...others]),
      answer: w.en,
      word: w
    });
  });

  const exercises = [];
  week.days.forEach((day) => {
    if (day.lesson && Array.isArray(day.lesson.exercises)) exercises.push(...day.lesson.exercises);
  });
  shuffle(exercises).slice(0, 6).forEach((ex) => {
    if (!ex || !ex.sentence || !Array.isArray(ex.options) || ex.options.length < 2) return;
    questions.push({
      prompt: ex.sentence,
      options: shuffle(ex.options.slice(0, 3)),
      answer: ex.answer,
      ltr: true
    });
  });

  /* Four items have to be produced, not picked: a test that can be passed by recognition
     alone does not say whether he can use the week's language. */
  shuffle(pool).slice(0, 4).forEach((w) => {
    if (!w.en || !w.ar) return;
    questions.push({
      prompt: `اكتب الكلمة الإنجليزي لـ: ${w.ar}`,
      typed: true,
      answer: w.en,
      accepted: [w.en],
      word: w
    });
  });

  return questions;
}

export function bestOf(state, weekNumber) {
  const tests = state.weekTests || {};
  const row = tests[`w${weekNumber}`];
  return row && Number.isFinite(row.best) ? row.best : null;
}

export function weekTestScreen(ctx, params) {
  const weekNumber = Math.max(1, Math.min(ctx.course.weekCount, Number(params && params[0]) || 1));
  const week = ctx.course.weeks[weekNumber - 1];
  const host = el('div', { class: 'stack' });
  host.appendChild(el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start', onclick: () => ctx.go(`#/learn/${weekNumber}`) }, ['→ الأسبوع']));

  const head = el('div', { class: 'stack' }, [
    el('p', { class: 'screen-title', text: `اختبار الأسبوع ${fmt.n(weekNumber)}` }),
    el('p', { class: 'screen-sub', text: `أسئلة من كلمات الأسبوع ده ودروسه بس. النجاح من ${fmt.n(PASS)}٪.` })
  ]);
  host.appendChild(head);
  const body = el('div', { class: 'stack' });
  host.appendChild(body);

  const best = bestOf(ctx.state, weekNumber);
  if (best !== null) {
    host.appendChild(el('div', { class: 'card row-between' }, [
      el('p', { class: 'card-sub', text: 'أحسن نتيجة ليك' }),
      el('span', { class: 'pill good', text: `${fmt.n(best)}٪` })
    ]));
  }

  const questions = buildWeekTest(ctx.course, weekNumber);
  if (!questions.length) {
    body.appendChild(el('div', { class: 'card' }, [el('p', { class: 'card-sub', text: 'الأسبوع ده مفيهوش أسئلة كفاية.' })]));
    return host;
  }

  let index = 0;
  let correct = 0;

  const draw = () => {
    clear(body);
    if (index >= questions.length) {
      const pct = Math.round((correct / questions.length) * 100);
      const tests = ctx.state.weekTests || (ctx.state.weekTests = {});
      const key = `w${weekNumber}`;
      const row = tests[key] || {};
      const isBest = best === null || pct > best;
      tests[key] = { best: isBest ? pct : best, last: pct, at: Date.now(), total: questions.length };
      ctx.save();
      body.appendChild(el('div', { class: 'card stack' }, [
        el('p', { class: 'card-title', text: pct >= PASS ? `عدّيت: ${fmt.n(pct)}٪` : `${fmt.n(pct)}٪، لسه تحت ${fmt.n(PASS)}٪` }),
        el('p', { class: 'card-sub', text: `جاوبت ${fmt.n(correct)} من ${fmt.n(questions.length)} صح.${isBest ? ' دي أحسن نتيجة ليك في الأسبوع ده.' : ''}` }),
        el('p', { class: 'card-sub', text: pct >= PASS ? 'الأسبوع اللي بعده بيفتح. كمّل من مكانك.' : 'راجع كلمات الأسبوع في اتمرن، وارجع للاختبار لما تحس إنك جاهز.' }),
        el('button', { class: 'btn btn-primary btn-block', onclick: () => { index = 0; correct = 0; draw(); } }, ['جرّب تاني']),
        el('button', { class: 'btn btn-block', onclick: () => ctx.go(`#/learn/${weekNumber}`) }, ['→ الأسبوع'])
      ]));
      toast(pct >= PASS ? 'عدّيت اختبار الأسبوع' : 'النتيجة اتسجلت');
      return;
    }
    const q = questions[index];
    const feedback = el('div', { class: 'stack', style: 'gap: var(--s2); margin-top: var(--s3)' });
    const grid = el('div', { class: 'answer-grid' });
    let done = false;
    body.appendChild(el('p', { class: 'screen-sub', text: `${fmt.n(index + 1)} من ${fmt.n(questions.length)}` }));
    body.appendChild(el('p', { class: 'card-title', dir: q.ltr ? 'ltr' : 'auto', text: q.prompt }));

    if (q.typed) {
      const input = el('input', {
        class: 'nb-textarea', dir: 'ltr', placeholder: 'English word',
        autocapitalize: 'off', autocomplete: 'off', spellcheck: 'false',
        style: 'min-height:0;height:56px;margin-top:var(--s3)'
      });
      let attempts = 0;
      const check = () => {
        if (done) return;
        const verdict = classify(input.value, [...(q.accepted || []), q.answer], ['spelling']);
        attempts += 1;
        if (verdict.ok) {
          done = true;
          correct += 1;
          feedback.appendChild(el('p', { class: 'pill good', style: 'width: fit-content', text: 'صح' }));
          feedback.appendChild(el('button', { class: 'btn btn-primary btn-block', onclick: () => { index += 1; draw(); } }, [index + 1 >= questions.length ? 'شوف نتيجتك' : 'التالي']));
          return;
        }
        if (attempts === 1) {
          feedback.appendChild(el('p', { class: 'pill', style: 'width: fit-content', text: explainError(verdict.category, q.answer) }));
          input.focus();
          return;
        }
        done = true;
        feedback.appendChild(el('p', { class: 'pill', style: 'width: fit-content', text: `الصح: ${q.answer}` }));
        feedback.appendChild(el('button', { class: 'btn btn-primary btn-block', onclick: () => { index += 1; draw(); } }, [index + 1 >= questions.length ? 'شوف نتيجتك' : 'التالي']));
      };
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });
      body.appendChild(input);
      body.appendChild(el('button', { class: 'btn btn-primary btn-block', style: 'margin-top: var(--s2)', onclick: check }, ['تحقق']));
      body.appendChild(feedback);
      return;
    }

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
          feedback.appendChild(el('p', { class: ok ? 'pill good' : 'pill', style: 'width: fit-content', text: ok ? 'صح' : explainError(classify(option, [q.answer], ['article', 'verb-form', 'agreement', 'plural']).category, q.answer) }));
          feedback.appendChild(el('button', {
            class: 'btn btn-primary btn-block',
            onclick: () => { index += 1; draw(); }
          }, [index + 1 >= questions.length ? 'شوف نتيجتك' : 'التالي']));
        }
      }, [option]));
    });
    body.appendChild(grid);
    body.appendChild(feedback);
  };
  draw();
  return host;
}
