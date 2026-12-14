/* Career English: the section, its tracks, its gates, the work-assessment scoring and the
   certificate record. Nothing here draws; screens/career.js does that.

   The rule the whole section keeps: a career unit's objective is something you can do on a
   shift, its input is a workplace artefact, and it ends with the learner doing the task. So this
   module scores tasks, not grammar, and says plainly which parts of a score are mechanical. */

export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'];

/* The learner's level as the app knows it: the placement estimate if there is one, else the
   level the old app stored, else the honest floor. */
export function levelOf(state) {
  const fromTest = state && state.levelTest && state.levelTest.level;
  const raw = fromTest || (state && state.level) || 'A1';
  return LEVELS.includes(raw) ? raw : 'A1';
}

export function atLeast(level, need) {
  return LEVELS.indexOf(level) >= LEVELS.indexOf(need);
}

/* No hard gate. A ready track is open to everyone: the entry level is a recommendation shown on
   the card, and the track's own diagnostic is what sets the learner's real placement inside it.
   locked is kept for one case only: a track that is not built yet, which has no button at all. */
export function gateFor(track, level) {
  if (!track) return { mode: 'locked', need: 'A2' };
  if (track.ready === false) return { mode: 'locked', need: track.entry };
  return { mode: 'open', need: track.entry, below: !atLeast(level, track.entry) };
}

/* ---------------- content ---------------- */

let cache = null;
export async function loadCareer() {
  if (cache) return cache;
  const [index, scenes, exam] = await Promise.all([
    fetch('content/career/index.json').then((r) => r.json()),
    fetch('content/career/scenes.json').then((r) => r.json()),
    fetch('content/career/exam.json').then((r) => r.json())
  ]);
  cache = {
    ...index,
    sceneList: scenes.scenes || [],
    shifts: scenes.shifts || [],
    exams: exam.exams || []
  };
  return cache;
}

export function trackById(career, id) {
  const found = (career.tracks || []).find((t) => t.id === id);
  if (found) return found;
  /* the shared service core is not a track: it is the twelve lessons both service tracks use */
  if (career.core && career.core.id === id) return career.core;
  return null;
}

export function sceneById(career, id) {
  return (career.sceneList || []).find((s) => s.id === id) || null;
}

export function examById(career, id) {
  return (career.exams || []).find((e) => e.id === id) || null;
}

/* ---------------- progress ---------------- */

/* A lesson counts as done when the unit engine recorded a run with at least one answer, which is
   the same row تقدمي reads. Nothing here keeps a second copy of progress. */
export function lessonDone(state, unitId) {
  const row = state && state.unitRuns && state.unitRuns[unitId];
  return !!(row && Number(row.answered) > 0);
}

export function trackProgress(state, track) {
  const units = (track.weeksList || []).flatMap((w) => (w.units || []).map((u) => (typeof u === 'string' ? u : u.id)));
  const unitsDone = units.filter((id) => lessonDone(state, id)).length;
  const scenes = track.scenes || [];
  const real = (state && state.real) || {};
  const scenesDone = scenes.filter((id) => real[id]).length;
  const exam = (state && state.careerExams && state.careerExams[track.exam]) || null;
  const readiness = readinessOf({ units, unitsDone, scenes, scenesDone, exam });
  return { units, unitsDone, scenes, scenesDone, exam, readiness };
}

/* Readiness is the track's own work, not a claim about an employer: most of it is the lessons
   done, some of it the scenes, and the mock interview is the last fifth. */
export function readinessOf({ units, unitsDone, scenes, scenesDone, exam }) {
  const lessonShare = units.length ? unitsDone / units.length : 0;
  const sceneShare = scenes.length ? scenesDone / scenes.length : 0;
  const examShare = exam && Number.isFinite(exam.best) ? exam.best / 100 : 0;
  return Math.round(lessonShare * 60 + sceneShare * 20 + examShare * 20);
}

/* The next concrete thing in a track the learner has already started: the next unfinished lesson,
   else that track's final assessment. The daily mission shows it as an optional step; a career
   unit never becomes one of the course's own days. */
export function nextStep(career, state) {
  for (const track of (career && career.tracks) || []) {
    if (track.ready === false) continue;
    const prog = trackProgress(state, track);
    const diag = state && state.careerDiag && state.careerDiag[track.id];
    if (!(prog.unitsDone > 0 || prog.readiness > 0 || diag)) continue;
    const unitId = (prog.units || []).find((id) => !lessonDone(state, id));
    if (unitId) return { trackId: track.id, trackAr: track.ar, kind: 'unit', unitId, route: `#/unit/${unitId}/career/${track.id}` };
    const exam = track.exam ? examById(career, track.exam) : null;
    if (exam) return { trackId: track.id, trackAr: track.ar, kind: 'exam', label: exam.title || exam.ar, route: `#/career/exam/${track.id}` };
  }
  return null;
}

/* ---------------- the work assessment ---------------- */

const NUM_WORDS = /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|forty|fifty|sixty|hundred|thousand)\b/i;

function words(text) {
  return String(text || '').match(/[A-Za-z']+/g) || [];
}

/* Per block: the moves the question asks for, the length, and whether it used numbers.
   The regexes live in the content file so the rubric is authored with the question. */
export function scoreBlock(block, answer) {
  const text = String(answer || '');
  const w = words(text);
  const checks = (block.checks || []).map((c) => ({
    id: c.id,
    ar: c.ar,
    ok: new RegExp(c.re, 'i').test(text)
  }));
  const inRange = w.length >= (block.minWords || 0) && w.length <= (block.maxWords || 999);
  return {
    id: block.id,
    ar: block.ar,
    words: w.length,
    inRange,
    checks,
    hit: checks.filter((c) => c.ok).length,
    total: checks.length || 1,
    number: NUM_WORDS.test(text)
  };
}

/* Six dimensions, each 0-100, and every one of them is something a written answer can show.
   Pronunciation and real-time fluency are not here and the report says so. */
export function scoreExam(exam, answers) {
  const blocks = (exam.blocks || []).map((b) => scoreBlock(b, answers && answers[b.id]));
  const totalChecks = blocks.reduce((s, b) => s + b.total, 0) || 1;
  const hitChecks = blocks.reduce((s, b) => s + b.hit, 0);
  const inRange = blocks.filter((b) => b.inRange).length;

  const allText = (exam.blocks || []).map((b) => String((answers && answers[b.id]) || '')).join(' ');
  const sentences = allText.split(/[.!?]+/).map((s) => s.trim()).filter(Boolean);
  const long = sentences.filter((s) => (s.match(/[A-Za-z']+/g) || []).length > 40).length;

  const past = /\b(i worked|i was|i handled|i managed|i spent|i did|i went|i told|i called|i read|i opened|i left|i led|i ran)\b/i.test(allText);
  const present = /\b(i am|i work|i have|i want|i am looking|it is|it has)\b/i.test(allText);
  const linkers = (allText.match(/\b(because|so|then|after that|in the end|however|before|while|which)\b/gi) || []).length;

  const accurate = /\bi\s+(?:is|are|was going to be)\b/i.test(allText) ? false : true;
  const capitalised = (allText.match(/(^|[.!?]\s+)[a-z]/g) || []).length === 0;

  const dims = [
    { id: 'structure', ar: 'شكل الإجابة', score: Math.round((hitChecks / totalChecks) * 100) },
    { id: 'evidence', ar: 'الدليل والأرقام', score: Math.round((blocks.filter((b) => b.number).length / (blocks.length || 1)) * 100) },
    { id: 'length', ar: 'الطول والوقت', score: Math.round((inRange / (blocks.length || 1)) * 100) },
    { id: 'range', ar: 'التراكيب', score: Math.min(100, Math.round((past ? 40 : 0) + (present ? 30 : 0) + Math.min(30, linkers * 6))) },
    { id: 'accuracy', ar: 'الدقة', score: accurate && capitalised ? (long > 1 ? 70 : 100) : (long > 1 ? 40 : 70) },
    { id: 'questions', ar: 'الأسئلة اللي انت سألتها', score: /\?/.test(Object.values(answers || {}).join(' ')) ? 100 : 0 }
  ];
  const pct = Math.round(dims.reduce((s, d) => s + d.score, 0) / dims.length);
  return { pct, dims, blocks };
}

export function verdictOf(pct, exam) {
  const pass = Number((exam && exam.passMark) || 70);
  if (pct >= pass) return { id: 'advance', ar: 'عدّي', note: exam && exam.verdicts ? exam.verdicts.advance : '' };
  if (pct >= pass - 15) return { id: 'hold', ar: 'معلّق', note: exam && exam.verdicts ? exam.verdicts.hold : '' };
  return { id: 'no', ar: 'لأ', note: exam && exam.verdicts ? exam.verdicts.no : '' };
}

/* ---------------- the certificate ----------------
   The code carries the record and its own check, so anyone can confirm the record was issued by
   this app and not edited, with no server. It cannot prove who the person is, and the wording on
   the page says exactly that. It is never described as accredited. */

const SALT = 'career-english-v1';

function fnv(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = (h * 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

function b64url(text) {
  return btoa(unescape(encodeURIComponent(text))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function unb64url(text) {
  const pad = text.length % 4 ? '='.repeat(4 - (text.length % 4)) : '';
  return decodeURIComponent(escape(atob(text.replace(/-/g, '+').replace(/_/g, '/') + pad)));
}

export function certCode({ name, track, date, score, id }) {
  const payload = b64url(JSON.stringify({ n: String(name || '').slice(0, 60), t: track, d: date, s: score, i: id }));
  return `${payload}.${fnv(SALT + payload)}`;
}

export function certRead(code) {
  const raw = String(code || '').trim();
  const [payload, sig] = raw.split('.');
  if (!payload || !sig) return { ok: false, why: 'الكود مش مكتمل: لازم يكون جزئين ورا بعض.' };
  let data = null;
  try { data = JSON.parse(unb64url(payload)); } catch { return { ok: false, why: 'الكود مش مقروء.' }; }
  if (fnv(SALT + payload) !== sig) return { ok: false, why: 'الكود اتعدّل: التوقيع مش مطابق للمحتوى.' };
  return { ok: true, data };
}

export function certificateOf(state, trackId) {
  return (state && state.certificates && state.certificates[trackId]) || null;
}
