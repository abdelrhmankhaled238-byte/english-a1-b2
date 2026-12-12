/* Per-skill counts and a daily log, in the old app's own shapes: prog.sk[skill] = {c, n} and
   log[YYYY-MM-DD] = {v, x, n, t, l, s, m}. Every screen that talks about skills or days reads
   these, so they are written at the one place an answer happens. */
export const SKILLS = ['vocab', 'grammar', 'listening', 'speaking', 'reading', 'writing'];

export function dateKey(now = Date.now()) {
  const d = new Date(now);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

/* patch values are added to the day's counters, so a screen can log as it goes */
export function logDay(state, patch, now = Date.now()) {
  if (!state.log || typeof state.log !== 'object') state.log = {};
  const key = dateKey(now);
  const row = state.log[key] || (state.log[key] = { v: 0, x: 0, n: 0, t: 0, l: 0, s: 0, m: 0 });
  Object.entries(patch || {}).forEach(([k, value]) => {
    row[k] = (Number(row[k]) || 0) + Number(value || 0);
  });
  /* keep two months: enough for the 28-day grid and the weekly report */
  const keys = Object.keys(state.log).sort();
  if (keys.length > 70) keys.slice(0, keys.length - 70).forEach((k) => delete state.log[k]);
  return row;
}

export function recordAnswer(state, skill, ok) {
  if (!SKILLS.includes(skill)) return;
  if (!state.skills || typeof state.skills !== 'object') state.skills = {};
  const row = state.skills[skill] || (state.skills[skill] = { c: 0, n: 0 });
  row.n = (Number(row.n) || 0) + 1;
  if (ok) row.c = (Number(row.c) || 0) + 1;
}

export function skillStats(state) {
  return SKILLS.map((skill) => {
    const row = (state.skills && state.skills[skill]) || { c: 0, n: 0 };
    const n = Number(row.n) || 0;
    const c = Number(row.c) || 0;
    return { skill, c, n, acc: n ? c / n : 0 };
  });
}

export function lastDays(state, count) {
  const out = { active: 0, v: 0, x: 0, n: 0, t: 0, l: 0, s: 0, m: 0 };
  const log = state.log || {};
  for (let i = 0; i < count; i += 1) {
    const key = dateKey(Date.now() - i * 86400000);
    const row = log[key];
    if (!row) continue;
    out.active += 1;
    Object.keys(out).forEach((k) => {
      if (k === 'active') return;
      out[k] += Number(row[k]) || 0;
    });
  }
  return out;
}

/* minutes actually spent, from the tasks he finished (the old app's own per-task estimates) */
export const TASK_MINUTES = { words: 12, exercise: 8, lesson: 15, grammar: 12, listen: 10, speak: 10, weekreview: 10, reading: 20, writing: 20, order: 8 };
