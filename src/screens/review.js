/* مراجعة المهارات المستحقة — the reader the objectives queue never had.

   The video transfer item (and the unit checkpoints) write state.objectives with offsets [1,3,7].
   Until now nothing read that record, so a skill he had earned never came back and `retention` was
   never written. This screen is the return: it re-asks the same new situation, and an unassisted
   correct answer advances one step (+1 -> +3 -> +7). The third pass is what writes `retention`.
   Watching a lesson still writes nothing here, and an assisted answer never advances a step. */
import { el, clear } from '../ui.js';
import { classify } from './unit.js';
import { todayNumber } from '../srs.js';
import { videoForUnit } from '../videos.js';

const OFFSETS = [1, 3, 7];

export function dueObjectives(state, today = todayNumber()) {
  const map = (state && state.objectives) || {};
  const out = [];
  Object.keys(map).forEach((id) => {
    const row = map[id];
    if (!row || typeof row !== 'object') return;
    if (typeof row.nextDueDay !== 'number') return;
    if (row.nextDueDay <= today) out.push({ id, row });
  });
  return out.sort((a, b) => a.row.nextDueDay - b.row.nextDueDay);
}

/* Version-stamped lesson fetch, same rule as the player: the index is network-first, so a content
   deploy is visible immediately; only a network failure falls back to the cached file. */
function loadLesson(videoId) {
  const base = new URL('content/videos/', document.baseURI).href;
  return fetch(base + 'index.json', { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : null))
    .then((idx) => (idx && idx[videoId] ? idx[videoId] : null))
    .catch(() => null)
    .then((v) => fetch(base + videoId + '.json' + (v ? `?v=${v}` : '')))
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null);
}

/* The review asks the transfer item: same skill, new situation, typed production. A recognition or
   prediction item would let a tap stand in for recall, and `retention` must mean retrieval, so it is
   never used here. Falls back to any typed production checkpoint for the same objective. */
function itemFor(lesson, objectiveId) {
  if (!lesson) return null;
  let fallback = null;
  for (const scene of lesson.scenes || []) {
    for (const beat of scene.beats || []) {
      if (beat.type !== 'checkpoint') continue;
      if (!(beat.masteryTargets || []).includes(objectiveId)) continue;
      if (Array.isArray(beat.options) && beat.options.length) continue;
      if (beat.transfer) return { beat, scene };
      if (!fallback && beat.evidence === 'production') fallback = { beat, scene };
    }
  }
  return fallback;
}

export function reviewScreen(ctx) {
  const state = ctx.state;
  /* additive keys only: an existing device keeps every other field of b2state.v1 untouched */
  if (!state.objectives || typeof state.objectives !== 'object') state.objectives = {};
  if (!state.mastery || typeof state.mastery !== 'object') state.mastery = {};
  const today = todayNumber();
  const host = el('div', { class: 'stack' });
  let queue = dueObjectives(state, today);

  const empty = () => {
    clear(host);
    host.appendChild(el('div', { class: 'card stack' }, [
      el('p', { class: 'card-title', text: 'مفيش حاجة مستنية' }),
      el('p', { class: 'card-sub', text: 'كل اللي كسبته رجع في يومه. اللي جاي هيرجع لوحده كمان.' }),
      el('button', { class: 'btn btn-primary btn-block', onclick: () => ctx.go('#/today') }, ['تمام'])
    ]));
  };

  const render = () => {
    queue = dueObjectives(state, today);
    if (!queue.length) { empty(); return; }
    clear(host);
    const card = el('div', { class: 'card stack' });
    card.appendChild(el('p', { class: 'card-title', text: 'مراجعة مهارة' }));
    card.appendChild(el('p', { class: 'card-sub', text: `${queue.length} مهارة مستنية. السؤال هو نفس الموقف الجديد، والجواب الصح من غير مساعدة هو اللي بقدّم الخطوة.` }));
    host.appendChild(card);

    const entry = queue[0];
    const meta = videoForUnit(entry.row.unitId);
    const body = el('div', { class: 'card stack' });
    host.appendChild(body);
    if (!meta) {
      /* No lesson behind this objective (a unit checkpoint). The record stays: a due skill is his,
         and this screen never quietly drops one it cannot re-ask. */
      body.appendChild(el('p', { class: 'card-sub', text: 'المهارة دي من الوحدة مش من درس فيديو، فمراجعتها من الوحدة نفسها.' }));
      body.appendChild(el('button', { class: 'btn btn-block', onclick: () => ctx.go('#/learn') }, ['افتح الخطة']));
      return;
    }
    loadLesson(meta.id).then((lesson) => {
      const found = itemFor(lesson, entry.id);
      if (!found) {
        body.appendChild(el('p', { class: 'card-sub', text: 'مش لاقي السؤال بتاع المهارة دي في الدرس. المهارة سايبها في مكانها لحد ما الدرس يفتح.' }));
        body.appendChild(el('button', { class: 'btn btn-block', onclick: () => ctx.go('#/video/' + meta.id) }, ['افتح الدرس']));
        return;
      }
      const cp = found.beat;
      let attempts = 0;
      let locked = false;
      body.appendChild(el('p', { class: 'vid-cp-kicker', text: cp.kicker || 'وقفة' }));
      body.appendChild(el('p', { class: 'card-title', text: cp.prompt }));
      const input = el('input', { class: 'vid-cp-input', dir: 'ltr', type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: 'اكتب بالإنجليزي…' });
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') grade(); });
      const feedback = el('div', { class: 'stack' });
      const actions = el('div', { class: 'row', style: 'gap: var(--s2)' });

      const finish = (ok, assisted) => {
        const row = state.objectives[entry.id];
        if (!row) { render(); return; }
        if (ok && !assisted) {
          const nextStep = (row.step || 0) + 1;
          if (nextStep >= OFFSETS.length) {
            const m = state.mastery[entry.id] || { recognition: null, production: null, retention: null };
            m.retention = 'pass';
            m.at = Date.now();
            state.mastery[entry.id] = m;
            delete state.objectives[entry.id];
          } else {
            row.step = nextStep;
            row.nextDueDay = today + OFFSETS[nextStep];
            row.lastAt = Date.now();
            state.objectives[entry.id] = row;
          }
        } else {
          /* Not a step: a miss or an assisted answer keeps it due tomorrow, never counts as recall. */
          row.nextDueDay = today + 1;
          row.lastAt = Date.now();
          state.objectives[entry.id] = row;
        }
        ctx.save();
      };

      const grade = () => {
        if (locked) return;
        attempts += 1;
        const answers = [].concat(cp.correctAnswers || [], cp.acceptedVariants || []);
        const result = classify(input.value, answers, cp.errorCategories || []);
        clear(feedback);
        if (result.ok) {
          locked = true;
          feedback.appendChild(el('p', { class: 'pill good', text: (cp.feedback && cp.feedback.correct) || 'صح.' }));
          const assisted = attempts > 1;
          finish(true, assisted);
          clear(actions);
          actions.appendChild(el('button', {
            class: 'btn btn-primary btn-block',
            onclick: () => (assisted ? ctx.go('#/today') : render())
          }, [assisted ? 'تمام' : queue.length > 1 ? 'اللي بعده' : 'خلصت المراجعة']));
          return;
        }
        if (attempts === 1) {
          const hint = (cp.hints || [])[0];
          feedback.appendChild(el('p', { class: 'pill', text: hint || 'جرّب تاني، ركّز في الفعل.' }));
          return;
        }
        const cat = result.category && cp.feedback && cp.feedback.wrongCategory ? cp.feedback.wrongCategory[result.category] : null;
        feedback.appendChild(el('p', { class: 'pill bad', text: cat || 'الإجابة الصح: ' + (cp.correctAnswers || [])[0] }));
        finish(false, true);
        clear(actions);
        actions.appendChild(el('button', { class: 'btn btn-primary btn-block', onclick: () => ctx.go('#/today') }, ['راجع الدرس بعدين']));
        actions.appendChild(el('button', { class: 'btn btn-block', onclick: () => ctx.go(`#/video/${meta.videoId}`) }, ['افتح الدرس']));
      };

      actions.appendChild(el('button', { class: 'btn btn-primary btn-block', onclick: grade }, ['تأكيد']));
      body.appendChild(input);
      body.appendChild(actions);
      body.appendChild(feedback);
      body.appendChild(el('p', { class: 'card-sub', text: `المرة ${(entry.row.step || 0) + 1} من ${OFFSETS.length} — بعد آخر مرة بيتسجل الحفظ.` }));
    });
  };

  render();
  return host;
}
