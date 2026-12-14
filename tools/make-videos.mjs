/* Rebuilds the shared video surfaces from content/videos/*.json, so a lesson that lands in the
   folder is listed in the app without anyone editing a shared file by hand.

   Writes: src/videos.js (the list the entry card and the unit screen read), the lesson entries in
   sw.js's precache list, and one build stamp across sw.js VERSION, main.js BUILD and index.html,
   so a deploy is visible on the next open and the «تحديث» button stays quiet.

   Run from the repo root: node tools/make-videos.mjs */
import fs from 'fs';

const LEVELS = ['A1', 'A2', 'B1', 'B2'];
const lessons = fs.readdirSync('content/videos')
  .filter((f) => f.endsWith('.json') && f !== 'index.json')
  .map((f) => JSON.parse(fs.readFileSync('content/videos/' + f, 'utf8')))
  .filter((v) => v && v.videoId && v.unitId)
  .sort((a, b) => (LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level)) || a.unitId.localeCompare(b.unitId));

if (!lessons.length) { console.error('no lessons found'); process.exit(1); }

/* one stamp for the whole build: date + HHMM */
const now = new Date();
const pad = (n) => String(n).padStart(2, '0');
const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(now.getHours())}${pad(now.getMinutes())}`;

/* src/videos.js */
const rows = lessons.map((v) => `  { id: '${v.videoId}', unitId: '${v.unitId}', level: '${v.level}', format: '${v.format || 'conversation'}', title: ${JSON.stringify(v.title)}, seconds: ${Number(v.estimatedSeconds) || 120} },`).join('\n');
fs.writeFileSync('src/videos.js', `/* Every video lesson in one list, so the unit screen can find the lesson that belongs to it
   without hard-coding ids. Generated from content/videos/*.json by tools/make-videos.mjs —
   do not edit by hand; run the generator after adding a lesson. */
export const VIDEOS = [
${rows}
];

export function videoById(id) {
  return VIDEOS.find((v) => v.id === id) || null;
}

export function videoForUnit(unitId) {
  return VIDEOS.find((v) => v.unitId === unitId) || null;
}
`);

/* sw.js: precache every lesson, and stamp the build */
let sw = fs.readFileSync('sw.js', 'utf8');
const lessonList = ["  'content/videos/index.json',", ...lessons.map((v) => `  'content/videos/${v.videoId}.json',`)].join('\n');
sw = sw.replace(/  'content\/videos\/index\.json',(\n  'content\/videos\/v-[^']+\.json',)*/, lessonList);
const n = Number((sw.match(/const VERSION = 'b(\d+)-/) || [])[1] || 0) + 1;
sw = sw.replace(/const VERSION = '[^']+';/, `const VERSION = 'b${n}-${stamp}';`);
fs.writeFileSync('sw.js', sw);

/* one stamp in the page and the worker, so the two always agree */
let main = fs.readFileSync('src/main.js', 'utf8');
main = main.replace(/const BUILD = '[^']+';/, `const BUILD = '${stamp}';`);
fs.writeFileSync('src/main.js', main);
let html = fs.readFileSync('index.html', 'utf8');
html = html.replace(/src\/main\.js\?v=[A-Za-z0-9]+/, `src/main.js?v=${stamp}`);
fs.writeFileSync('index.html', html);

console.log(`videos: ${lessons.length} lessons listed, build b${n}-${stamp}`);
console.log(lessons.map((v) => `${v.level} ${v.videoId} ${v.unitId}`).join('\n'));
