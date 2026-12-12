/* Turns content/weeks.json into the model the screens use.
   Word ids are the normalised English word, which is also what the old app's
   spaced-repetition keys used, so an old schedule lines up with the new content. */
export const DAYS_PER_WEEK = 7;
export const LESSON_DAYS = [1, 4]; /* two lessons a week, as before */

export function wordId(en) {
  return String(en || '').trim().toLowerCase();
}

function splitEven(list, buckets) {
  const out = Array.from({ length: buckets }, () => []);
  const base = Math.floor(list.length / buckets);
  let extra = list.length % buckets;
  let i = 0;
  for (let b = 0; b < buckets; b++) {
    const size = base + (extra > 0 ? 1 : 0);
    if (extra > 0) extra--;
    out[b] = list.slice(i, i + size);
    i += size;
  }
  return out;
}

function parseWords(block, weekNumber, taken) {
  return String(block || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, index) => {
      const [en, ar, ex] = line.split('|');
      const base = wordId(en);
      /* six words are deliberately taught twice in the course; the second occurrence gets
         its own id so both keep their own meaning and example, and the first keeps the plain id */
      const id = taken.has(base) ? `${base}#w${weekNumber}` : base;
      taken.add(id);
      return {
        id,
        en: String(en || '').trim(),
        ar: String(ar || '').trim(),
        ex: String(ex || '').trim(),
        week: weekNumber,
        index
      };
    })
    .filter((w) => w.en && w.ar);
}

function parseLessonBody(body) {
  return String(body || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const kind = line.slice(0, 1);
      const rest = line.slice(2).trim();
      if (kind === 'e') {
        const [en, ar] = rest.split('|').map((p) => p.trim());
        return { kind: 'example', en, ar };
      }
      if (kind === 't') return { kind: 'tip', text: rest };
      return { kind: 'para', text: rest };
    });
}

function parseExercises(block) {
  return String(block || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, index) => {
      const [sentence, ...options] = line.split('|').map((p) => p.trim());
      return { id: 'ex' + index, sentence, options, answer: options[0] };
    });
}

export function buildCourse(rawWeeks) {
  const words = {};
  const lessons = {};
  const taken = new Set();
  const weeks = [];

  rawWeeks.forEach((raw, wi) => {
    const weekNumber = wi + 1;
    const weekWords = parseWords(raw.words, weekNumber, taken);
    weekWords.forEach((w) => { words[w.id] = w; });

    const weekLessons = (raw.lessons || []).map((l, li) => {
      const id = `w${weekNumber}l${li + 1}`;
      const lesson = {
        id,
        week: weekNumber,
        title: l.title,
        body: parseLessonBody(l.body),
        exercises: parseExercises(l.ex)
      };
      lessons[id] = lesson;
      return lesson;
    });

    const perDay = splitEven(weekWords, DAYS_PER_WEEK);
    const days = perDay.map((list, di) => ({
      n: di + 1,
      week: weekNumber,
      global: (weekNumber - 1) * DAYS_PER_WEEK + di + 1,
      words: list.map((w) => w.id),
      lesson: LESSON_DAYS.indexOf(di + 1) >= 0
        ? weekLessons[LESSON_DAYS.indexOf(di + 1)] || null
        : null
    }));

    weeks.push({
      n: weekNumber,
      title: raw.title,
      level: raw.level,
      theme: raw.theme,
      words: weekWords.map((w) => w.id),
      days,
      speak: String(raw.speak || '').split('\n').map((s) => s.trim()).filter(Boolean),
      reading: raw.reading || null,
      write: raw.write || null
    });
  });

  const allDays = weeks.flatMap((w) => w.days);
  return { weeks, words, lessons, days: allDays, weekCount: weeks.length, wordCount: Object.keys(words).length };
}

/* Route week segment: accepts "w5" (the canonical form) or a bare "5". A bare Number()
   of "w5" is NaN, which used to pin these screens to week 1. */
export function weekNo(param, fallback = 1) {
  const m = /^w?(\d+)$/.exec(String(param == null ? '' : param));
  return m ? Number(m[1]) : fallback;
}

export function dayKey(day) {
  return `w${day.week}d${day.n}`;
}
