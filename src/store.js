/* One state object, one key, and a migration that reads the old app's keys without touching them.
   Old keys: b2prog.v1 (progress), b2srs.v1..v4 (word schedules), b2mis.v1 (mistakes),
   b2log.v1 (session log), b2real.v1 (real-English deck), b2voice.v1 (voice), b2bak.v1 (backup). */
import { todayNumber } from './srs.js';

export const STATE_KEY = 'b2state.v1';
const OLD = {
  prog: 'b2prog.v1', srs: ['b2srs.v1', 'b2srs.v2', 'b2srs.v3', 'b2srs.v4'],
  mis: 'b2mis.v1', log: 'b2log.v1', real: 'b2real.v1', voice: 'b2voice.v1'
};

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const val = JSON.parse(raw);
    return val == null ? fallback : val;
  } catch { return fallback; }
}

export function blankState() {
  return {
    v: 1,
    createdAt: Date.now(),
    migratedAt: null,
    xp: 0,
    theme: 'light',
    goal: 15,
    pos: { day: 1, task: 0 },
    days: {},
    onb: {},
    skills: {},
    coverage: [],
    checks: {},
    progress: { done: {}, tally: {} },
    srs: {},
    mistakes: [],
    log: {},
    real: {},
    notebook: [],
    level: ''
  };
}

/* Old day numbers are epoch days; anything bigger is already a timestamp. */

/* The old app's mistakes were {k, q, o, i, a, n, d, w}: a question, its options, the answer
   index, the answer, a count and a date. The new bank reads {kind, q, answer, options,
   chosen}. Copying the old rows verbatim left every field undefined, so the bank asked an
   empty question with no right answer and could never be cleared. */
export function normalizeMistakes(rows) {
  if (!Array.isArray(rows)) return [];
  return rows
    .map((m) => {
      if (!m || typeof m !== 'object') return null;
      /* already in the new shape */
      if (typeof m.q === 'string' && typeof m.answer === 'string') {
        return { ...m, kind: m.kind || 'grammar' };
      }
      const options = Array.isArray(m.o) ? m.o.filter((x) => typeof x === 'string') : [];
      const answer = typeof m.a === 'string' ? m.a : (options[Number(m.i)] || '');
      const question = typeof m.q === 'string' ? m.q : '';
      if (!question || !answer) return null;
      const chosen = options[Number(m.i)] && options[Number(m.i)] !== answer ? options[Number(m.i)] : '';
      return {
        kind: m.k === 'grammar' ? 'grammar' : 'meaning',
        q: question,
        answer,
        options,
        chosen,
        w: typeof m.w === 'string' ? m.w : undefined,
        n: Number(m.n) || 1,
        at: m.d ? (Number.isFinite(Date.parse(m.d)) ? Date.parse(m.d) : Date.now()) : Date.now()
      };
    })
    .filter(Boolean);
}

/* Points were always kept per day in state.days; the log is the richer record the report
   reads. A state that came from the old app has days and no log, which made the report say
   "nothing this week" while تقدمي showed bars. Backfill the log from the days so every screen
   agrees on one history. */
export function backfillLog(state) {
  if (!state) return 0;
  if (!state.log || typeof state.log !== 'object') state.log = {};
  const days = state.days || {};
  let added = 0;
  Object.keys(days).forEach((key) => {
    const points = Number(days[key]) || 0;
    if (!points) return;
    if (state.log[key]) {
      if (!Number(state.log[key].x)) state.log[key].x = points;
      return;
    }
    state.log[key] = { v: 0, x: points, n: 0, t: 0, l: 0, s: 0, m: 0 };
    added += 1;
  });
  return added;
}

export function oldDueToDate(d) {
  const n = Number(d) || 0;
  return n > 1e11 ? n : n * 86400000;
}

export function migrate(oldProg, oldSrs, oldMis, oldLog, oldReal, now = Date.now()) {
  const state = blankState();
  state.migratedAt = now;
  const prog = oldProg && typeof oldProg === 'object' ? oldProg : {};

  state.xp = Number(prog.xp) || 0;
  state.theme = prog.theme === 'dark' ? 'dark' : 'light';
  state.days = prog.days && typeof prog.days === 'object' ? { ...prog.days } : {};
  state.onb = prog.onb && typeof prog.onb === 'object' ? { ...prog.onb } : {};
  state.skills = prog.sk && typeof prog.sk === 'object' ? { ...prog.sk } : {};
  state.coverage = Array.isArray(prog.cov) ? prog.cov.slice() : [];
  state.checks = prog.ch && typeof prog.ch === 'object' ? { ...prog.ch } : {};
  state.progress = {
    done: prog.d && typeof prog.d === 'object' ? { ...prog.d } : {},
    tally: prog.t && typeof prog.t === 'object' ? { ...prog.t } : {}
  };
  state.pos = prog.pos && typeof prog.pos === 'object'
    ? { day: Number(prog.pos.D) || 1, task: Number(prog.pos.i) || 0 }
    : { day: 1, task: 0 };
  state.weeks = Array.isArray(prog.wk) ? prog.wk.slice() : [];

  const srs = {};
  for (const key of OLD.srs) {
    const map = read(key, {});
    for (const id of Object.keys(map)) {
      const r = map[id];
      if (!r || typeof r !== 'object') continue;
      let dueAt = oldDueToDate(r.d);
      /* the old app wrote 999999 as a "never scheduled" marker; left alone that word never
         comes due again, so anything absurdly far out is treated as due now */
      if (!isFinite(dueAt) || dueAt > now + 365 * 86400000) dueAt = now;
      const prev = srs[id];
      if (prev && prev.dueAt > dueAt) continue; /* the newest schedule wins */
      /* the scheduler's own field names, so a migrated word is a normal word */
      srs[id] = {
        e: Number(r.e) || 250,
        i: Number(r.i) || 0,
        r: Number(r.r) || 0,
        l: Number(r.l) || 0,
        d: Math.floor(dueAt / 86400000),
        dueAt
      };
    }
  }
  state.srs = srs;

  const mis = oldMis && Array.isArray(oldMis.e) ? oldMis.e : [];
  state.mistakes = normalizeMistakes(mis);
  state.log = oldLog && typeof oldLog === 'object' ? { ...oldLog } : {};
  state.real = oldReal && typeof oldReal === 'object' ? { ...oldReal } : {};
  /* the placement estimate the old app stored, so he is not asked to place again */
  if (typeof prog.lvl === 'string' && prog.lvl) state.level = prog.lvl;
  /* b2diary.v1 is his own Arabic/English diary: it belongs in the notebook from the first
     load, not only after he finds the recovery button */
  const diary = read('b2diary.v1', null);
  if (Array.isArray(diary) && diary.length) {
    state.notebook = diary
      .map((entry, i) => (typeof entry === 'string'
        ? { id: 'old' + i, en: entry, at: Date.now(), dueAt: Date.now(), interval: 1 }
        : { id: 'old' + i, en: entry.en || entry.text || '', at: entry.at || Date.now(), dueAt: Date.now(), interval: 1 }))
      .filter((c) => c.en);
  }
  backfillLog(state);
  return state;
}

/* Re-run the migration on demand and merge anything the first pass could not see. Safe to
   press more than once: it only adds what is missing. */
function countOldEntries() {
  let found = 0;
  const prog = read(OLD.prog, null);
  if (prog && typeof prog === 'object') {
    found += 1;
    found += Object.keys(prog.d || {}).length;
    found += (Array.isArray(prog.cov) ? prog.cov.length : 0);
    found += Object.keys(prog.days || {}).length;
  }
  OLD.srs.forEach((key) => {
    const map = read(key, null);
    if (map && typeof map === 'object') found += Object.keys(map).length;
  });
  const mis = read(OLD.mis, null);
  if (mis && Array.isArray(mis.e)) found += mis.e.length;
  const diary = read('b2diary.v1', null);
  if (Array.isArray(diary)) found += diary.length;
  return found;
}

export function recoverOldData(state) {
  const fresh = migrate(
    read(OLD.prog, {}), null, read(OLD.mis, {}), read(OLD.log, {}), read(OLD.real, {})
  );
  const before = { xp: state.xp || 0, srs: Object.keys(state.srs || {}).length };
  state.xp = Math.max(state.xp || 0, fresh.xp || 0);
  state.days = { ...(fresh.days || {}), ...(state.days || {}) };
  for (const [key, value] of Object.entries(state.days)) {
    if (!value && fresh.days?.[key]) state.days[key] = fresh.days[key];
  }
  state.srs = { ...(fresh.srs || {}), ...(state.srs || {}) };
  state.mistakes = (state.mistakes || []).length ? state.mistakes : fresh.mistakes;
  state.log = Object.keys(state.log || {}).length ? state.log : fresh.log;
  state.real = Object.keys(state.real || {}).length ? state.real : fresh.real;
  state.progress = {
    done: { ...(fresh.progress.done || {}), ...(state.progress?.done || {}) },
    tally: { ...(fresh.progress.tally || {}), ...(state.progress?.tally || {}) }
  };
  if ((state.pos?.day || 1) <= 1 && (fresh.pos?.day || 1) > 1) state.pos = fresh.pos;
  if (!state.theme || state.theme === 'light') state.theme = fresh.theme || state.theme;
  /* the old app's other keys, copied literally */
  const voice = read(OLD.voice, null);
  if (voice && !state.voice) state.voice = String(voice).startsWith('neural:') ? String(voice).slice(7) : state.voice;
  const diary = read('b2diary.v1', null);
  if (Array.isArray(diary) && diary.length && !(state.notebook || []).length) {
    state.notebook = diary
      .map((entry, i) => (typeof entry === 'string'
        ? { id: 'old' + i, en: entry, at: Date.now(), dueAt: Date.now(), interval: 1 }
        : { id: 'old' + i, en: entry.en || entry.text || '', at: entry.at || Date.now(), dueAt: Date.now(), interval: 1 }))
      .filter((c) => c.en);
  }
  state.recoveredAt = Date.now();
  /* an earlier build may have set the one-time flags: a manual recovery must be able to
     re-run the mapping regardless of what those flags say */
  state.legacyApplied = false;
  return {
    found: countOldEntries(),
    before,
    after: {
      xp: state.xp,
      srs: Object.keys(state.srs).length,
      done: Object.keys(state.progress.done || {}).length
    }
  };
}

export function hasOldData() {
  return OLD.srs.some((k) => read(k, null)) || !!read(OLD.prog, null);
}

function isEmpty(state) {
  return !state || (!state.migratedAt && !state.xp && !Object.keys(state.srs || {}).length
    && !Object.keys(state.progress?.done || {}).length);
}

/* Repairs a state already on the device: the same never-due clamp, applied on every boot. */
export function repairSrs(state, now = Date.now()) {
  const srs = state && state.srs;
  if (!srs || typeof srs !== 'object') return 0;
  const limit = Math.floor((now + 365 * 86400000) / 86400000);
  let fixed = 0;
  Object.keys(srs).forEach((id) => {
    const rec = srs[id];
    if (!rec || typeof rec !== 'object') return;
    if (!isFinite(Number(rec.d)) || Number(rec.d) > limit) {
      rec.d = Math.floor(now / 86400000);
      fixed += 1;
    }
  });
  return fixed;
}

export function load() {
  const saved = read(STATE_KEY, null);
  /* a blank state written before the old data was seen must not block the migration */
  if (saved && saved.v === 1 && !(isEmpty(saved) && hasOldData())) {
    let changed = repairSrs(saved) > 0;
    if (backfillLog(saved)) changed = true;
    const fixedMistakes = normalizeMistakes(saved.mistakes || []);
    if (fixedMistakes.length !== (saved.mistakes || []).length) { saved.mistakes = fixedMistakes; changed = true; }
    else if (JSON.stringify(fixedMistakes) !== JSON.stringify(saved.mistakes || [])) { saved.mistakes = fixedMistakes; changed = true; }
    if (changed) save(saved);
    return saved;
  }
  if (hasOldData()) {
    const migrated = migrate(
      read(OLD.prog, {}), null, read(OLD.mis, {}), read(OLD.log, {}), read(OLD.real, {})
    );
    save(migrated);
    return migrated;
  }
  return blankState();
}

let pending = null;
export function save(state) {
  pending = state;
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('save failed', err);
  }
}

export function today() {
  return todayNumber();
}

export function addXp(state, amount) {
  state.xp = Math.max(0, (state.xp || 0) + amount);
  const key = new Date().toISOString().slice(0, 10);
  state.days[key] = Math.max(0, (state.days[key] || 0) + amount);
  return state;
}
