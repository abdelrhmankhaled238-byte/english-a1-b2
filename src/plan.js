/* What a day contains. One list, used by the today screen, the learn screen and the session.
   The list is then ordered and cut by what the last seven days say about him (focusFor in
   stats.js): the skill he keeps getting wrong moves to the front and survives a short day, a
   skill he is clean at moves back. It applies to the day he is on and the days after it, never
   to a day he has already finished, so his history stays what it was. */
import { dayKey } from './data.js';
import { focusFor, weakObjectives } from './stats.js';

/* Minutes and weak skills from ظبط خطتك do real work here, the way the old app's
   missionPlan did: the daily minutes decide how many tasks today's plan holds, and a weak
   skill pulls its own task to the front. */
const TASK_MINS = { words: 12, exercise: 8, lesson: 15, grammar: 12, listen: 10, speak: 10 };
const SKILL_TASK = { vocab: 'words', grammar: 'grammar', listening: 'listen', speaking: 'speak', reading: 'lesson' };
const TASK_SKILL = { words: 'vocab', exercise: 'vocab', lesson: 'reading', grammar: 'grammar', listen: 'listening', speak: 'speaking', weekreview: 'vocab' };

/* A weak objective whose skill has no task in this day's list (grammar on a day without a lesson)
   still gets a place in it: the unit that teaches it. It is marked optional, so the day can close
   without it and the plan can never hold him hostage to a task he did not do. */
function focusObjective(state, tasks) {
  if (!state) return null;
  const covered = new Set(tasks.map((task) => TASK_SKILL[task.id]));
  return weakObjectives(state).find((row) => row.unitId && row.skill && !covered.has(row.skill)) || null;
}

/* The weights only apply to the day he is on and the days after it. */
function liveWeights(state, day, course) {
  if (!state || !day) return null;
  const here = currentDay(state, course);
  if (!here || day.global < here.global) return null;
  return focusFor(state).weights;
}

export function tasksFor(day, course, onb, state) {
  const words = day.words.map((id) => course.words[id]).filter(Boolean);
  const lesson = day.lesson;
  const list = [
    { id: 'words', kind: 'words', title: 'كلمات اليوم', sub: `${words.length} كلمات بالنطق والمعنى` },
    { id: 'exercise', kind: 'exercise', title: 'تمرين الكلمات', sub: `${words.length} أسئلة على كلمات النهارده` }
  ];
  if (lesson) {
    list.push({ id: 'lesson', kind: 'lesson', title: `درس: ${lesson.title}`, sub: 'شرح بالمصري مع أمثلة' });
    list.push({ id: 'grammar', kind: 'grammar', title: 'تمارين الدرس', sub: `${lesson.exercises.length} جمل ناقصة` });
  }
  list.push({ id: 'listen', kind: 'listen', title: 'استماع وإملاء', sub: `${Math.min(4, words.length)} جمل تسمعها وتكتبها` });
  list.push({ id: 'speak', kind: 'speak', title: 'نطق وكلام', sub: 'اسمع وقول بصوت عالي' });
  /* the old course closed every week with a review day; the last day of the week is that day */
  if (day.n === 7) {
    list.push({ id: 'weekreview', kind: 'weekreview', title: 'مراجعة الأسبوع', sub: 'كلمات الأسبوع كلها، وبعدها اختبار الأسبوع' });
  }

  if (!onb || typeof onb !== 'object') return list;

  let out = list.slice();
  const live = liveWeights(state, day, course);
  const weights = { ...(live || {}) };
  const w = (task) => {
    const value = weights[TASK_SKILL[task.id]];
    return value === undefined ? 1 : value;
  };
  /* an onboarding answer is the fallback, not the live estimate: it only lifts a skill nothing
     in the last seven days has anything to say about */
  (Array.isArray(onb.weak) ? onb.weak : []).forEach((skill) => {
    const taskId = SKILL_TASK[skill];
    const task = out.find((t) => t.id === taskId);
    if (task && w(task) === 1) weights[skill] = 1.4;
  });
  const place = (task) => out.findIndex((t) => t.id === task.id);

  const mins = Number(onb.mins) || 0;
  if (mins > 0) {
    const total = out.reduce((sum, t) => sum + (TASK_MINS[t.id] || 10), 0);
    if (mins < total) {
      /* the day's words are never cut; the rest of the short day is filled by weight first, then
         by the old priority, so a weak skill is what he meets in a fifteen-minute day */
      const wordsTask = out.find((t) => t.id === 'words');
      const keep = wordsTask ? [wordsTask] : [];
      let sum = wordsTask ? (TASK_MINS.words || 12) : 0;
      out.filter((t) => t !== wordsTask)
        .slice()
        .sort((a, b) => (w(b) - w(a)) || (place(a) - place(b)))
        .forEach((task) => {
          if (sum >= mins) return;
          keep.push(task);
          sum += TASK_MINS[task.id] || 10;
        });
      out = out.filter((t) => keep.includes(t));
    }
  }

  const objective = live ? focusObjective(state, out) : null;
  if (objective) {
    out.push({
      id: 'focus',
      kind: 'focus',
      optional: true,
      title: 'مهارة محتاجة شغل',
      sub: `وحدة «${objective.title || objective.unitId}»`,
      route: `#/unit/${objective.unitId}`
    });
  }

  /* order: the weakest skill first, the rest in the plan's own order */
  return out
    .map((task, index) => ({ task, index }))
    .sort((a, b) => (w(b.task) - w(a.task)) || (a.index - b.index))
    .map((row) => row.task);
}

export function doneKey(day, taskId) {
  return `${dayKey(day)}:${taskId}`;
}

export function isDone(state, day, taskId) {
  return !!state.progress.done[doneKey(day, taskId)];
}

export function markDone(state, day, taskId, points = 5) {
  const key = doneKey(day, taskId);
  if (state.progress.done[key]) return false;
  state.progress.done[key] = true;
  state.progress.tally[key] = points;
  return true;
}

export function dayDone(state, day, course) {
  const list = tasksFor(day, course, state.onb, state).filter((task) => !task.optional);
  const done = list.filter((t) => isDone(state, day, t.id)).length;
  return { done, total: list.length };
}

/* The old app marked work with its own ids: days in cov ('w1d1'), exercises as
   ex{week}.{lesson}.{item}, reading as rd{week}.{item}. Those keys were carried over but no
   new task looked at them, so every week read 0. This maps them onto the new task ids once,
   without deleting anything. */
export function applyLegacy(state, course) {
  if (state.legacyApplied) return 0;
  const done = state.progress.done || (state.progress.done = {});
  let marked = 0;
  const mark = (day, taskId) => {
    const key = doneKey(day, taskId);
    if (!done[key]) { done[key] = true; marked++; }
  };

  (state.coverage || []).forEach((entry) => {
    const m = /^w(\d+)d(\d+)$/.exec(String(entry));
    if (!m) return;
    const day = course.weeks[Number(m[1]) - 1] && course.weeks[Number(m[1]) - 1].days[Number(m[2]) - 1];
    if (!day) return;
    tasksFor(day, course).forEach((task) => mark(day, task.id));
  });

  /* the old app stored completion as a bitmask per DAY: d[dayNumber] = mask, bit i = task i
     done that day (1 << i). Those keys came across as numeric keys holding numbers. */
  Object.keys(done).forEach((key) => {
    if (!/^\d+$/.test(key)) return;
    const dayNumber = Number(key);
    const mask = Number(done[key]) || 0;
    const day = course.days[dayNumber - 1];
    if (!day) return;
    const list = tasksFor(day, course, state.onb);
    for (let i = 0; i < 16; i++) {
      if (mask & (1 << i)) {
        const task = list[i];
        if (task) mark(day, task.id);
      }
    }
  });

  Object.keys(done).forEach((key) => {
    if (/^\d+$/.test(key)) return;
    const m = /^(?:ex|rd|gr|ls|wr|sp)(\d+)/.exec(key);
    if (!m) return;
    const week = course.weeks[Number(m[1]) - 1];
    if (!week) return;
    week.days.forEach((day) => {
      if (day.lesson) mark(day, /^rd/.test(key) ? 'lesson' : 'grammar');
    });
  });

  state.legacyApplied = true;
  state.legacyMarked = (state.legacyMarked || 0) + marked;
  return marked;
}

export function wordsInSchedule(state, course, week) {
  const ids = new Set(week.words);
  return Object.keys(state.srs || {}).filter((id) => ids.has(id)).length;
}

/* Finishing every task of the day is what moves him to the next day. Without this the
   course never progresses, which is the difference between a course and a demo. */
export function advanceIfDone(state, course) {
  const day = currentDay(state, course);
  if (!day) return false;
  const list = tasksFor(day, course, state.onb, state).filter((task) => !task.optional);
  if (!list.length || !list.every((task) => isDone(state, day, task.id))) return false;
  if (day.global >= course.days.length) {
    state.finishedAt = state.finishedAt || Date.now();
    return false;
  }
  state.pos = { day: day.global + 1, task: 0 };
  return true;
}

export function currentDay(state, course) {
  const index = Math.min(course.days.length - 1, Math.max(0, (state.pos.day || 1) - 1));
  return course.days[index];
}
