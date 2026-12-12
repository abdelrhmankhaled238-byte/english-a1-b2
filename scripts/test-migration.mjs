/* Proves the old app's saved progress survives the move to the new schema.
   Run: node scripts/test-migration.mjs */
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k)
};

const DAY = 86400000;
const todayN = Math.floor(Date.now() / DAY);

/* a believable old install: 12-day streak, 340 xp, three weeks in, some words learned */
const oldProg = {
  v: 2, xp: 340, lvl: 'A1', theme: 'dark',
  pos: { D: 9, i: 3 },
  days: { '2026-12-10': 60, '2026-12-11': 45, '2026-12-12': 35 },
  onb: { done: true, goal: 15 },
  sk: { words: 12, grammar: 5, listening: 3, speaking: 1 },
  cov: ['w1d1', 'w1d2'], ch: { w1d1: true, w1d2: true },
  d: { 'w1d1:t1': true, 'w1d1:t2': true, 'w1d2:t1': true },
  t: { 'w1d1:t1': 12 },
  wk: ['w1']
};
store.set('b2prog.v1', JSON.stringify(oldProg));
store.set('b2srs.v1', JSON.stringify({
  hello: { e: 250, i: 4, r: 3, l: 0, d: todayN - 2 },
  goodbye: { e: 230, i: 1, r: 1, l: 0, d: todayN }
}));
store.set('b2srs.v2', JSON.stringify({
  please: { e: 270, i: 9, r: 5, l: 0, d: todayN + 6 }
}));
store.set('b2srs.v3', JSON.stringify({
  /* the same word rescheduled later by a newer key: the later due date must win */
  hello: { e: 280, i: 12, r: 6, l: 0, d: todayN + 5 }
}));
store.set('b2srs.v4', JSON.stringify({ thanks: { e: 210, i: 2, r: 2, l: 2, d: todayN - 1 } }));
store.set('b2mis.v1', JSON.stringify({ e: [{ w: 'sorry', at: Date.now(), kind: 'meaning' }] }));
store.set('b2log.v1', JSON.stringify({ '2026-12-12': { words: 8 } }));
store.set('b2real.v1', JSON.stringify({ seen: ['x1'] }));

const { load, STATE_KEY } = await import('../src/store.js');
const state = load();

const checks = [];
const eq = (name, got, want) => checks.push([name, JSON.stringify(got) === JSON.stringify(want), got, want]);

eq('xp carried over', state.xp, 340);
eq('theme carried over', state.theme, 'dark');
eq('position carried over', state.pos, { day: 9, task: 3 });
eq('streak days carried over', state.days['2026-12-11'], 45);
eq('completed tasks carried over', state.progress.done['w1d1:t2'], true);
eq('points per task carried over', state.progress.tally['w1d1:t1'], 12);
eq('skills carried over', state.skills.words, 12);
eq('words in schedule', Object.keys(state.srs).length, 4);
eq('newest schedule wins for a word in two keys', state.srs.hello.d, todayN + 5);
eq('ease and reps kept', [state.srs.hello.e, state.srs.hello.r], [280, 6]);
eq('lapses kept', state.srs.thanks.l, 2);
eq('migrated words are due-checkable', [state.srs.hello, state.srs.thanks].filter((r) => r.d <= todayN).length, 1);
eq('due converted to a real date', new Date(state.srs.goodbye.dueAt).toISOString().slice(0, 10), new Date(todayN * DAY).toISOString().slice(0, 10));
eq('mistakes kept', state.mistakes.length, 1);
eq('session log kept', state.log['2026-12-12'].words, 8);
eq('old keys still on disk', ['b2prog.v1', 'b2srs.v1', 'b2srs.v2', 'b2srs.v3', 'b2srs.v4'].every((k) => store.has(k)), true);

/* a second load must read the migrated state, not migrate again */
const again = load();
eq('migration is one-time', again.migratedAt, state.migratedAt);
eq('state written to its own key', store.has(STATE_KEY), true);

let bad = 0;
for (const [name, ok, got, want] of checks) {
  if (!ok) { bad++; console.log('FAIL', name, '| got', JSON.stringify(got), '| want', JSON.stringify(want)); }
  else console.log('ok  ', name);
}
console.log(bad ? `\n${bad} failing` : `\nall ${checks.length} migration checks pass`);
process.exit(bad ? 1 : 0);
