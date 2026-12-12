/* One session engine for every task type: it owns the step counter, the answer feedback
   and the points, so no screen has to reinvent them. */
import { el, clear, toast, fmt, icon, ratio, num } from '../ui.js';
import { grade, newRecord, dueCards } from '../srs.js';
import { markDone, advanceIfDone, currentDay } from '../plan.js';
import * as audio from '../audio.js';
import { listen, score as scoreSpeech, band, supported as micSupported } from '../speech.js';
import { recordAnswer, logDay, TASK_MINUTES } from '../stats.js';
import { classify, explainError } from '../feedback.js';

const GRADES = [
  { id: 'again', label: 'مش فاهم', hint: 'هترجع بكرة' },
  { id: 'hard', label: 'صعب', hint: 'قريب' },
  { id: 'good', label: 'تمام', hint: 'بعد شوية' },
  { id: 'easy', label: 'سهل', hint: 'بعيد' }
];

export function sessionScreen(ctx, params) {
  const [kind, dayParam] = params;
  const host = el('div', { class: 'session' });
  const day = resolveDay(ctx, dayParam);
  const voice = ctx.state.voice || 'f';

  const finish = (taskId, points) => {
    logDay(ctx.state, { n: 1, x: points, t: TASK_MINUTES[kind] || 8 });
    if (kind === 'listen') logDay(ctx.state, { l: 1 });
    if (kind === 'speak') logDay(ctx.state, { s: 1 });
    if (kind === 'grammar' || kind === 'lesson') scheduleGrammar(ctx, day);
    if (day && taskId && markDone(ctx.state, day, taskId, points)) {
      ctx.state.xp = (ctx.state.xp || 0) + points;
      const key = new Date().toISOString().slice(0, 10);
      ctx.state.days[key] = (ctx.state.days[key] || 0) + points;
    }
    const advanced = advanceIfDone(ctx.state, ctx.course);
    clearAt();
    ctx.save();
    summary(points, advanced);
  };

  function summary(points, advanced) {
    clear(host);
    host.appendChild(el('div', { class: 'card', style: 'text-align:center' }, [
      el('p', { class: 'screen-title', text: 'خلصت المهمة' }),
      el('p', { class: 'screen-sub', text: `خدت ${fmt.n(points)} نقطة` }),
      advanced ? el('p', { class: 'card-sub', text: 'خلصت مهام اليوم كله، وبكرة بقى يوم جديد في خطتك.' }) : null,
      el('div', { class: 'stack', style: 'margin-top: var(--s4)' }, [
        el('button', { class: 'btn btn-primary btn-block', onclick: () => ctx.go('#/today') }, ['رجوع للنهارده']),
        el('button', { class: 'btn btn-block', onclick: () => ctx.go('#/learn') }, ['الخطة'])
      ])
    ]));
  }

  const back = el('button', { class: 'btn btn-ghost', onclick: () => ctx.go('#/today') }, ['→ رجوع']);
  const bar = el('div', { class: 'meter' }, [el('i', { style: 'width: 0%' })]);
  const count = el('p', { class: 'screen-sub' });

  function frame(title) {
    clear(host);
    host.appendChild(el('div', { class: 'row-between' }, [back, el('p', { class: 'card-title', text: title })]));
    host.appendChild(el('div', { class: 'stack', style: 'gap: var(--s2)' }, [bar, count]));
  }
  /* a reload must not throw away his place: the index lives in sessionStorage per session */
  const RESUME_KEY = `sess:${kind}:${dayParam || ''}`;
  const resumeAt = () => { try { return Math.max(0, Number(sessionStorage.getItem(RESUME_KEY)) || 0); } catch { return 0; } };
  const saveAt = (n) => { try { sessionStorage.setItem(RESUME_KEY, String(n)); } catch {} };
  const clearAt = () => { try { sessionStorage.removeItem(RESUME_KEY); } catch {} };

  const setProgress = (i, total) => {
    bar.firstChild.style.width = `${fmt.pct(i, total)}%`;
    clear(count);
    count.appendChild(num(Math.min(i + 1, total)));
    count.appendChild(document.createTextNode(' من '));
    count.appendChild(num(total));
  };

  if (kind === 'review') {
    /* Review asks him to recognise the word, not to rate his own memory: he sees the English
       word and picks the Arabic meaning, and the schedule is graded from his answer. */
    const due = dueCards(ctx.state, ctx.course).map((row) => row.item).slice(0, 20);
    if (!due.length) {
      const today = currentDay(ctx.state, ctx.course);
      const label = today ? `راجع كلمات اليوم ${fmt.n(today.n)}` : 'راجع كلمات النهارده';
      clear(host);
      host.appendChild(back);
      host.appendChild(el('div', { class: 'card stack' }, [
        el('p', { class: 'card-title', text: 'مفيش كلمات مستنية مراجعة' }),
        el('p', { class: 'card-sub', text: 'كل الكلمات اللي شفتها لسه مش وصل معادها. كمّل مهام النهارده، أو راجع كلمات اليوم دلوقتي.' }),
        today
          ? el('button', { class: 'btn btn-primary btn-block', onclick: () => ctx.go(`#/session/words/w${today.week}d${today.n}`) }, [label])
          : null,
        el('button', { class: 'btn btn-block', onclick: () => ctx.go('#/drill') }, ['→ اتمرن'])
      ]));
      return host;
    }
    const pool = Object.values(ctx.course.words).filter((w) => w.ar);
    let i = resumeAt();
    let correct = 0;
    const body = el('div', { class: 'stack' });
    const show = () => {
      if (i >= due.length) {
        const points = correct * 2;
        if (points) {
          ctx.state.xp = (ctx.state.xp || 0) + points;
          const key = new Date().toISOString().slice(0, 10);
          ctx.state.days[key] = (ctx.state.days[key] || 0) + points;
        }
        ctx.save();
        clear(host);
        host.appendChild(el('div', { class: 'card', style: 'text-align:center' }, [
          el('p', { class: 'screen-title', text: 'خلصت المراجعة' }),
          el('p', { class: 'screen-sub', text: `عرفت ${fmt.n(correct)} من ${fmt.n(due.length)} · خدت ${fmt.n(points)} نقطة` }),
          el('button', { class: 'btn btn-primary btn-block', style: 'margin-top: var(--s4)', onclick: () => ctx.go('#/drill') }, ['رجوع لاتمرن'])
        ]));
        return;
      }
      const w = due[i];
      frame('مراجعة');
      setProgress(i, due.length);
      clear(body);
      body.appendChild(el('div', { class: 'word-card' }, [
        el('p', { class: 'word-ar', text: w.ar }),
        el('p', { class: 'word-hint', text: 'اكتب الكلمة بالإنجليزي' })
      ]));
      body.appendChild(el('p', { class: 'card-sub', text: 'اكتب الكلمة بالإنجليزي. المراجعة بالإنتاج بتثبّت أكتر من إنك تختار من اختيارات.' }));
      const input = el('input', {
        class: 'nb-textarea', dir: 'ltr', placeholder: 'English word',
        autocapitalize: 'off', autocomplete: 'off', spellcheck: 'false',
        style: 'min-height:0;height:56px;margin-top:var(--s2)'
      });
      const actions = el('div', { class: 'stack' });
      let attempts = 0;
      let done = false;
      const settle = (ok, quality, category) => {
        if (done) return;
        done = true;
        const rec = ctx.state.srs[w.id] || newRecord();
        ctx.state.srs[w.id] = grade(rec, quality);
        recordAnswer(ctx.state, 'vocab', ok);
        logDay(ctx.state, { v: 1 });
        if (!ok) recordMistake(ctx, w, 'meaning', category);
        ctx.save();
        setTimeout(() => { i += 1; saveAt(i); show(); }, ok ? 550 : 1400);
      };
      const drawActions = () => {
        clear(actions);
        actions.appendChild(el('button', {
          class: 'btn btn-primary btn-block',
          onclick: () => {
            const verdict = classify(input.value, [w.en], ['spelling']);
            attempts += 1;
            if (verdict.ok) {
              if (attempts === 1) correct += 1;
              settle(true, attempts === 1 ? 'good' : 'hard');
              return;
            }
            if (attempts === 1) {
              actions.appendChild(el('p', { class: 'pill', text: explainError(verdict.category, w.en) }));
              actions.appendChild(el('p', { class: 'card-sub', text: `أول حرف: ${w.en.charAt(0)} · عدد الحروف: ${w.en.length}` }));
              input.focus();
              return;
            }
            actions.appendChild(el('p', { class: 'card-sub', text: `الصح: ${w.en}. الكلمة دي هترجعلك بكرة.` }));
            const grid = el('div', { class: 'answer-grid' });
            shuffle([w.en, ...shuffle(pool.filter((o) => o.en !== w.en)).slice(0, 2).map((o) => o.en)]).forEach((option) => {
              grid.appendChild(el('button', { class: 'answer', dir: 'ltr', onclick: () => settle(false, 'again', verdict.category) }, [option]));
            });
            actions.appendChild(grid);
          }
        }, ['تحقق']));
      };
      drawActions();
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') actions.querySelector('.btn-primary')?.click(); });
      body.appendChild(input);
      body.appendChild(actions);
      host.appendChild(body);
    };
    show();
    return host;
  }

  if (kind === 'words') {
    const words = kind === 'review'
      ? dueCards(ctx.state, ctx.course).map((row) => row.item).slice(0, 20)
      : (day ? day.words.map((id) => ctx.course.words[id]).filter(Boolean) : []);

    if (!words.length) {
      /* nothing due is not a screen: send him back to the tab he came from, with the
         reason, instead of replacing the app with an empty card */
      toast('مفيش كلمات مستنية مراجعة دلوقتي. كمّل مهام النهارده وهتلاقيها بكرة.');
      ctx.go('#/drill');
      return host;
    }

    let i = resumeAt();
    const card = el('div', { class: 'word-card' });
    const actions = el('div', { class: 'stack' });

    function show() {
      const w = words[i];
      frame(kind === 'review' ? 'مراجعة' : 'كلمات اليوم');
      setProgress(i, words.length);
      clear(card);
      card.appendChild(el('p', { class: 'word-en', text: w.en }));
      card.appendChild(el('p', { class: 'word-hint', text: 'دوس على الكارت تشوف المعنى' }));
      card.onclick = () => reveal();
      clear(actions);
      actions.appendChild(el('button', { class: 'btn btn-block', onclick: () => reveal() }, ['شوف المعنى']));
      host.appendChild(card);
      host.appendChild(actions);
    }

    function reveal() {
      const w = words[i];
      clear(card);
      card.onclick = null;
      card.appendChild(el('p', { class: 'word-en', text: w.en }));
      card.appendChild(el('p', { class: 'word-ar', text: w.ar }));
      card.appendChild(el('p', { class: 'word-ex', text: w.ex }));
      clear(actions);
      actions.appendChild(el('div', { class: 'row', style: 'justify-content:center; gap: var(--s2)' }, [
        el('button', { class: 'btn', onclick: (e) => { e.stopPropagation(); audio.play(w.en, { voice }); } }, [icon('speaker'), ' الكلمة']),
        el('button', { class: 'btn', onclick: (e) => { e.stopPropagation(); audio.play(w.ex, { voice }); } }, [icon('speaker'), ' الجملة'])
      ]));
      const grades = el('div', { class: 'grade-grid', style: 'margin-top: var(--s2)' });
      GRADES.forEach((g) => {
        grades.appendChild(el('button', {
          class: 'btn' + (g.id === 'good' ? ' btn-primary' : ''),
          title: g.hint,
          onclick: () => {
            const rec = ctx.state.srs[w.id] || newRecord();
            ctx.state.srs[w.id] = grade(rec, g.id);
            recordAnswer(ctx.state, 'vocab', g.id !== 'again');
            logDay(ctx.state, { v: 1 });
            ctx.save();
            i += 1; saveAt(i);
            if (i >= words.length) finish(kind === 'review' ? null : 'words', 10);
            else show();
          }
        }, [g.label]));
      });
      actions.appendChild(grades);
    }
    show();
    return host;
  }

  if (kind === 'exercise' || kind === 'grammar') {
    const lesson = day && day.lesson;
    let questions = [];
    if (kind === 'grammar') {
      questions = (lesson ? lesson.exercises : []).map((ex) => ({ prompt: ex.sentence, options: shuffle(ex.options), answer: ex.answer, ltr: true }));
    } else if (day) {
      questions = day.words.map((id) => ctx.course.words[id]).filter(Boolean).map((w) => {
        const pool = day.words.map((id) => ctx.course.words[id]).filter((o) => o && o.id !== w.id);
        const distractors = shuffle(pool).slice(0, 2).map((o) => o.en);
        return { prompt: `إيه الكلمة الإنجليزي لـ: ${w.ar}`, options: shuffle([w.en, ...distractors]), answer: w.en, word: w };
      });
    }

    if (!questions.length) {
      /* never a dead end: offer the words he is actually on */
      const fallback = ctx.course.days.find((d) => d.words.length);
      if (fallback) {
        const first = fallback.words.map((id) => ctx.course.words[id]).filter(Boolean);
        questions = first.slice(0, 6).map((w) => {
          const pool = first.filter((o) => o.id !== w.id);
          return { prompt: `إيه الكلمة الإنجليزي لـ: ${w.ar}`, options: shuffle([w.en, ...shuffle(pool).slice(0, 2).map((o) => o.en)]), answer: w.en, word: w };
        });
      }
      if (!questions.length) {
        clear(host);
        host.appendChild(el('div', { class: 'card stack' }, [
          el('p', { class: 'card-title', text: 'التمرين مش جاهز' }),
          el('p', { class: 'card-sub', text: 'جرّب كلمات اليوم من تاب النهارده.' }),
          el('button', { class: 'btn btn-primary btn-block', onclick: () => ctx.go('#/today') }, ['افتح النهارده'])
        ]));
        return host;
      }
    }

    let i = resumeAt();
    let answered = false;
    const body = el('div', { class: 'stack' });

    function show() {
      const q = questions[i];
      answered = false;
      frame(kind === 'grammar' ? 'تمارين الدرس' : 'تمرين الكلمات');
      setProgress(i, questions.length);
      clear(body);
      body.appendChild(el('p', { class: 'card-title', dir: q.ltr ? 'ltr' : 'auto', text: q.prompt }));
      const grid = el('div', { class: 'answer-grid', style: 'margin-top: var(--s3)' });
      const next = el('button', {
        class: 'btn btn-primary btn-block is-hidden',
        onclick: () => {
          i += 1; saveAt(i);
          if (i >= questions.length) finish(kind === 'grammar' ? 'grammar' : 'exercise', 10);
          else show();
        }
      }, ['التالي']);
      q.options.forEach((option) => {
        grid.appendChild(el('button', {
          class: 'answer',
          onclick: (e) => {
            if (answered) return;
            answered = true;
            const ok = option === q.answer;
            e.currentTarget.classList.add(ok ? 'ok' : 'no');
            if (!ok) {
              [...grid.children].forEach((b) => { if (b.textContent === q.answer) b.classList.add('ok'); });
              if (q.word) recordMistake(ctx, q.word, 'meaning', classify(option, [q.answer], ['spelling']).category);
              else if (kind === 'grammar') {
                /* a grammar error was thrown away before this: bank the sentence, the right
                   answer, the options and what he picked, so it can be asked again */
                recordGrammarMistake(ctx, { q: q.prompt, answer: q.answer, options: q.options, chosen: option });
              }
            }
            if (q.word) {
              const rec = ctx.state.srs[q.word.id] || newRecord();
              ctx.state.srs[q.word.id] = grade(rec, ok ? 'good' : 'again');
            }
            recordAnswer(ctx.state, kind === 'grammar' ? 'grammar' : 'vocab', ok);
            ctx.save();
            showFeedback(ok, option);
            next.classList.remove('is-hidden');
            next.textContent = i + 1 >= questions.length ? 'خلصت' : 'التالي';
          }
        }, [option]));
      });

      /* a wrong answer must say WHY it is wrong, in Arabic, and let him hear it again */
      function showFeedback(ok, chosen) {
        const spoken = q.word ? q.word.en : q.prompt;
        const verdict = ok ? null : classify(chosen || '', [q.answer], q.word ? ['spelling'] : ['article', 'verb-form', 'agreement', 'plural']);
        const why = ok ? '' : explainError(verdict.category, q.answer);
        const card = el('div', { class: 'card stack', style: 'gap: var(--s2); margin-top: var(--s3)' }, [
          el('p', { class: 'card-title', text: ok ? 'صح' : 'مش صح' }),
          ok
            ? el('p', { class: 'card-sub', text: q.word ? `${q.word.en} يعني «${q.word.ar}»` : `الإجابة: ${q.answer}` })
            : el('p', { class: 'card-sub', text: why }),
          !ok && q.word ? el('p', { class: 'card-sub', text: `ومعناها «${q.word.ar}»، وهترجعلك تاني في المراجعة.` }) : null,
          el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start', onclick: () => audio.play(spoken, { voice }) }, [icon('speaker'), ' اسمعها تاني'])
        ]);
        body.appendChild(card);
      }

      /* help before answering: take one wrong option away, or skip and see the answer */
      const help = el('div', { class: 'row-between', style: 'margin-top: var(--s3)' });
      const hint = el('button', { class: 'btn btn-ghost' }, ['مساعدة: اشيل اختيار']);
      hint.onclick = () => {
        const wrong = [...grid.children].find((b) => !b.disabled && b.textContent !== q.answer);
        if (wrong) { wrong.disabled = true; wrong.style.opacity = '0.35'; }
        hint.disabled = true;
      };
      const skip = el('button', { class: 'btn btn-ghost' }, ['تخطي']);
      skip.onclick = () => {
        if (answered) return;
        answered = true;
        [...grid.children].forEach((b) => { b.disabled = true; if (b.textContent === q.answer) b.classList.add('ok'); });
        if (q.word) {
          const rec = ctx.state.srs[q.word.id] || newRecord();
          ctx.state.srs[q.word.id] = grade(rec, 'again');
          recordMistake(ctx, q.word, 'meaning', 'meaning');
        }
        showFeedback(false, '');
        next.classList.remove('is-hidden');
        next.textContent = i + 1 >= questions.length ? 'خلصت' : 'التالي';
      };
      help.appendChild(hint);
      help.appendChild(skip);
      body.appendChild(grid);
      body.appendChild(help);
      body.appendChild(next);
      host.appendChild(body);
    }
    show();
    return host;
  }

  if (kind === 'mistakes') {
    /* his own mistakes, asked again. A right answer clears the entry; the ending card says
       how many he cleared out of how many he sat down with. */
    const bank = (ctx.state.mistakes || []).filter((m) => m && typeof m === 'object');
    const items = bank.slice(0, 12);
    if (!items.length) {
      clear(host);
      host.appendChild(back);
      host.appendChild(el('div', { class: 'card stack' }, [
        el('p', { class: 'card-title', text: 'بنك غلطاتك فاضي' }),
        el('p', { class: 'card-sub', text: 'كل غلطة في التمارين بتتسجل هنا، وترجعلك تصلّحها.' }),
        el('button', { class: 'btn btn-primary btn-block', onclick: () => ctx.go('#/drill') }, ['→ اتمرن'])
      ]));
      return host;
    }
    let i = resumeAt();
    let fixed = 0;
    const body = el('div', { class: 'stack' });
    const drawMistake = () => {
      frame('غلطاتك');
      setProgress(i, items.length);
      host.appendChild(body);
      clear(body);
      if (i >= items.length) {
        body.appendChild(el('div', { class: 'card stack' }, [
          el('p', { class: 'card-title', text: 'خلصت مراجعة غلطاتك' }),
          el('p', { class: 'card-sub', text: `صلّحت ${fmt.n(fixed)} من ${fmt.n(items.length)}. اللي صلّحته خرج من البنك، واللي لسه هيرجعلك تاني.` }),
          el('button', { class: 'btn btn-primary btn-block', onclick: () => ctx.go('#/drill') }, ['→ اتمرن'])
        ]));
        ctx.save();
        return;
      }
      const m = items[i];
      const isGrammar = m.kind === 'grammar' && m.q;
      const prompt = isGrammar ? m.q : `إيه الكلمة الإنجليزي لـ: ${m.ar || ''}`;
      const answer = isGrammar ? m.answer : m.en;
      const options = isGrammar && Array.isArray(m.options) && m.options.length >= 2
        ? shuffle(m.options.slice(0, 3))
        : shuffle([answer, ...shuffle((ctx.course.words ? Object.values(ctx.course.words) : []).filter((w) => w && w.en && w.en !== answer)).slice(0, 2).map((w) => w.en)]);
      body.appendChild(el('p', { class: 'card-title', dir: isGrammar ? 'ltr' : 'auto', text: prompt }));
      if (m.chosen) {
        body.appendChild(el('p', { class: 'card-sub', text: `إجابتك قبل كده: ${m.chosen}` }));
      }
      const grid = el('div', { class: 'answer-grid', style: 'margin-top: var(--s3)' });
      let done = false;
      options.forEach((option) => {
        grid.appendChild(el('button', {
          class: 'answer',
          onclick: (e) => {
            if (done) return;
            done = true;
            const ok = option === answer;
            e.currentTarget.classList.add(ok ? 'ok' : 'no');
            if (!ok) [...grid.children].forEach((b) => { if (b.textContent === answer) b.classList.add('ok'); });
            if (ok) {
              fixed += 1;
              const list = ctx.state.mistakes || [];
              const at = list.indexOf(m);
              if (at >= 0) list.splice(at, 1);
              if (m.w && ctx.state.srs[m.w]) {
                ctx.state.srs[m.w] = grade(ctx.state.srs[m.w], 'good');
              }
              recordAnswer(ctx.state, m.kind === 'grammar' ? 'grammar' : 'vocab', true);
              logDay(ctx.state, { m: 1 });
              ctx.state.fixedMistakes = (Number(ctx.state.fixedMistakes) || 0) + 1;
              ctx.save();
            }
            body.appendChild(el('p', { class: ok ? 'pill good' : 'pill', text: ok ? 'صح، خرجت من البنك' : `لسه غلط. الصح: ${answer}` }));
            body.appendChild(el('button', {
              class: 'btn btn-primary btn-block',
              onclick: () => { i += 1; saveAt(i); drawMistake(); }
            }, [i + 1 >= items.length ? 'شوف النتيجة' : 'التالي']));
          }
        }, [option]));
      });
      body.appendChild(grid);
    };
    drawMistake();
    return host;
  }

  if (kind === 'weekreview') {
    /* the week's own words, recognition only, then a pointer to the week test */
    const week = day ? ctx.course.weeks[day.week - 1] : null;
    const weekWords = week ? week.words.map((id) => ctx.course.words[id]).filter((w) => w && w.ar) : [];
    if (!weekWords.length) {
      clear(host);
      host.appendChild(back);
      host.appendChild(el('div', { class: 'card stack' }, [
        el('p', { class: 'card-title', text: 'مفيش كلمات في الأسبوع ده' }),
        el('button', { class: 'btn btn-primary btn-block', onclick: () => ctx.go('#/drill') }, ['→ اتمرن'])
      ]));
      return host;
    }
    const list = weekWords.slice(0, 12);
    let i = resumeAt();
    let hits = 0;
    const body = el('div', { class: 'stack' });
    function showWeek() {
      if (i >= list.length) {
        const pct = Math.round((hits / list.length) * 100);
        frame('مراجعة الأسبوع');
        host.appendChild(body);
        clear(body);
        body.appendChild(el('div', { class: 'card stack' }, [
          el('p', { class: 'card-title', text: 'خلصت مراجعة الأسبوع' }),
          el('p', { class: 'card-sub', text: `عرفت ${fmt.n(hits)} من ${fmt.n(list.length)}. ${pct >= 70 ? 'جاهز لاختبار الأسبوع.' : 'راجع شوية كمان قبل الاختبار.'}` }),
          el('button', { class: 'btn btn-primary btn-block', onclick: () => ctx.go(`#/weektest/${day.week}`) }, ['اختبار الأسبوع']),
          el('button', { class: 'btn btn-block', onclick: () => finish('weekreview', 8) }, ['خلص المهمة'])
        ]));
        return;
      }
      const w = list[i];
      frame('مراجعة الأسبوع');
      setProgress(i, list.length);
      /* frame() clears the host, so the body has to be put back on every question */
      host.appendChild(body);
      clear(body);
      body.appendChild(el('p', { class: 'card-title', text: w.ar }));
      body.appendChild(el('p', { class: 'card-sub', text: 'اكتب الكلمة بالإنجليزي.' }));
      const input = el('input', {
        class: 'nb-textarea', dir: 'ltr', placeholder: 'English word',
        autocapitalize: 'off', autocomplete: 'off', spellcheck: 'false',
        style: 'min-height:0;height:56px;margin-top:var(--s3)'
      });
      const actions = el('div', { class: 'stack' });
      let attempts = 0;
      let done = false;
      const settle = (ok, quality, category) => {
        if (done) return;
        done = true;
        if (ok) hits += 1;
        const rec = ctx.state.srs[w.id] || newRecord();
        ctx.state.srs[w.id] = grade(rec, quality);
        recordAnswer(ctx.state, 'vocab', ok);
        logDay(ctx.state, { v: 1 });
        if (!ok) recordMistake(ctx, w, 'meaning', category);
        ctx.save();
        setTimeout(() => { i += 1; saveAt(i); showWeek(); }, ok ? 450 : 1000);
      };
      const drawActions = () => {
        clear(actions);
        actions.appendChild(el('button', {
          class: 'btn btn-primary btn-block',
          onclick: () => {
            const verdict = classify(input.value, [w.en], ['spelling']);
            attempts += 1;
            if (verdict.ok) { settle(true, attempts === 1 ? 'good' : 'hard'); return; }
            if (attempts === 1) {
              actions.appendChild(el('p', { class: 'pill', text: explainError(verdict.category, w.en) }));
              actions.appendChild(el('p', { class: 'card-sub', text: `أول حرف: ${w.en.charAt(0)} · عدد الحروف: ${w.en.length}` }));
              input.focus();
              return;
            }
            actions.appendChild(el('p', { class: 'card-sub', text: `الصح: ${w.en}` }));
            const grid = el('div', { class: 'answer-grid' });
            shuffle([w.en, ...shuffle(weekWords.filter((o) => o.id !== w.id)).slice(0, 2).map((o) => o.en)]).forEach((option) => {
              grid.appendChild(el('button', { class: 'answer', dir: 'ltr', onclick: () => settle(false, 'again', verdict.category) }, [option]));
            });
            actions.appendChild(grid);
          }
        }, ['تحقق']));
      };
      drawActions();
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') actions.querySelector('.btn-primary')?.click(); });
      body.appendChild(input);
      body.appendChild(actions);
      body.appendChild(el('button', { class: 'btn btn-ghost btn-block', onclick: () => { i += 1; saveAt(i); showWeek(); } }, ['تخطي']));
    }
    showWeek();
    host.appendChild(body);
    return host;
  }

  if (kind === 'listen') {
    const words = day ? day.words.map((id) => ctx.course.words[id]).filter(Boolean).slice(0, 4) : [];
    let i = resumeAt();
    const body = el('div', { class: 'stack' });
    function show() {
      if (i >= words.length) { finish('listen', 10); return; }
      const w = words[i];
      frame('استماع وإملاء');
      setProgress(i, words.length);
      clear(body);
      const input = el('input', { class: 'nb-textarea', style: 'min-height:0;height:56px', dir: 'ltr', placeholder: 'اكتب الجملة اللي سمعتها' });
      body.appendChild(el('p', { class: 'card-sub', text: 'اسمع الجملة واكتبها. الإملاء بيثبت الكلمة أكتر من أي حاجة.' }));
      const reveal = el('p', { class: 'card-sub', dir: 'ltr', style: 'display: none', text: w.ex });
      body.appendChild(el('div', { class: 'row', style: 'gap: var(--s2)' }, [
        el('button', { class: 'btn', onclick: () => audio.play(w.ex, { voice }) }, [icon('speaker'), ' اسمع الجملة']),
        el('button', { class: 'btn', onclick: () => audio.play(w.ex, { voice, rate: 0.7 }) }, [icon('slow'), ' ببطء']),
        el('button', { class: 'btn btn-ghost', onclick: () => { reveal.style.display = reveal.style.display === 'none' ? 'block' : 'none'; } }, ['شوف الجملة'])
      ]));
      body.appendChild(reveal);
      body.appendChild(input);
      body.appendChild(el('button', {
        class: 'btn btn-primary btn-block',
        onclick: () => {
          const heard = normText(input.value);
          const target = normText(w.ex);
          const ok = heard && (heard === target || wordOrderScore(heard, target) >= 0.8);
          toast(ok ? 'صح، تمام' : `الجملة كانت: ${w.ex}`, 3200);
          const rec = ctx.state.srs[w.id] || newRecord();
          ctx.state.srs[w.id] = grade(rec, ok ? 'good' : 'again');
          recordAnswer(ctx.state, 'listening', ok);
          logDay(ctx.state, { v: 1 });
          ctx.save();
          i += 1; saveAt(i);
          show();
        }
      }, ['تحقق']));
      host.appendChild(body);
    }
    show();
    return host;
  }

  if (kind === 'lesson') {
    const lesson = day && day.lesson;
    frame('الدرس');
    count.textContent = '';
    if (!lesson) {
      host.appendChild(el('p', { class: 'card-sub', text: 'اليوم ده مفيهوش درس جديد.' }));
      return host;
    }
    const body = el('div', { class: 'card stack' });
    body.appendChild(el('p', { class: 'card-title', text: lesson.title }));
    lesson.body.forEach((part) => {
      if (part.kind === 'example') {
        body.appendChild(el('div', { class: 'stack', style: 'gap:2px; padding: var(--s2) 0' }, [
          el('p', { dir: 'ltr', style: 'font-weight:600', text: part.en }),
          el('p', { class: 'card-sub', text: part.ar || '' }),
          el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start', onclick: () => audio.play(part.en, { voice }) }, [icon('speaker'), ' اسمع'])
        ]));
      } else if (part.kind === 'tip') {
        body.appendChild(el('p', { class: 'pill', text: part.text }));
      } else {
        body.appendChild(el('p', { class: 'card-sub', style: 'color: var(--ink)', text: part.text }));
      }
    });
    body.appendChild(el('button', {
      class: 'btn btn-primary btn-block',
      style: 'margin-top: var(--s3)',
      onclick: () => {
        if (markDone(ctx.state, day, 'lesson', 8)) { ctx.state.xp += 8; advanceIfDone(ctx.state, ctx.course); ctx.save(); }
        ctx.go(`#/session/grammar/w${day.week}d${day.n}`);
      }
    }, ['فهمت، جرّب التمارين']));
    host.appendChild(body);
    return host;
  }

  if (kind === 'speak') {
    /* the week's own speaking prompts from weeks.json, which were parsed and never shown */
    const weekPrompts = day ? (ctx.course.weeks[day.week - 1].speak || []) : [];
    const words = day ? day.words.map((id) => ctx.course.words[id]).filter(Boolean).slice(0, 4) : [];
    let i = resumeAt();
    const body = el('div', { class: 'stack' });
    const weak = ctx.state.voiceWeak || (ctx.state.voiceWeak = {});
    let promptsShown = false;

    const show = () => {
      if (i >= words.length) {
        /* the week's own prompts: say them out loud, then the task is done */
        if (!promptsShown && weekPrompts.length) {
          promptsShown = true;
          frame('نطق وكلام');
          count.textContent = '';
          clear(body);
          host.appendChild(body);
          body.appendChild(el('p', { class: 'card-sub', text: 'آخر حاجة: الجمل بتاعة الأسبوع ده. قولها بصوت عالي من غير ما تقرا من الشاشة.' }));
          weekPrompts.forEach((line) => {
            body.appendChild(el('div', { class: 'card row-between' }, [
              el('p', { dir: 'ltr', style: 'font-weight: 600', text: line }),
              el('button', { class: 'btn', onclick: () => audio.play(line, { voice }) }, [icon('speaker'), ' اسمع'])
            ]));
          });
          body.appendChild(el('button', { class: 'btn btn-primary btn-block', onclick: () => finish('speak', 8) }, ['خلصت، قولتها']));
          return;
        }
        finish('speak', 8);
        return;
      }
      const w = words[i];
      frame('نطق وكلام');
      setProgress(i, words.length);
      clear(body);
      body.appendChild(el('p', { class: 'card-sub', text: 'اسمع الجملة، وبعدين دوس المايك وقولها.' }));
      body.appendChild(el('div', { class: 'card stack' }, [
        el('p', { dir: 'ltr', style: 'font-weight:600; font-size: var(--fs-h)', text: w.ex }),
        el('p', { class: 'card-sub', text: w.ar }),
        el('div', { class: 'row', style: 'gap: var(--s2)' }, [
          el('button', { class: 'btn', onclick: () => audio.play(w.ex, { voice }) }, [icon('speaker'), ' اسمع']),
          el('button', { class: 'btn', onclick: () => audio.play(w.ex, { voice, rate: 0.7 }) }, [icon('slow'), ' أبطأ'])
        ])
      ]));

      const feedback = el('div', { class: 'stack' });
      const mic = el('button', { class: 'btn btn-primary btn-block' }, [icon('mic'), ' قولها']);
      const skip = el('button', { class: 'btn btn-block' }, ['عدّيها']);

      mic.addEventListener('click', async () => {
        clear(feedback);
        mic.disabled = true;
        mic.textContent = 'بسمعك…';
        const result = await listen({ timeout: 9000 });
        mic.disabled = false;
        mic.replaceChildren(icon('mic'), document.createTextNode(' قولها تاني'));
        if (!result.ok) {
          feedback.appendChild(el('div', { class: 'card' }, [
            el('p', { class: 'card-title', text: result.reason === 'unsupported' ? 'المايك مش متاح في المتصفح ده' : 'مسمعتش حاجة واضحة' }),
            el('p', { class: 'card-sub', text: 'اسمع الجملة وقارن بنفسك: قولها 3 مرات وبعدين عدّي. التقييم الصوتي محتاج نت، ولو النت مقطوع التطبيق بيقولك بصراحة بدل ما يديك درجة غلط.' })
          ]));
          return;
        }
        const graded = scoreSpeech(result.transcript, w.ex);
        const b = band(graded.value);
        if (graded.value < 70) weak[w.id] = { score: graded.value, at: Date.now() };
        else delete weak[w.id];
        const rec = ctx.state.srs[w.id] || newRecord();
        ctx.state.srs[w.id] = grade(rec, graded.value >= 80 ? 'good' : graded.value >= 55 ? 'hard' : 'again');
        feedback.appendChild(el('div', { class: 'card stack' }, [
          el('div', { class: 'row-between' }, [
            el('p', { class: 'card-title', text: b.label }),
            el('span', { class: 'pill' + (b.tone === 'good' ? ' good' : '') }, [ratio(graded.value, 100)])
          ]),
          el('p', { class: 'card-sub', dir: 'ltr', text: `سمعت: ${result.transcript}` }),
          graded.missed.length
            ? el('p', { class: 'card-sub', text: `كلمات محتاجة شغل: ${graded.missed.join(' · ')}` })
            : el('p', { class: 'card-sub', text: 'كل كلمة وصلت.' })
        ]));
        feedback.appendChild(el('button', { class: 'btn btn-primary btn-block', onclick: () => { i += 1; saveAt(i); ctx.save(); show(); } }, ['التالي']));
      });

      skip.addEventListener('click', () => { i += 1; saveAt(i); ctx.save(); show(); });
      body.appendChild(mic);
      body.appendChild(skip);
      body.appendChild(feedback);
      host.appendChild(body);
    };
    show();
    return host;
  }

  clear(host);
  host.appendChild(el('p', { class: 'card-sub', text: 'نوع المهمة ده لسه مش مبني.' }));
  return host;
}

function resolveDay(ctx, param) {
  if (param && param !== 'review') {
    const m = /^w(\d+)d(\d+)$/.exec(param);
    if (m) {
      const week = ctx.course.weeks[Number(m[1]) - 1];
      const day = week && week.days[Number(m[2]) - 1];
      if (day && day.words.length) return day;
    }
  }
  /* a task must never open on nothing: fall back to the day he is on, then to day one */
  const pos = Math.min(ctx.course.days.length, Math.max(1, (ctx.state.pos && ctx.state.pos.day) || 1));
  const current = ctx.course.days[pos - 1];
  if (current && current.words.length) return current;
  return ctx.course.days.find((d) => d.words.length) || null;
}

function recordGrammarMistake(ctx, row) {
  const list = ctx.state.mistakes || (ctx.state.mistakes = []);
  list.unshift({ kind: 'grammar', q: row.q, answer: row.answer, options: row.options, chosen: row.chosen, at: Date.now() });
  if (list.length > 200) list.length = 200;
  ctx.save();
}

/* Grammar used to be tested and then forgotten: the only trace of a lesson was a task flag and,
   if he got one wrong, a row in the mistake bank. A lesson he finished now enters the same review
   schedule as the words, so the structure comes back at +1, +3 and +7 days. */
function scheduleGrammar(ctx, day) {
  if (!day || !day.lesson || !day.lesson.id) return;
  const state = ctx.state;
  if (!state.objectives || typeof state.objectives !== 'object') state.objectives = {};
  const id = `obj.${day.lesson.id}`;
  if (state.objectives[id]) return;
  const today = Math.floor(Date.now() / 86400000);
  state.objectives[id] = {
    offsets: [1, 3, 7],
    step: 0,
    nextDueDay: today + 1,
    at: Date.now(),
    kind: 'grammar',
    label: day.lesson.title,
    unitId: `w${day.week}d${day.n}`
  };
}

function recordMistake(ctx, word, kind, category) {
  const list = ctx.state.mistakes || (ctx.state.mistakes = []);
  list.unshift({ w: word.id, en: word.en, ar: word.ar, kind, category: category || null, at: Date.now() });
  if (list.length > 200) list.length = 200;
  ctx.save();
}

const normText = (s) => String(s || '').toLowerCase().replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ').trim();

/* how much of the sentence arrived in the right order: a word-by-word alignment, so
   "today bad weather the is" does not pass for "the weather is bad today" */
function wordOrderScore(heard, target) {
  const a = String(heard || '').split(' ').filter(Boolean);
  const b = String(target || '').split(' ').filter(Boolean);
  if (!a.length || !b.length) return 0;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return 1 - prev[b.length] / Math.max(a.length, b.length);
}

function similarity(a, b) {
  if (!a.length || !b.length) return 0;
  const longer = a.length > b.length ? a : b;
  const shorter = a.length > b.length ? b : a;
  let matches = 0;
  for (let i = 0; i < shorter.length; i++) if (longer.includes(shorter[i])) matches++;
  return matches / longer.length;
}

function shuffle(list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
