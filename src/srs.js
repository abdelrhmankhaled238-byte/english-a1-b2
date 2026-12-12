/* Spaced repetition. The record keeps the old app's field names so migration is lossless:
   e = ease * 100, i = interval in days, r = reps, l = lapses, d = due day number. */
export const DAY_MS = 86400000;

export function todayNumber(now = Date.now()) {
  return Math.floor(now / DAY_MS);
}

export function newRecord(now = Date.now()) {
  return { e: 250, i: 0, r: 0, l: 0, d: todayNumber(now) };
}

/* quality: 'again' | 'hard' | 'good' | 'easy' -> next record (same rules as the old app) */
export function grade(rec, quality, now = Date.now()) {
  const base = rec && typeof rec === 'object' ? rec : newRecord(now);
  const q = { again: 1, hard: 3, good: 4, easy: 5 }[quality] || 4;
  const ease = Math.min(300, Math.max(130,
    Math.round((base.e || 250) + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)) * 100)));

  if (q < 3) {
    return { e: ease, i: 1, r: 0, l: (base.l || 0) + 1, d: todayNumber(now) + 1 };
  }
  const reps = (base.r || 0) + 1;
  const interval = reps === 1 ? 1 : reps === 2 ? 3 : Math.round((base.i || 1) * (ease / 100));
  return { e: ease, i: interval, r: reps, l: base.l || 0, d: todayNumber(now) + interval };
}

export function status(rec, now = Date.now()) {
  if (!rec) return 'new';
  const due = rec.d <= todayNumber(now);
  if ((rec.r || 0) >= 4 && (rec.e || 0) >= 230) return 'mastered';
  if (due && (rec.l || 0) >= 2) return 'weak';
  return due ? 'review' : 'learning';
}

export function isDue(rec, now = Date.now()) {
  return !!rec && rec.d <= todayNumber(now);
}

/* Due cards that actually exist in the course or the real-English deck. A legacy key that
   matches no word ("1.0" with d 999999 in his old data) counts as due in storage but can
   never be shown, so every screen that counts or lists due cards uses this one function. */
export function dueCards(state, course, now = Date.now()) {
  const words = (course && course.words) || {};
  const deck = (state && state.realDeck) || {};
  return Object.entries((state && state.srs) || {})
    .filter(([, rec]) => isDue(rec, now))
    .map(([id]) => ({ id, item: words[id] || deck[id] || null, rec: state.srs[id] }))
    .filter((row) => row.item);
}
