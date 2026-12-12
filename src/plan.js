/* What a day contains. One list, used by the today screen, the learn screen and the session. */
import { dayKey } from './data.js';

export function tasksFor(day, course) {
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
  return list;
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
  const list = tasksFor(day, course);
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
    const list = tasksFor(day, course);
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
  const list = tasksFor(day, course);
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
