/* Speaking practice. The browser's own recogniser scores what he actually said; when it is
   missing or the phone is offline we say so and fall back to listen-and-compare, because a
   fake score would teach him the wrong thing. */
import { norm } from './audio.js';

export function recognition() {
  try {
    return window.SpeechRecognition || window.webkitSpeechRecognition || null;
  } catch { return null; }
}

export function supported() {
  return !!recognition();
}

export function listen({ lang = 'en-US', timeout = 8000 } = {}) {
  return new Promise((resolve) => {
    const Rec = recognition();
    if (!Rec) { resolve({ ok: false, reason: 'unsupported' }); return; }
    let settled = false;
    const done = (value) => { if (!settled) { settled = true; resolve(value); } };
    let rec;
    try { rec = new Rec(); } catch { done({ ok: false, reason: 'unsupported' }); return; }
    rec.lang = lang;
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (event) => {
      const said = event.results?.[0]?.[0]?.transcript || '';
      done({ ok: true, transcript: said });
    };
    rec.onerror = (event) => done({ ok: false, reason: event.error || 'error' });
    rec.onend = () => done({ ok: false, reason: 'no-speech' });
    const timer = setTimeout(() => { try { rec.stop(); } catch {} }, timeout);
    try { rec.start(); } catch { clearTimeout(timer); done({ ok: false, reason: 'start-failed' }); }
    setTimeout(() => clearTimeout(timer), timeout + 500);
  });
}

function lev(a, b) {
  const m = a.length; const n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[n];
}

/* Word-level first, characters second: a learner needs to know WHICH word was missed. */
export function score(heard, target) {
  const targetWords = norm(target).split(' ').filter(Boolean);
  const heardWords = norm(heard).split(' ').filter(Boolean);
  const missed = [];
  let hits = 0;
  let cursor = 0;
  targetWords.forEach((word) => {
    let found = -1;
    for (let i = cursor; i < heardWords.length; i++) {
      if (heardWords[i] === word || lev(heardWords[i], word) <= Math.max(1, Math.floor(word.length / 4))) {
        found = i; break;
      }
    }
    if (found >= 0) { hits++; cursor = found + 1; } else missed.push(word);
  });
  const wordScore = targetWords.length ? hits / targetWords.length : 0;
  const charScore = 1 - lev(norm(heard), norm(target)) / Math.max(1, norm(target).length);
  const value = Math.round(Math.max(0, Math.min(1, wordScore * 0.75 + charScore * 0.25)) * 100);
  return { value, missed, hits, total: targetWords.length };
}

export function band(value) {
  if (value >= 90) return { label: 'نطقك مظبوط', tone: 'good' };
  if (value >= 75) return { label: 'قريب جداً', tone: 'good' };
  if (value >= 55) return { label: 'مفهوم بس فيه كلمة ناقصة', tone: 'warn' };
  return { label: 'محتاج تعيدها', tone: 'bad' };
}
