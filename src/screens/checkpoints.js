/* اختبارات المستوى after weeks 4, 8 and 12, from the questions recovered out of the old app.
   The data is content/checkpoints.json and is used as it is: the correct option is authored
   first, so options are shuffled on render and compared by their text. */
import { el, clear, toast, fmt } from '../ui.js';

const PASS = 70;

function shuffle(list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

let cache = null;
async function load() {
  if (cache) return cache;
  const res = await fetch('content/checkpoints.json');
  cache = await res.json();
  return cache;
}

/* which test closes which week, and what to call it on the row */
export const CHECKPOINT_WEEKS = {
  4: { id: 'cp-a2', label: 'اختبار الأسابيع 1-4 · مواد A2' },
  8: { id: 'cp-b1', label: 'اختبار الأسابيع 1-8 · مواد B1' },
  12: { id: 'final-b2', label: 'الاختبار النهائي · مواد B2' }
};

export function checkpointBest(state, id) {
  const rows = state.checkpointTests || {};
  const row = rows[id];
  return row && Number.isFinite(row.best) ? row.best : null;
}

export function checkpointScreen(ctx, params) {
  const wanted = (params && params[0]) || 'cp-a2';
  const host = el('div', { class: 'stack' });
  host.appendChild(el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start', onclick: () => ctx.go('#/learn') }, ['→ الخطة']));
  /* the title and the best score live outside the container draw() clears */
  const head = el('div', { class: 'stack' });
  const body = el('div', { class: 'stack' });
  host.appendChild(head);
  host.appendChild(body);
  body.appendChild(el('div', { class: 'card' }, [el('p', { class: 'card-sub', text: 'بحمّل الاختبار…' })]));

  load().then((data) => {
    const test = (data.tests || []).find((t) => t.id === wanted);
    clear(body);
    if (!test) {
      body.appendChild(el('div', { class: 'card' }, [el('p', { class: 'card-sub', text: 'الاختبار ده مش موجود.' })]));
      return;
    }
    const best = checkpointBest(ctx.state, test.id);
    head.appendChild(el('div', { class: 'stack' }, [
      el('p', { class: 'screen-title', text: test.title }),
      el('p', { class: 'screen-sub', text: `${fmt.n(test.questionCount)} سؤال · النجاح من ${fmt.n(PASS)}٪ · بعد ${test.after}` })
    ]));
    if (best !== null) {
      head.appendChild(el('div', { class: 'card row-between' }, [
        el('p', { class: 'card-sub', text: 'أحسن نتيجة ليك' }),
        el('span', { class: 'pill' + (best >= PASS ? ' good' : ''), text: `${fmt.n(best)}٪` })
      ]));
    }

    const questions = (test.questions || []).filter((q) => q && q.q && Array.isArray(q.opts) && q.opts.length);
    if (!questions.length) {
      body.appendChild(el('div', { class: 'card' }, [el('p', { class: 'card-sub', text: 'الأسئلة مش موجودة.' })]));
      return;
    }
    const passageById = {};
    (test.passages || []).forEach((p) => { passageById[p.id] = p; });

    let index = 0;
    let correct = 0;
    const draw = () => {
      clear(body);
      if (index >= questions.length) {
        const pct = Math.round((correct / questions.length) * 100);
        const rows = ctx.state.checkpointTests || (ctx.state.checkpointTests = {});
        const isBest = best === null || pct > best;
        rows[test.id] = { best: isBest ? pct : best, last: pct, at: Date.now(), total: questions.length };
        ctx.save();
        const passed = pct >= PASS;
        body.appendChild(el('div', { class: 'card stack' }, [
          el('p', { class: 'card-title', text: passed ? `عدّيت: ${fmt.n(pct)}٪` : `${fmt.n(pct)}٪، محتاج ${fmt.n(PASS)}٪` }),
          el('p', { class: 'card-sub', text: `جاوبت ${fmt.n(correct)} من ${fmt.n(questions.length)} صح.${isBest ? ' دي أحسن نتيجة ليك في الاختبار ده.' : ''}` }),
          el('p', { class: 'card-sub', text: passed
            ? 'الخطوة اللي بعدها: كمّل في الخطة. الاختبار ده قاس الأسابيع اللي فاتت، ومش شهادة مستوى.'
            : 'ارجع لكلمات الأسابيع اللي فاتت وتمارينها، وبعدها جرّب تاني. الاختبار مش بيقفل حاجة.' }),
          el('button', { class: 'btn btn-primary btn-block', onclick: () => { index = 0; correct = 0; draw(); } }, ['جرّب تاني']),
          el('button', { class: 'btn btn-block', onclick: () => ctx.go('#/learn') }, ['→ الخطة'])
        ]));
        toast(passed ? 'عدّيت الاختبار' : 'النتيجة اتسجلت');
        return;
      }
      const q = questions[index];
      const passage = q.passage || (q.passageId && passageById[q.passageId] ? passageById[q.passageId].text : null);
      body.appendChild(el('p', { class: 'screen-sub', text: `${fmt.n(index + 1)} من ${fmt.n(questions.length)}` }));
      if (passage) {
        body.appendChild(el('div', { class: 'card' }, [
          el('p', { class: 'card-sub', text: 'اقرا النص وبعدين جاوب' }),
          el('p', { dir: 'ltr', style: 'font-size: var(--fs-small); line-height: 1.6', text: passage })
        ]));
      }
      body.appendChild(el('p', { class: 'card-title', dir: 'ltr', text: q.q }));
      const grid = el('div', { class: 'answer-grid', style: 'margin-top: var(--s3)' });
      const feedback = el('div', { class: 'stack', style: 'gap: var(--s2); margin-top: var(--s3)' });
      let done = false;
      shuffle(q.opts.slice(0, 3)).forEach((option) => {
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
              onclick: () => { index += 1; draw(); }
            }, [index + 1 >= questions.length ? 'شوف نتيجتك' : 'التالي']));
          }
        }, [option]));
      });
      body.appendChild(grid);
      body.appendChild(feedback);
    };
    draw();
  }).catch(() => {
    clear(body);
    body.appendChild(el('div', { class: 'card' }, [el('p', { class: 'card-sub', text: 'الاختبار مش محمّل. جرّب تفتح النت مرة.' })]));
  });

  return host;
}
