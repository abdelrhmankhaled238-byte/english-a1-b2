/* The unit engine: one deterministic lesson, offline, driven entirely by content/units/<id>.json.
   It follows docs/LESSON_DESIGN_STANDARD.md: retrieval -> situation -> input -> noticing ->
   guided -> active retrieval -> independent use -> feedback -> mastery check -> schedule review.

   Design rules it keeps: no network, no model, no timers, accepted variants never marked wrong,
   hint before the answer, a second attempt before revealing, and mastery recorded per objective
   instead of per screen. It writes only new keys inside b2state.v1, so an existing device keeps
   its progress. */
import { el, clear, toast, fmt, icon } from '../ui.js';
import { grade, newRecord, todayNumber } from '../srs.js';
import { recordAnswer, logDay } from '../stats.js';
import * as audio from '../audio.js';
import { videoForUnit } from '../videos.js';

const STAGES = {
  retrieval: { no: 1, label: 'استرجاع' },
  situation: { no: 2, label: 'الموقف' },
  input: { no: 3, label: 'المدخل' },
  reading: { no: 3, label: 'قراءة' },
  noticing: { no: 4, label: 'لاحظ' },
  guided: { no: 5, label: 'تمرين موجّه' },
  retrieval2: { no: 6, label: 'استرجاع نشط' },
  independent: { no: 7, label: 'استخدم لوحدك' },
  discuss: { no: 7, label: 'مناقشة' },
  feedback: { no: 8, label: 'تصحيح' },
  mastery: { no: 9, label: 'اختبار الإتقان' },
  review: { no: 10, label: 'المراجعة' }
};

const CONTRACTIONS = [
  ["i'm", 'i am'], ["it's", 'it is'], ["that's", 'that is'], ["what's", 'what is'],
  ["she's", 'she is'], ["he's", 'he is'], ["they're", 'they are'], ["we're", 'we are'],
  ["these're", 'these are'], ["those're", 'those are'], ["you're", 'you are'],
  ["don't", 'do not'], ["doesn't", 'does not'], ["isn't", 'is not'], ["aren't", 'are not'],
  ["can't", 'can not'], ["i've", 'i have'], ["we've", 'we have']
];

export function normAnswer(value) {
  let text = String(value || '').toLowerCase().trim();
  CONTRACTIONS.forEach(([from, to]) => { text = text.split(from).join(to); });
  text = text.replace(/[.,!?;:"“”«»]/g, ' ').replace(/\s+/g, ' ').trim();
  return text;
}

function lev(a, b) {
  const m = a.length; const n = b.length;
  if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i += 1) {
    const cur = [i];
    for (let j = 1; j <= n; j += 1) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[n];
}

/* What kind of mistake was it? The category decides the sentence of feedback he gets, so it has
   to be specific: spelling, word order, agreement, plural or a plain wrong meaning. */
export function classify(input, answers, categories = []) {
  const typed = normAnswer(input);
  const list = [].concat(answers || []).map(normAnswer).filter(Boolean);
  if (!typed) return { ok: false, category: 'meaning' };
  if (list.includes(typed)) return { ok: true, category: null };
  const target = list[0] || '';
  const typedWords = typed.split(' ').filter(Boolean);
  const targetWords = target.split(' ').filter(Boolean);
  const sortedTyped = [...typedWords].sort().join(' ');
  const sortedTarget = [...targetWords].sort().join(' ');
  if (sortedTyped === sortedTarget) return { ok: false, category: 'word-order' };
  if (lev(typed, target) <= Math.max(1, Math.floor(target.length / 6))) {
    return { ok: false, category: categories.includes('spelling') ? 'spelling' : 'vocabulary' };
  }
  if (/\b(is|are|am)\b/.test(typed) !== /\b(is|are|am)\b/.test(target)) return { ok: false, category: 'agreement' };
  const pluralish = (w) => /(s|es|ren)$/.test(w);
  if (typedWords.length === targetWords.length) {
    const diff = targetWords.filter((w, i) => w !== typedWords[i]);
    if (diff.length === 1 && (pluralish(diff[0]) || pluralish(typedWords[targetWords.indexOf(diff[0])] || ''))) {
      return { ok: false, category: categories.includes('plural') ? 'plural' : 'vocabulary' };
    }
    if (diff.length === 1 && ['a', 'an', 'the'].includes(diff[0])) return { ok: false, category: 'article' };
  }
  if (/\b(a|an)\b/.test(target) && !/\b(a|an|the)\b/.test(typed)) return { ok: false, category: 'article' };
  return { ok: false, category: 'meaning' };
}

/* --- steps ------------------------------------------------------------------------------- */

function buildSteps(unit) {
  const steps = [];
  unit.stages.forEach((stage) => {
    const meta = STAGES[stage.stage] || { no: 0, label: stage.title || '' };
    const push = (step) => steps.push({ ...step, stageNo: meta.no, stageLabel: stage.title || meta.label, stage });
    if (stage.stage === 'situation') {
      push({ type: 'dialogue' });
      (stage.activities || []).forEach((activity) => push({ type: 'activity', activity }));
      return;
    }
    if (stage.stage === 'input') { push({ type: 'input' }); return; }
    if (stage.stage === 'reading') { push({ type: 'reading' }); return; }
    if (stage.stage === 'discuss') { push({ type: 'discuss' }); return; }
    if (stage.stage === 'noticing') { push({ type: 'notes' }); return; }
    if (stage.stage === 'independent') { push({ type: 'write' }); return; }
    if (stage.stage === 'mastery') {
      push({ type: 'masteryIntro' });
      (stage.activities || []).forEach((activity) => push({ type: 'activity', activity, mastery: true }));
      return;
    }
    (stage.activities || []).forEach((activity) => push({ type: 'activity', activity }));
  });
  const insertAt = steps.findIndex((s) => s.stageNo === STAGES.mastery.no);
  steps.splice(insertAt < 0 ? steps.length : insertAt, 0, { type: 'feedback', stageNo: 8, stageLabel: 'تصحيح', stage: null });
  steps.push({ type: 'review', stageNo: 10, stageLabel: 'المراجعة', stage: null });
  return steps;
}

/* --- the screen -------------------------------------------------------------------------- */

export function unitScreen(ctx, params) {
  const unitId = (params && params[0]) || 'w1u4';
  /* A career lesson is the same unit file played by the same engine; only the way back differs.
     #/unit/ci01/career/interviews goes back to the track it belongs to. */
  const back = params && params[1] === 'career'
    ? `#/career/${(params[2] || 'interviews')}`
    : '#/learn/1';
  const host = el('div', { class: 'stack' });
  host.appendChild(el('p', { class: 'card-sub', text: 'بحمّل الوحدة…' }));

  const state = ctx.state;
  if (!state.mastery || typeof state.mastery !== 'object') state.mastery = {};
  if (!state.objectives || typeof state.objectives !== 'object') state.objectives = {};
  if (!state.unitRuns || typeof state.unitRuns !== 'object') state.unitRuns = {};

  const results = [];
  const wrong = [];
  let unit = null;
  let steps = [];
  let index = 0;
  let points = 0;

  /* Second question bank: a mastery item that is failed gets a different item for the same
     objective on the retry, taken from the practice already in the unit. Without this the retry
     showed the identical question, which teaches the answer, not the objective. */
  const spareItems = {};
  const spareUsed = {};
  function indexSpares() {
    Object.keys(spareItems).forEach((k) => delete spareItems[k]);
    Object.keys(spareUsed).forEach((k) => delete spareUsed[k]);
    const masteryIds = new Set((unit.stages.find((s) => s.stage === 'mastery') || { activities: [] }).activities.map((a) => a.activityId));
    unit.stages.forEach((stage) => {
      (stage.activities || []).forEach((activity) => {
        const id = activity.objectiveId;
        if (!id || masteryIds.has(activity.activityId)) return;
        (spareItems[id] = spareItems[id] || []).push(activity);
      });
    });
  }
  function nextSpareFor(activity) {
    const id = activity.objectiveId || (activity.masteryTargets || [])[0];
    const pool = spareItems[id] || [];
    const used = spareUsed[id] || 0;
    if (!pool.length) return null;
    /* prefer the same kind of task, then anything left for the objective */
    const sameKind = pool.filter((a) => a.activityType === activity.activityType && !a.unitSpareUsed);
    const pickFrom = sameKind.length ? sameKind : pool.filter((a) => !a.unitSpareUsed);
    if (!pickFrom.length) return null;
    const alt = pickFrom[0];
    alt.unitSpareUsed = true;
    spareUsed[id] = used + 1;
    return alt;
  }
  function swapMasteryItems() {
    let swapped = 0;
    steps.filter((s) => s.mastery).forEach((step) => {
      const alt = nextSpareFor(step.activity);
      if (alt) { step.activity = alt; swapped += 1; }
    });
    return swapped;
  }

  const voice = state.voice || 'f';
  const play = (text, opts = {}) => {
    const kind = audio.play(text, { voice, ...opts });
    if (kind === 'device') toast('مفيش تسجيل للجملة دي، فبتتقال بصوت الجهاز.', 2600);
    return kind;
  };

  const bar = el('div', { class: 'meter' }, [el('i', { style: 'width: 0%' })]);
  const barLabel = el('p', { class: 'screen-sub' });
  const body = el('div', { class: 'stack' });

  function frame() {
    clear(host);
    host.appendChild(el('div', { class: 'row-between' }, [
      el('button', { class: 'btn btn-ghost unit-back', onclick: () => ctx.go(back) }, ['→ رجوع']),
      el('p', { class: 'card-title unit-head', text: unit ? unit.title : 'الوحدة' })
    ]));
    host.appendChild(el('div', { class: 'stack', style: 'gap: var(--s2)' }, [bar, barLabel]));
    host.appendChild(body);
  }

  function paintBar() {
    const step = steps[index] || steps[steps.length - 1];
    const no = step ? step.stageNo : 10;
    bar.firstChild.style.width = `${Math.round((Math.min(index, steps.length - 1) / Math.max(1, steps.length - 1)) * 100)}%`;
    barLabel.textContent = `المرحلة ${fmt.n(no)} من 10 · ${step ? step.stageLabel : ''}`;
  }

  function next() {
    index += 1;
    if (index >= steps.length) { finishUnit(); return; }
    draw();
  }

  function draw() {
    frame();
    paintBar();
    clear(body);
    delete body.dataset.activity;
    const step = steps[index];
    if (!step) { finishUnit(); return; }
    if (step.type === 'dialogue') return drawDialogue(step);
    if (step.type === 'input') return drawInput(step);
    if (step.type === 'reading') return drawReading(step);
    if (step.type === 'discuss') return drawDiscuss(step);
    if (step.type === 'notes') return drawNotes(step);
    if (step.type === 'write') return drawWrite(step);
    if (step.type === 'masteryIntro') return drawMasteryIntro(step);
    if (step.type === 'feedback') return drawFeedback(step);
    if (step.type === 'review') return drawReview(step);
    return drawActivity(step);
  }

  /* stage 2: the situation */
  function drawDialogue(step) {
    body.appendChild(el('p', { class: 'card-sub', text: step.stage.scene || 'الموقف' }));
    const vid = videoForUnit(unitId);
    if (vid) {
      body.appendChild(el('div', { class: 'card stack vid-invite' }, [
        el('p', { class: 'card-title', text: 'الموقف ده كفيديو' }),
        el('p', { class: 'card-sub', text: 'نفس الموقف بصوت مسجّل وترجمة، وفي نصه أسئلة بتوقف الفيديو. مش بديل عن الوحدة — جزء منها.' }),
        el('button', { class: 'btn btn-primary btn-block', onclick: () => ctx.go(`#/video/${vid.id}`) }, ['شاهد الدرس'])
      ]));
    }
    const card = el('div', { class: 'card stack unit-dialogue' });
    (step.stage.lines || []).forEach((line) => {
      card.appendChild(el('div', { class: 'unit-line' }, [
        el('button', { class: 'icon-btn', 'aria-label': 'اسمع', onclick: () => play(line.en) }, [icon('speaker', 18)]),
        el('div', { class: 'unit-line-main' }, [
          el('p', { dir: 'ltr', class: 'unit-en', text: line.en }),
          el('p', { class: 'card-sub', text: line.ar || '' })
        ])
      ]));
    });
    body.appendChild(card);
    body.appendChild(el('button', { class: 'btn', onclick: () => play(step.stage.lines.map((l) => l.en).join(' ')) }, [icon('speaker'), ' اسمع المحادثة كلها']));
    body.appendChild(el('button', { class: 'btn btn-primary btn-block', onclick: next }, ['فهمت، كمّل']));
  }

  /* stage 3: comprehensible input, every line playable */
  function drawInput(step) {
    if (step.stage.intro) body.appendChild(el('p', { class: 'card-sub', text: step.stage.intro }));
    const card = el('div', { class: 'card stack' });
    (step.stage.items || []).forEach((item) => {
      card.appendChild(el('div', { class: 'unit-item' }, [
        el('button', { class: 'icon-btn', 'aria-label': 'اسمع', onclick: () => play(item.en) }, [icon('speaker', 18)]),
        el('div', { class: 'unit-line-main' }, [
          el('p', { dir: 'ltr', class: 'unit-en', text: item.en }),
          el('p', { class: 'card-sub', text: item.ar || '' })
        ])
      ]));
    });
    body.appendChild(card);
    if (Array.isArray(step.stage.extra) && step.stage.extra.length) {
      const extra = el('div', { class: 'card stack' });
      step.stage.extra.forEach((item) => {
        extra.appendChild(el('div', { class: 'unit-item' }, [
          el('button', { class: 'icon-btn', 'aria-label': 'اسمع', onclick: () => play(item.en) }, [icon('speaker', 18)]),
          el('div', { class: 'unit-line-main' }, [
            el('p', { dir: 'ltr', class: 'unit-en', text: item.en }),
            el('p', { class: 'card-sub', text: `${item.ar || ''}${item.note ? ' · ' + item.note : ''}` })
          ])
        ]));
      });
      body.appendChild(extra);
    }
    body.appendChild(el('button', { class: 'btn btn-primary btn-block', onclick: next }, ['كمّل']));
  }

  /* stage 3 for B2 units: a real text, questions for gist, detail and inference. The text is not
     translated by default; a glossary is available on demand, because guessing from context is the
     skill being trained. */
  function drawReading(step) {
    const stage = step.stage;
    const text = String(stage.text || '');
    const tokens = (text.match(/[A-Za-z']+/g) || []).length;
    body.appendChild(el('div', { class: 'row-between' }, [
      el('p', { class: 'card-title', text: stage.title || 'اقرا' }),
      el('span', { class: 'pill', text: `${fmt.n(tokens)} كلمة` })
    ]));
    const card = el('div', { class: 'card stack unit-reading' });
    text.split(/\n\s*\n/).filter(Boolean).forEach((para) => {
      card.appendChild(el('p', { class: 'unit-para', text: para.trim() }));
    });
    body.appendChild(card);

    if (Array.isArray(stage.glossary) && stage.glossary.length) {
      const gloss = el('div', { class: 'card stack is-hidden' });
      stage.glossary.forEach((row) => {
        gloss.appendChild(el('div', { class: 'row-between' }, [
          el('span', { dir: 'ltr', style: 'font-weight: 600', text: row.en }),
          el('span', { class: 'card-sub', text: row.ar })
        ]));
      });
      body.appendChild(gloss);
      body.appendChild(el('button', {
        class: 'btn btn-block',
        onclick: (e) => {
          const hidden = gloss.classList.toggle('is-hidden');
          e.currentTarget.textContent = hidden ? 'افتح المفردات الصعبة' : 'اقفل المفردات';
        }
      }, ['افتح المفردات الصعبة']));
    }

    const answers = {};
    const questions = stage.questions || [];
    const list = el('div', { class: 'stack' });
    questions.forEach((q, qi) => {
      const item = el('div', { class: 'card stack' });
      item.appendChild(el('p', { class: 'card-title', text: q.q }));
      if (q.kind) item.appendChild(el('span', { class: 'pill', text: q.kind === 'infer' ? 'استنتاج' : q.kind === 'gist' ? 'الفكرة العامة' : 'تفصيلة' }));
      const grid = el('div', { class: 'answer-grid' });
      let done = false;
      (q.options || []).forEach((option) => {
        grid.appendChild(el('button', {
          class: 'answer unit-opt-ltr', dir: 'ltr',
          onclick: (e) => {
            if (done) return;
            done = true;
            const ok = (q.correctAnswers || []).some((a) => normAnswer(a) === normAnswer(option));
            answers[qi] = ok;
            e.currentTarget.classList.add(ok ? 'ok' : 'no');
            if (!ok) [...grid.children].forEach((b) => { if (normAnswer(b.textContent) === normAnswer(q.correctAnswers[0])) b.classList.add('ok'); });
            item.appendChild(el('p', { class: ok ? 'pill good' : 'pill', text: ok ? 'صح' : (q.explain || `الصح: ${q.correctAnswers[0]}`) }));
            recordAnswer(state, 'reading', ok);
            logDay(state, { n: 0 });
            if (!ok) wrong.push({ activity: { prompt: q.q, correctAnswers: q.correctAnswers, feedback: { wrongCategory: { meaning: q.explain || '' } }, skill: 'reading' }, category: 'meaning', typed: option });
            ctx.save();
          }
        }, [option]));
      });
      item.appendChild(grid);
      list.appendChild(item);
    });
    body.appendChild(list);
    body.appendChild(el('button', { class: 'btn btn-primary btn-block', onclick: next }, ['كمّل']));
  }

  /* stage 7 for B2 units: say what you think. Nothing is scored here, because there is no model
     that can judge an argument offline, and a fake score would be worse than none. */
  function drawDiscuss(step) {
    const stage = step.stage;
    body.appendChild(el('p', { class: 'card-title', text: stage.title || 'قول رأيك' }));
    if (stage.intro) body.appendChild(el('p', { class: 'card-sub', text: stage.intro }));
    (stage.prompts || []).forEach((prompt) => {
      const card = el('div', { class: 'card stack' });
      card.appendChild(el('p', { class: 'unit-en', dir: 'ltr', text: prompt.q }));
      if (prompt.ar) card.appendChild(el('p', { class: 'card-sub', text: prompt.ar }));
      if (Array.isArray(prompt.starters) && prompt.starters.length) {
        card.appendChild(el('div', { class: 'unit-tray' }, prompt.starters.map((s) => el('span', { class: 'pill', dir: 'ltr', text: s }))));
      }
      body.appendChild(card);
    });
    const area = el('textarea', { class: 'nb-textarea', dir: 'ltr', placeholder: 'Write your answer in 2-3 sentences…' });
    body.appendChild(el('p', { class: 'card-sub', text: 'اكتب أفكارك بإنجليزي الأول، وبعدها قولها بصوت عالي.' }));
    body.appendChild(area);
    const note = el('div', { class: 'stack' });
    body.appendChild(note);
    body.appendChild(el('button', {
      class: 'btn btn-block',
      onclick: () => {
        const text = String(area.value || '').trim();
        if (!text) { toast('اكتب جملة واحدة على الأقل.'); return; }
        if (!Array.isArray(state.notebook)) state.notebook = [];
        state.notebook.unshift({ id: `discuss-${unitId}-${Date.now()}`, en: text, at: Date.now(), dueAt: Date.now(), interval: 1 });
        state.unitRuns[unitId] = runRow();
        ctx.save();
        toast('اتسجل في الدفتر.');
        clear(note);
        note.appendChild(el('p', { class: 'pill good', text: 'اتسجل في الدفتر — تقدر ترجعله وتصلحه وقت ما تحب.' }));
      }
    }, ['سجّل في الدفتر']));
    body.appendChild(el('button', { class: 'btn btn-primary btn-block', onclick: next }, ['كمّل']));
  }

  /* stage 4: noticing, tap to reveal, not scored */
  function drawNotes(step) {
    body.appendChild(el('p', { class: 'card-sub', text: 'دوس على كل ملاحظة تقراها. مش عليها درجات، بس الاختبار بيبني عليها.' }));
    (step.stage.notes || []).forEach((note) => {
      const card = el('div', { class: 'card stack unit-note' });
      card.appendChild(el('p', { class: 'card-title', text: note.title }));
      const details = el('div', { class: 'stack is-hidden' }, [
        el('p', { class: 'card-sub', style: 'color: var(--ink)', text: note.rule }),
        el('div', { class: 'stack', style: 'gap: var(--s1)' }, (note.pair || []).map((pair) => el('div', { class: 'row-between' }, [
          el('p', { dir: 'ltr', style: 'font-weight: 600', text: pair.en }),
          el('span', { class: 'card-sub', text: pair.ar || '' })
        ]))),
        note.arabic ? el('p', { class: 'card-sub', text: note.arabic }) : null,
        note.error ? el('p', { class: 'pill', text: note.error }) : null
      ]);
      card.appendChild(details);
      card.appendChild(el('button', {
        class: 'btn btn-block',
        onclick: (e) => {
          const hidden = details.classList.toggle('is-hidden');
          e.currentTarget.textContent = hidden ? 'اقرا الملاحظة' : 'اقفلها';
        }
      }, ['اقرا الملاحظة']));
      body.appendChild(card);
    });
    body.appendChild(el('button', { class: 'btn btn-primary btn-block', onclick: next }, ['فهمت، كمّل']));
  }

  /* stage 5-6, 9: one activity per screen */
  function drawActivity(step) {
    const activity = step.activity;
    const stage = step.stage;
    if (stage && stage.intro && step === steps.find((s) => s.stage === stage)) {
      body.appendChild(el('p', { class: 'card-sub', text: stage.intro }));
    }
    if (activity.model) {
      body.appendChild(el('div', { class: 'card' }, [
        el('p', { class: 'card-sub', text: 'المثال:' }),
        el('p', { dir: 'ltr', class: 'unit-en', text: activity.model })
      ]));
    }
    body.appendChild(el('p', { class: 'card-title', dir: activity.activityType === 'type_word' ? 'rtl' : 'auto', text: activity.prompt }));

    body.dataset.activity = activity.activityId;
    body.dataset.activity = activity.activityId;
    const record = { activityId: activity.activityId, ok: false, attempts: 0, assisted: false, category: null, typed: '', mastery: !!step.mastery };
    results.push(record);
    const slot = el('div', { class: 'stack' });
    body.appendChild(slot);

    const finish = (ok, category, typed) => {
      record.ok = ok;
      record.category = category;
      record.typed = typed;
      recordAnswer(state, activity.skill, ok);
      logDay(state, { n: 0, x: 0, t: 0 });
      if (!ok) {
        wrong.push({ activity, category, typed });
        pushMistake(activity, category, typed);
      }
      if (ok && activity.masteryTargets && activity.masteryTargets.length) markObjective(activity, 'production');
      if (ok && activity.activityType === 'pick') markObjective(activity, 'recognition');
      state.unitRuns[unitId] = runRow();
      ctx.save();
      next();
    };

    if ((activity.activityType === 'pick' || activity.activityType === 'listen_pick')
      && Array.isArray(activity.options) && activity.options.length) {
      if (activity.activityType === 'listen_pick') {
        slot.appendChild(el('button', { class: 'btn btn-block', onclick: () => play(activity.audio) }, [icon('speaker'), ' اسمع الجملة']));
        slot.appendChild(el('button', { class: 'btn btn-block', onclick: () => play(activity.audio, { rate: 0.7 }) }, [icon('slow'), ' أبطأ']));
      }
      const grid = el('div', { class: 'answer-grid', style: 'margin-top: var(--s3)' });
      let locked = false;
      activity.options.forEach((option) => {
        grid.appendChild(el('button', {
          class: 'answer' + (activity.activityType === 'listen_pick' ? ' unit-opt-ltr' : ''),
          dir: activity.activityType === 'listen_pick' ? 'ltr' : 'auto',
          onclick: (e) => {
            if (locked) return;
            locked = true;
            const ok = (activity.correctAnswers || []).some((a) => normAnswer(a) === normAnswer(option));
            e.currentTarget.classList.add(ok ? 'ok' : 'no');
            record.attempts += 1;
            slot.appendChild(el('div', { class: 'card stack' }, [
              el('p', { class: 'card-title', text: ok ? activity.feedback.correct : (activity.feedback.wrongCategory?.meaning || 'الإجابة الصح: ' + activity.correctAnswers[0]) }),
              ok ? null : el('p', { class: 'card-sub', text: `الصح: ${activity.correctAnswers[0]}` })
            ]));
            slot.appendChild(el('button', { class: 'btn btn-primary btn-block', onclick: () => finish(ok, ok ? null : 'meaning', option) }, ['التالي']));
          }
        }, [option]));
      });
      slot.appendChild(grid);
      return;
    }

    if (activity.activityType === 'build') {
      const chosen = [];
      const tray = el('div', { class: 'unit-tray' });
      const line = el('p', { class: 'unit-built', dir: 'ltr' });
      const drawTray = () => {
        clear(tray);
        activity.tiles.forEach((tile, i) => {
          if (chosen.includes(i)) return;
          tray.appendChild(el('button', {
            class: 'unit-tile',
            dir: 'ltr',
            onclick: () => { chosen.push(i); drawTray(); drawLine(); }
          }, [tile]));
        });
      };
      const drawLine = () => {
        clear(line);
        chosen.forEach((tileIndex) => {
          line.appendChild(el('button', {
            class: 'unit-tile on',
            dir: 'ltr',
            onclick: () => { chosen.splice(chosen.indexOf(tileIndex), 1); drawTray(); drawLine(); }
          }, [activity.tiles[tileIndex]]));
        });
        if (!chosen.length) line.appendChild(el('span', { class: 'card-sub', text: 'دوس على الكلمات بالترتيب' }));
      };
      drawTray(); drawLine();
      slot.appendChild(line);
      slot.appendChild(tray);
      /* One verdict per answer. The check button stays in the DOM after a verdict, so a second
         tap (or an impatient double tap on a phone) used to append a second «صح» and a second
         «التالي» to the same card. It is removed the moment the answer is settled. */
      const check = el('button', {
        class: 'btn btn-primary btn-block',
        onclick: () => {
          if (check.dataset.settled) return;
          const typed = chosen.map((i) => activity.tiles[i]).join(' ');
          const verdict = classify(typed, activity.correctAnswers, activity.errorCategories);
          record.attempts += 1;
          const settle = () => { check.dataset.settled = '1'; check.remove(); };
          if (verdict.ok) {
            settle();
            slot.appendChild(el('p', { class: 'pill good', text: activity.feedback.correct }));
            slot.appendChild(el('button', { class: 'btn btn-primary btn-block', onclick: () => finish(true, null, typed) }, ['التالي']));
            return;
          }
          if (record.attempts === 1) {
            record.assisted = true;
            slot.appendChild(el('p', { class: 'pill', text: `مش مظبوط. ${(activity.hints || [])[0] || ''}` }));
            return;
          }
          slot.appendChild(el('div', { class: 'card stack' }, [
            el('p', { class: 'card-title', text: activity.feedback.wrongCategory?.[verdict.category] || 'شوف الصح' }),
            el('p', { class: 'card-sub', dir: 'ltr', text: activity.correctAnswers[0] })
          ]));
          settle();
          slot.appendChild(el('button', { class: 'btn btn-primary btn-block', onclick: () => finish(false, verdict.category, typed) }, ['التالي']));
        }
      }, ['تحقق']);
      slot.appendChild(check);
      return;
    }

    /* typed: type_word, type_sentence, transform */
    const input = el('input', {
      class: 'nb-textarea unit-input',
      dir: 'ltr',
      placeholder: activity.activityType === 'type_word' ? 'اكتب الكلمة' : 'اكتب الجملة',
      autocapitalize: 'off',
      autocomplete: 'off',
      spellcheck: 'false'
    });
    const actions = el('div', { class: 'stack' });
    const drawActions = () => {
      clear(actions);
      const check = el('button', {
        class: 'btn btn-primary btn-block',
        onclick: () => {
          if (check.dataset.settled) return;
          const typed = input.value;
          const verdict = classify(typed, [...(activity.correctAnswers || []), ...(activity.acceptedVariants || [])], activity.errorCategories);
          record.attempts += 1;
          const settle = () => { check.dataset.settled = '1'; check.remove(); };
          if (verdict.ok) {
            settle();
            actions.appendChild(el('p', { class: 'pill good', text: activity.feedback.correct }));
            actions.appendChild(el('button', { class: 'btn btn-primary btn-block', onclick: () => finish(true, null, typed) }, ['التالي']));
            return;
          }
          if (record.attempts === 1) {
            record.assisted = true;
            const hint = (activity.hints || [])[0] || 'جرّب تاني، ركّز في القاعدة.';
            actions.appendChild(el('div', { class: 'card stack' }, [
              el('p', { class: 'card-title', text: 'قريب. جرّب تاني' }),
              el('p', { class: 'card-sub', text: hint })
            ]));
            input.focus();
            return;
          }
          actions.appendChild(el('div', { class: 'card stack' }, [
            el('p', { class: 'card-title', text: activity.feedback.wrongCategory?.[verdict.category] || 'الإجابة الصح' }),
            el('p', { class: 'card-sub', dir: 'ltr', text: activity.correctAnswers[0] }),
            el('p', { class: 'card-sub', text: 'السؤال ده هيرجعلك في المراجعة.' })
          ]));
          settle();
          actions.appendChild(el('button', { class: 'btn btn-primary btn-block', onclick: () => finish(false, verdict.category, typed) }, ['التالي']));
        }
      }, ['تحقق']);
      actions.appendChild(check);
    };
    drawActions();
    slot.appendChild(input);
    slot.appendChild(actions);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') actions.querySelector('.btn-primary')?.click(); });
    return;
  }

  function drawMasteryIntro(step) {
    const stage = step.stage;
    body.appendChild(el('div', { class: 'card stack' }, [
      el('p', { class: 'card-title', text: 'اختبار الإتقان' }),
      el('p', { class: 'card-sub', text: stage.intro || '' }),
      el('p', { class: 'card-sub', text: `النجاح من ${fmt.n(stage.passMark || 5)} من ${fmt.n((stage.activities || []).length)}.` })
    ]));
    body.appendChild(el('button', { class: 'btn btn-primary btn-block', onclick: next }, ['يلا بينا']));
  }

  /* stage 7: independent use, writing + speaking self-check, never marked wrong */
  function drawWrite(step) {
    const stage = step.stage;
    body.appendChild(el('p', { class: 'card-title', text: stage.prompt }));
    const area = el('textarea', { class: 'nb-textarea', dir: 'ltr', placeholder: 'My name is …' });
    body.appendChild(area);
    const checklist = el('div', { class: 'card stack' });
    checklist.appendChild(el('p', { class: 'card-title', text: 'بص على الكتابة بنفسك' }));
    (stage.checklist || []).forEach((line) => {
      const box = el('input', { type: 'checkbox' });
      checklist.appendChild(el('label', { class: 'unit-check' }, [box, el('span', { text: line })]));
    });
    const notes = el('div', { class: 'stack unit-notes' });
    body.appendChild(checklist);
    body.appendChild(notes);

    const say = el('div', { class: 'card stack is-hidden' }, [
      el('p', { class: 'card-title', text: 'قول الجمل بصوت عالي' }),
      el('p', { class: 'card-sub', text: 'اسمع النموذج، وبعدين قول جملتك إنت. ده تدريب كلام مش امتحان، ومفيش درجة بتتخترع.' }),
      el('div', { class: 'row', style: 'gap: var(--s2)' }, [
        el('button', { class: 'btn', onclick: () => play(stage.model) }, [icon('speaker'), ' اسمع النموذج']),
        el('button', { class: 'btn', onclick: () => { logDay(state, { s: 1 }); toast('اتسجل إنك قلت الجمل بصوت عالي.'); } }, [icon('mic'), ' قولتها'])
      ])
    ]);

    body.appendChild(el('button', {
      class: 'btn btn-primary btn-block',
      onclick: () => {
        const text = String(area.value || '').trim();
        clear(notes);
        const found = stage.rubric ? assessRubric(text, stage.rubric) : checkWriting(text, stage);
        if (!text) { notes.appendChild(el('p', { class: 'pill', text: 'لسه مفيش كتابة. اكتب جملة واحدة على الأقل.' })); return; }
        found.forEach((line) => notes.appendChild(el('p', { class: 'pill' + (line.ok ? ' good' : ''), text: `${line.ok ? '✓' : '·'} ${line.label}${line.note ? ' — ' + line.note : ''}` })));
        if (stage.rubric) {
          const core = found.filter((f) => ['task', 'organisation', 'range'].includes(f.id));
          if (core.every((f) => f.ok) && stage.rubric.objectiveId) {
            const row = (state.mastery[stage.rubric.objectiveId]) || { recognition: null, production: null, retention: null };
            row.production = 'pass';
            row.at = Date.now();
            row.unitId = unitId;
            state.mastery[stage.rubric.objectiveId] = row;
          }
          notes.appendChild(el('p', { class: 'card-sub', text: 'ده فحص ميكانيكي للمعايير (طول، تنظيم، تراكيب، سلامة شكل). جودة الحجة نفسها محتاجة قاري بشري.' }));
        }
        if (text) {
          const entry = { id: `unit-${unitId}-${Date.now()}`, en: text, at: Date.now(), dueAt: Date.now(), interval: 1 };
          if (!Array.isArray(state.notebook)) state.notebook = [];
          state.notebook.unshift(entry);
          if (state.notebook.length > 200) state.notebook.length = 200;
          points += 6;
          state.xp = (Number(state.xp) || 0) + 6;
          const key = new Date().toISOString().slice(0, 10);
          state.days[key] = (Number(state.days[key]) || 0) + 6;
          logDay(state, { n: 1, x: 6 });
          state.unitRuns[unitId] = runRow();
          ctx.save();
        }
        say.classList.remove('is-hidden');
        notes.appendChild(say);
        notes.appendChild(el('button', { class: 'btn btn-primary btn-block', onclick: next }, ['كمّل']));
      }
    }, ['راجع كتابتي']));
  }

  /* stage 8: the errors he actually made, with the rule and a replay */
  function drawFeedback(step) {
    if (!wrong.length) {
      body.appendChild(el('div', { class: 'card stack' }, [
        el('p', { class: 'card-title', text: 'مفيش حاجة محتاجة تصحيح' }),
        el('p', { class: 'card-sub', text: 'كل اللي جاوبته كان صح من أول مرة. الاختبار جاي.' })
      ]));
      body.appendChild(el('button', { class: 'btn btn-primary btn-block', onclick: next }, ['كمّل']));
      return;
    }
    body.appendChild(el('p', { class: 'card-sub', text: 'دي الحاجات اللي اتعثرت فيها، ومعاها القاعدة في سطر.' }));
    wrong.slice(0, 6).forEach((row) => {
      const activity = row.activity;
      body.appendChild(el('div', { class: 'card stack' }, [
        el('p', { class: 'card-title', text: activity.prompt }),
        el('p', { class: 'card-sub', text: activity.feedback.wrongCategory?.[row.category] || activity.feedback.correct }),
        el('p', { class: 'card-sub', dir: 'ltr', text: `الصح: ${activity.correctAnswers[0]}` }),
        activity.audio ? el('button', { class: 'btn btn-ghost', onclick: () => play(activity.audio) }, [icon('speaker'), ' اسمعها']) : null
      ]));
    });
    body.appendChild(el('button', { class: 'btn btn-primary btn-block', onclick: next }, ['فهمت، الاختبار']));
  }

  /* stage 10: what got scheduled, and where he stands per objective */
  function drawReview(step) {
    const mastery = state.mastery || {};
    const stage = unit.stages.find((s) => s.stage === 'mastery');
    const masterySteps = steps.filter((s) => s.mastery);
    const masteryResults = results.filter((r) => r.mastery);
    const correct = masteryResults.filter((r) => r.ok).length;
    const total = masteryResults.length || (stage ? stage.activities.length : 0);
    const passMark = (stage && stage.passMark) || 5;
    const passed = correct >= passMark;

    scheduleReview(passed);

    body.appendChild(el('div', { class: 'card stack' }, [
      el('p', { class: 'card-title', text: passed ? 'الوحدة خلصت ونجحت' : 'الوحدة خلصت، والاختبار محتاج محاولة تانية' }),
      el('p', { class: 'card-sub', text: `اختبار الإتقان: ${fmt.n(correct)} من ${fmt.n(total)}. النجاح من ${fmt.n(passMark)}.` })
    ]));

    const rows = Object.entries(mastery).filter(([id]) => unit.learningObjectives.some((o) => o.id === id));
    if (rows.length) {
      const card = el('div', { class: 'card stack' });
      card.appendChild(el('p', { class: 'card-title', text: 'اللي اتسجل عنك' }));
      rows.forEach(([id, row]) => {
        const objective = unit.learningObjectives.find((o) => o.id === id);
        const stateAr = row.production === 'pass' ? 'بتنتجه بنفسك' : row.recognition === 'pass' ? 'بتعرفه لما تشوفه' : 'محتاج شغل';
        card.appendChild(el('div', { class: 'row-between' }, [
          el('span', { class: 'card-sub', text: objective ? objective.ar : id }),
          el('span', { class: 'pill' + (row.production === 'pass' ? ' good' : ''), text: stateAr })
        ]));
      });
      body.appendChild(card);
    }

    const wordIds = (unit.review && unit.review.wordIds) || [];
    const nextDays = wordIds.map((id) => state.srs[id]).filter(Boolean).map((rec) => rec.d);
    const soonest = nextDays.length ? Math.min(...nextDays) - todayNumber() : null;
    body.appendChild(el('div', { class: 'card stack' }, [
      el('p', { class: 'card-title', text: 'المراجعة' }),
      el('p', { class: 'card-sub', text: soonest !== null && soonest > 0
        ? `الكلمات الستة دخلت جدول المراجعة، وأقرب مراجعة بعد ${fmt.n(soonest)} يوم.`
        : 'الكلمات الستة دخلت جدول المراجعة.' }),
      el('p', { class: 'card-sub', text: 'قواعد الوحدة اتجدولت كمان: بكرة، وبعد 3 أيام، وبعد أسبوع.' })
    ]));

    if (!passed) {
      const missed = wrong.filter((w) => w.activity.masteryTargets && w.activity.masteryTargets.length);
      body.appendChild(el('div', { class: 'card stack' }, [
        el('p', { class: 'card-title', text: 'إيه اللي محتاج شغل' }),
        ...(missed.length
          ? missed.slice(0, 3).map((w) => el('p', { class: 'card-sub', text: `${w.activity.prompt} — ${w.activity.feedback.wrongCategory?.[w.category] || ''}` }))
          : [el('p', { class: 'card-sub', text: 'راجع الملاحظات وارجع للاختبار.' })]),
        el('button', { class: 'btn btn-block', onclick: () => {
          const swapped = swapMasteryItems();
          index = steps.findIndex((s) => s.type === 'masteryIntro');
          if (index < 0) index = 0;
          results.length = 0; wrong.length = 0;
          if (swapped) toast('الاختبار التاني بأسئلة تانية على نفس النقط.', 2600);
          draw();
        } }, ['راجع وأعد الاختبار بأسئلة تانية'])
      ]));
    }

    body.appendChild(el('button', { class: 'btn btn-primary btn-block', onclick: finishUnit }, ['خلصت، اقفل الوحدة']));
  }

  function scheduleReview(passed) {
    const review = unit.review || {};
    const today = todayNumber();
    (review.wordIds || []).forEach((id) => {
      const rows = results.filter((r) => {
        const a = steps.find((s) => s.activity && s.activity.activityId === r.activityId);
        if (!a) return false;
        return (a.activity.correctAnswers || []).some((ans) => normAnswer(ans) === normAnswer(id));
      });
      const rec = state.srs[id] || newRecord();
      if (!rows.length) {
        /* shown in the input stage but never typed: it is not mastered, it is scheduled to come back */
        state.srs[id] = grade(rec, 'hard');
        return;
      }
      const ok = rows.every((r) => r.ok && !r.assisted);
      state.srs[id] = grade(rec, ok ? 'good' : 'again');
    });
    Object.keys(review.objectiveOffsets || {}).forEach((objectiveId) => {
      const offsets = review.objectiveOffsets[objectiveId];
      const targets = results.filter((r) => {
        const step = steps.find((s) => s.activity && s.activity.activityId === r.activityId);
        return step && (step.activity.masteryTargets || []).includes(objectiveId);
      });
      const ok = targets.length ? targets.every((r) => r.ok) : passed;
      if (!ok) return;
      state.objectives[objectiveId] = {
        offsets,
        step: 0,
        nextDueDay: today + (offsets[0] || 1),
        at: Date.now(),
        unitId
      };
      if (state.mastery[objectiveId]) state.mastery[objectiveId].retention = null;
    });
    ctx.save();
  }

  function markObjective(activity, kind) {
    (activity.masteryTargets || []).forEach((id) => {
      const row = state.mastery[id] || { recognition: null, production: null, retention: null, at: Date.now() };
      row[kind] = 'pass';
      row.at = Date.now();
      row.unitId = unitId;
      /* the skill the objective belongs to, so the weekly report can weight the right task */
      if (activity.skill) row.skill = activity.skill;
      state.mastery[id] = row;
    });
  }

  function pushMistake(activity, category, typed) {
    const list = state.mistakes || (state.mistakes = []);
    list.unshift({
      kind: 'grammar',
      q: activity.prompt,
      answer: (activity.correctAnswers || [])[0] || '',
      options: [],
      chosen: typed || '',
      category: category || 'meaning',
      at: Date.now()
    });
    if (list.length > 200) list.length = 200;
  }

  function runRow() {
    const answered = results.length;
    const ok = results.filter((r) => r.ok).length;
    return {
      unitId,
      startedAt: (state.unitRuns[unitId] && state.unitRuns[unitId].startedAt) || Date.now(),
      at: Date.now(),
      index,
      answered,
      ok,
      points
    };
  }

  function finishUnit() {
    const answered = results.filter((r) => !r.mastery);
    const ok = answered.filter((r) => r.ok).length;
    points += 4;
    state.xp = (Number(state.xp) || 0) + 4;
    const key = new Date().toISOString().slice(0, 10);
    state.days[key] = (Number(state.days[key]) || 0) + 4;
    logDay(state, { n: 1, x: 4, t: (unit && unit.estimatedMinutes) || 14 });
    state.unitRuns[unitId] = runRow();
    /* The plan's day rows read this to say «خلصت»: a unit is done when he closes it here at the
       review screen, not when he has opened it. Only a new key is written, so nothing he already
       has on the device changes shape. */
    state.unitDone = state.unitDone || {};
    state.unitDone[unitId] = { at: Date.now(), ok, total: answered.length };
    ctx.save();
    clear(host);
    host.appendChild(el('div', { class: 'card stack', style: 'text-align:center' }, [
      el('p', { class: 'screen-title', text: 'خلصت الوحدة' }),
      el('p', { class: 'screen-sub', text: `${fmt.n(ok)} من ${fmt.n(answered.length)} صح في التمارين` }),
      el('button', { class: 'btn btn-primary btn-block', style: 'margin-top: var(--s3)', onclick: () => ctx.go(back) }, [params && params[1] === 'career' ? 'رجوع للمسار' : 'رجوع للخطة']),
      el('button', { class: 'btn btn-block', onclick: () => ctx.go('#/today') }, ['النهارده'])
    ]));
  }

  /* --- boot ------------------------------------------------------------------------------- */

  fetch(`content/units/${unitId}.json`)
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      if (!data) {
        clear(host);
        host.appendChild(el('div', { class: 'card stack' }, [
          el('p', { class: 'card-title', text: 'الوحدة مش موجودة' }),
          el('p', { class: 'card-sub', text: 'الملف مش محمّل. جرّب تفتحها تاني.' }),
          el('button', { class: 'btn btn-primary btn-block', onclick: () => ctx.go(back) }, ['رجوع للخطة'])
        ]));
        return;
      }
      unit = data;
      steps = buildSteps(unit);
      indexSpares();
      if (!state.unitRuns[unitId]) state.unitRuns[unitId] = { unitId, startedAt: Date.now() };
      draw();
    })
    .catch(() => {
      clear(host);
      host.appendChild(el('div', { class: 'card stack' }, [
        el('p', { class: 'card-title', text: 'الوحدة مش محمّلة' }),
        el('p', { class: 'card-sub', text: 'افتحها تاني، ولو المشكلة فضلت قولّي.' }),
        el('button', { class: 'btn btn-primary btn-block', onclick: () => ctx.go(back) }, ['رجوع للخطة'])
      ]));
    });

  return host;
}

/* A rubric that can be checked without a model: task response (length and the required moves),
   organisation (paragraphing and linking), range (does the target structure actually appear) and
   mechanical accuracy. It says what it cannot judge. */
export function assessRubric(text, rubric) {
  const raw = String(text || '').trim();
  const words = raw.match(/[A-Za-z']+/g) || [];
  const lower = raw.toLowerCase();
  const paragraphs = raw.split(/\n\s*\n/).filter((p) => p.trim());
  const sentences = raw.split(/[.!?]+/).map((s) => s.trim()).filter(Boolean);
  const minW = Number(rubric.minWords) || 80;
  const maxW = Number(rubric.maxWords) || 160;
  const required = (rubric.requiredPhrases || []).map((p) => ({ p, hit: lower.includes(String(p).toLowerCase()) }));
  const linkers = (rubric.linkers || []).filter((l) => lower.includes(String(l).toLowerCase()));
  const structures = (rubric.structures || []).map((s) => ({ s, hit: new RegExp(s.re, 'i').test(raw) }));
  const out = [];

  const missing = required.filter((r) => !r.hit).map((r) => r.p);
  out.push({
    id: 'task',
    label: `المهمة: ${words.length} كلمة`,
    ok: words.length >= minW && words.length <= maxW && missing.length === 0,
    note: words.length < minW ? `محتاج ${minW}-${maxW} كلمة` : words.length > maxW ? `طويل عن ${maxW} كلمة` : missing.length ? `ناقص: ${missing.join('، ')}` : 'الطول والعناصر المطلوبة موجودين'
  });

  const gentle = minW < 30;
  out.push({
    id: 'organisation',
    label: 'التنظيم والربط',
    ok: gentle
      ? sentences.length >= 2 && linkers.length >= 1
      : (paragraphs.length >= 2 || sentences.length >= 4) && linkers.length >= 2,
    note: linkers.length >= 2 ? `روابط استخدمتها: ${linkers.slice(0, 4).join('، ')}` : 'استخدم رابطين على الأقل من: ' + (rubric.linkers || []).slice(0, 6).join('، ')
  });

  const used = structures.filter((s) => s.hit).map((s) => s.s);
  out.push({
    id: 'range',
    label: 'التراكيب المستهدفة',
    ok: used.length >= 1,
    note: used.length ? `استخدمت: ${used.map((s) => s.label || s.re).join('، ')}` : 'محتاج تركيب واحد على الأقل من: ' + structures.map((s) => s.label || s.re).join('، ')
  });

  out.push({
    id: 'accuracy',
    label: 'سلامة الشكل',
    ok: /^[A-Z]/.test(raw) && /[.!?]\s*$/.test(raw) && !/\s{2,}/.test(raw),
    note: 'حرف كبير في البداية، علامة في الآخر، ومن غير مسافات مكررة'
  });
  return out;
}

/* Mechanical writing notes only: things that can be checked without a model of the learner.
   Anything about meaning or style is left to the learner's own checklist. */
export function checkWriting(text, stage) {
  const raw = String(text || '').trim();
  const words = raw.match(/[A-Za-z']+/g) || [];
  const sentences = raw.split(/[.!?]+/).map((s) => s.trim()).filter(Boolean);
  const lower = raw.toLowerCase();
  const timeWords = (stage && stage.timeWords) || [];
  const out = [];
  out.push({ ok: /^[A-Z]/.test(raw), text: 'بدأت بحرف كبير' });
  out.push({ ok: /[.!?]\s*$/.test(raw), text: 'ختمت بنقطة أو علامة سؤال' });
  out.push({ ok: words.length >= ((stage && stage.minWords) || 8), text: `كتبت ${words.length} كلمة على الأقل` });
  out.push({ ok: /(^|\s)i(\s|'|m)/.test(lower) ? !/\bi\b/.test(raw.split(/\s+/).filter((w) => w === 'i').join(' ')) : true, text: 'كتبت I بحرف كبير' });
  out.push({ ok: /this is|these are|i am|my name is/.test(lower), text: 'استخدمت تعبير من الوحدة (this is / these are / my name is)' });
  out.push({ ok: !timeWords.length || timeWords.some((w) => lower.includes(w)), text: 'ذكرت وقت' });
  out.push({ ok: sentences.length >= 2, text: 'كتبت جملتين على الأقل' });
  return out;
}
