import fs from 'node:fs';
const { buildCourse, dayKey } = await import('../src/data.js');
const raw = JSON.parse(fs.readFileSync('content/weeks.json', 'utf8'));
const idx = JSON.parse(fs.readFileSync('content/audio-index.json', 'utf8'));
const course = buildCourse(raw);

function norm(s) { return String(s || '').toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ').trim(); }
function fnv(s) { let h = 0x811c9dc5; const b = new TextEncoder().encode(s); for (let i = 0; i < b.length; i++) { h ^= b[i]; h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); }
const audio = new Set(idx.files.f);

const checks = [];
const eq = (name, got, want) => checks.push([name, JSON.stringify(got) === JSON.stringify(want), got, want]);
eq('weeks', course.weekCount, 12);
eq('days', course.days.length, 84);
eq('words', course.wordCount, 480);
eq('lessons', Object.keys(course.lessons).length, 24);
eq('every day has words', course.days.every((d) => d.words.length >= 5 && d.words.length <= 8), true);
eq('every word appears exactly once', new Set(course.days.flatMap((d) => d.words)).size, 480);
eq('two lessons a week land on days 1 and 4', course.weeks.every((w) => !!w.days[0].lesson && !!w.days[3].lesson && w.days.filter((d) => d.lesson).length === 2), true);
eq('repeated words keep their own meaning', course.words['work'].week, 1);
eq('every word has audio', Object.values(course.words).every((w) => audio.has(fnv(norm(w.en)))), true);
eq('every example sentence has audio', Object.values(course.words).every((w) => audio.has(fnv(norm(w.ex)))), true);
eq('every exercise offers three choices', Object.values(course.lessons).every((l) => l.exercises.every((e) => e.options.length === 3)), true);
eq('the answer is one of the choices', Object.values(course.lessons).every((l) => l.exercises.every((e) => e.options.includes(e.answer))), true);
eq('every lesson has at least one example', Object.values(course.lessons).every((l) => l.body.some((b) => b.kind === 'example')), true);
eq('day keys are unique', new Set(course.days.map(dayKey)).size, 84);

let bad = 0;
for (const [name, ok, got, want] of checks) {
  if (!ok) { bad++; console.log('FAIL', name, '| got', JSON.stringify(got).slice(0, 120), '| want', JSON.stringify(want).slice(0, 120)); }
  else console.log('ok  ', name);
}
console.log(bad ? `\n${bad} failing` : `\nall ${checks.length} content checks pass`);
process.exit(bad ? 1 : 0);
