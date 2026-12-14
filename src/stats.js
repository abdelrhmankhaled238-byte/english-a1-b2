/* Per-skill counts and a daily log, in the old app's own shapes: prog.sk[skill] = {c, n} and
   log[YYYY-MM-DD] = {v, x, n, t, l, s, m}. Every screen that talks about skills or days reads
   these, so they are written at the one place an answer happens. */
import { UNITS } from './units.js';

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

export function recordAnswer(state, skill, ok, now = Date.now()) {
  if (!SKILLS.includes(skill)) return;
  if (!state.skills || typeof state.skills !== 'object') state.skills = {};
  const row = state.skills[skill] || (state.skills[skill] = { c: 0, n: 0 });
  row.n = (Number(row.n) || 0) + 1;
  if (ok) row.c = (Number(row.c) || 0) + 1;
  /* `skills` is all-time, so it can never answer "how was this week". The same answer is counted
     under its own day too, and that is what the weekly report reads. Additive inside b2state.v1. */
  if (!state.skillLog || typeof state.skillLog !== 'object') state.skillLog = {};
  const key = dateKey(now);
  const day = state.skillLog[key] || (state.skillLog[key] = {});
  const cell = day[skill] || (day[skill] = { c: 0, n: 0 });
  cell.n = (Number(cell.n) || 0) + 1;
  if (ok) cell.c = (Number(cell.c) || 0) + 1;
  const keys = Object.keys(state.skillLog).sort();
  if (keys.length > 60) keys.slice(0, keys.length - 60).forEach((k) => delete state.skillLog[k]);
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

/* --- the week, read back ----------------------------------------------------------------
   Two readers of the same seven days, both from records the app already writes:
   - weeklyReport() is what the report screen shows: the skills he practised and how they went,
     the results he passed and failed, and the errors that keep coming back with the sentences.
   - focusFor() is what the plan reads: one weight per skill and the objectives he only
     recognises, so tasksFor() can sort and cut the day by them.
   Nothing here fetches, so the report opens with no network. */

export const SKILL_AR = {
  vocab: 'المفردات', grammar: 'القواعد', listening: 'الاستماع',
  speaking: 'الكلام', reading: 'القراءة', writing: 'الكتابة'
};

export const CATEGORY_AR = {
  'word-order': 'ترتيب الكلمات',
  agreement: 'الفعل مع الفاعل',
  plural: 'الجمع',
  article: 'a / an / the',
  spelling: 'الإملاء',
  vocabulary: 'الكلمة الغلط',
  meaning: 'المعنى',
  words: 'كلمات بتتكرر غلط'
};

/* which task trains which skill, the same map the plan uses */
const CATEGORY_SKILL = {
  'word-order': 'grammar', agreement: 'grammar', plural: 'grammar', article: 'grammar',
  spelling: 'vocab', vocabulary: 'vocab', meaning: 'vocab', words: 'vocab'
};

const CHECKPOINT_AR = {
  'cp-a2': 'اختبار الأسابيع 1-4', 'cp-b1': 'اختبار الأسابيع 1-8', 'final-b2': 'الاختبار النهائي'
};

const DAY_MS = 86400000;

export function weekKeys(now = Date.now(), count = 7) {
  const keys = [];
  for (let i = 0; i < count; i += 1) keys.push(dateKey(now - i * DAY_MS));
  return keys;
}

function unitTitle(id) {
  const unit = UNITS.find((u) => u.id === id);
  return unit ? unit.title : '';
}

export function weeklyReport(state, now = Date.now()) {
  const keys = weekKeys(now);
  const inWeek = new Set(keys);
  const inWindow = (at) => Number(at) > 0 && inWeek.has(dateKey(Number(at)));

  const log = (state && state.log) || {};
  const days = { active: 0, minutes: 0, tasks: 0, points: 0, reviews: 0, listening: 0, speaking: 0 };
  keys.forEach((key) => {
    const row = log[key];
    if (!row) return;
    const touched = ['x', 'n', 't', 'v', 'l', 's'].some((f) => Number(row[f]) > 0);
    if (!touched) return;
    days.active += 1;
    days.minutes += Number(row.t) || 0;
    days.tasks += Number(row.n) || 0;
    days.points += Number(row.x) || 0;
    days.reviews += Number(row.v) || 0;
    days.listening += Number(row.l) || 0;
    days.speaking += Number(row.s) || 0;
  });

  const skillLog = (state && state.skillLog) || {};
  const skills = SKILLS.map((skill) => {
    let c = 0;
    let n = 0;
    keys.forEach((key) => {
      const cell = skillLog[key] && skillLog[key][skill];
      if (!cell) return;
      n += Number(cell.n) || 0;
      c += Number(cell.c) || 0;
    });
    return { skill, ar: SKILL_AR[skill], c, n, acc: n ? c / n : 0 };
  }).filter((row) => row.n > 0).sort((a, b) => b.n - a.n);

  const mistakes = ((state && state.mistakes) || []).filter((m) => m && typeof m === 'object' && inWindow(m.at));
  const groups = {};
  mistakes.forEach((m) => {
    const key = m.category || (m.en ? 'words' : 'meaning');
    const group = groups[key] || (groups[key] = {
      key, ar: CATEGORY_AR[key] || CATEGORY_AR.meaning,
      skill: CATEGORY_SKILL[key] || 'grammar', count: 0, rows: []
    });
    group.count += 1;
    if (group.rows.length < 3) {
      group.rows.push({
        at: Number(m.at) || 0,
        prompt: typeof m.q === 'string' ? m.q : '',
        answer: String(m.answer || m.en || ''),
        chosen: String(m.chosen || ''),
        ar: String(m.ar || '')
      });
    }
  });
  const recurring = Object.values(groups).sort((a, b) => b.count - a.count);

  const results = [];
  Object.entries((state && state.unitRuns) || {}).forEach(([unitId, run]) => {
    if (!run || !inWindow(run.at)) return;
    const total = Number(run.answered) || 0;
    const ok = Number(run.ok) || 0;
    if (!total) return;
    results.push({
      at: Number(run.at), kind: 'unit', label: unitTitle(unitId) || 'وحدة', ok, total,
      pct: Math.round((ok / total) * 100), passed: ok / total >= 0.7
    });
  });
  Object.entries((state && state.weekTests) || {}).forEach(([week, row]) => {
    if (!row || !inWindow(row.at)) return;
    const pct = Math.round(Number(row.last != null ? row.last : row.best) || 0);
    results.push({ at: Number(row.at), kind: 'test', label: `اختبار الأسبوع ${String(week).replace(/\D/g, '')}`, pct, passed: pct >= 70 });
  });
  Object.entries((state && state.checkpointTests) || {}).forEach(([id, row]) => {
    if (!row || !inWindow(row.at)) return;
    const pct = Math.round(Number(row.last != null ? row.last : row.best) || 0);
    results.push({ at: Number(row.at), kind: 'checkpoint', label: CHECKPOINT_AR[id] || 'اختبار مستوى', pct, passed: pct >= 70 });
  });
  Object.entries((state && state.mastery) || {}).forEach(([id, row]) => {
    if (!row || row.retention !== 'pass' || !inWindow(row.at)) return;
    results.push({ at: Number(row.at), kind: 'retention', label: `مهارة محفوظة · ${unitTitle(row.unitId) || 'وحدة'}`, passed: true });
  });
  results.sort((a, b) => b.at - a.at);

  return {
    days,
    skills,
    recurring,
    passed: results.filter((r) => r.passed),
    failed: results.filter((r) => !r.passed),
    errors: mistakes.length,
    empty: !days.active && !skills.length && !mistakes.length && !results.length
  };
}

/* The objectives he recognises but never produces: recorded as recognised, still not produced.
   These are the ones the coming week is about, and each names the unit that teaches it. */
export function weakObjectives(state) {
  const out = [];
  Object.entries((state && state.mastery) || {}).forEach(([id, row]) => {
    if (!row || row.production === 'pass' || row.recognition !== 'pass') return;
    out.push({ id, skill: row.skill || '', unitId: row.unitId || '', title: unitTitle(row.unitId), at: Number(row.at) || 0 });
  });
  return out.sort((a, b) => b.at - a.at);
}

export function focusFor(state, now = Date.now()) {
  const report = weeklyReport(state, now);
  const weights = {};
  SKILLS.forEach((skill) => { weights[skill] = 1; });
  report.skills.forEach((row) => {
    if (row.n < 3) return;
    if (row.acc < 0.8) weights[row.skill] = Math.min(1.9, 1 + (0.8 - row.acc) * 2);
    else if (row.acc >= 0.9 && row.n >= 6) weights[row.skill] = 0.7;
  });
  /* a thin week still has a signal: the mistake bank names what he keeps getting wrong */
  report.recurring.forEach((group) => {
    if (group.count < 2) return;
    const skill = CATEGORY_SKILL[group.key] || 'grammar';
    weights[skill] = Math.max(weights[skill], Math.min(1.8, 1 + group.count * 0.2));
  });
  const objectives = weakObjectives(state);
  objectives.forEach((objective) => {
    /* only the ones whose skill was recorded; an objective with no skill is named in the report
       and left alone, never guessed into a task */
    if (objective.skill) weights[objective.skill] = Math.max(weights[objective.skill], 1.5);
  });
  return { weights, objectives, report };
}
