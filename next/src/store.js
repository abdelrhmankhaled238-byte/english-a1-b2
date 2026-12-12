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
    notebook: []
  };
}

/* Old day numbers are epoch days; anything bigger is already a timestamp. */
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
      const dueAt = oldDueToDate(r.d);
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
  state.mistakes = mis.filter((m) => m && typeof m === 'object').map((m) => ({ ...m }));
  state.log = oldLog && typeof oldLog === 'object' ? { ...oldLog } : {};
  state.real = oldReal && typeof oldReal === 'object' ? { ...oldReal } : {};
  return state;
}

export function hasOldData() {
  return OLD.srs.some((k) => read(k, null)) || !!read(OLD.prog, null);
}

function isEmpty(state) {
  return !state || (!state.migratedAt && !state.xp && !Object.keys(state.srs || {}).length
    && !Object.keys(state.progress?.done || {}).length);
}

export function load() {
  const saved = read(STATE_KEY, null);
  /* a blank state written before the old data was seen must not block the migration */
  if (saved && saved.v === 1 && !(isEmpty(saved) && hasOldData())) return saved;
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
