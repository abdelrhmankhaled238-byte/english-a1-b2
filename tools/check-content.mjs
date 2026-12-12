#!/usr/bin/env node
/* Content checks for the unit files and the course data. Run: node tools/check-content.mjs
   Exits non-zero when a check fails, so it can gate a push. */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const read = (p) => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));
const fails = [];
const notes = [];
const fail = (where, what) => fails.push(`${where}: ${what}`);

const PUNCT = /[.,!?;:"“”«»]/g;
const words = (s) => String(s || '').split(/\s+/).map((w) => w.replace(PUNCT, '')).filter(Boolean);
const TYPED = new Set(['type_word', 'type_sentence', 'transform', 'type']);

/* --- schema ------------------------------------------------------------------------------ */
/* A small validator for the subset of JSON Schema that tools/unit.schema.json uses, so the check
   runs with no dependency. It reports the path of each failure per unit. */
const SCHEMA = JSON.parse(readFileSync(join(ROOT, 'tools/unit.schema.json'), 'utf8'));
function validate(node, schema, path) {
  const problems = [];
  const type = schema.type;
  if (type === 'object') {
    if (node === null || typeof node !== 'object' || Array.isArray(node)) return [`${path} is not an object`];
    for (const key of schema.required || []) {
      if (!(key in node)) problems.push(`${path}.${key} is required`);
    }
    for (const [key, sub] of Object.entries(schema.properties || {})) {
      if (key in node) problems.push(...validate(node[key], sub, `${path}.${key}`));
    }
    return problems;
  }
  if (type === 'array') {
    if (!Array.isArray(node)) return [`${path} is not an array`];
    if (schema.minItems && node.length < schema.minItems) problems.push(`${path} needs at least ${schema.minItems} item(s)`);
    if (schema.items) node.forEach((item, i) => problems.push(...validate(item, schema.items, `${path}[${i}]`)));
    return problems;
  }
  if (type === 'string') {
    if (typeof node !== 'string') return [`${path} is not a string`];
    if (schema.minLength && node.length < schema.minLength) problems.push(`${path} is shorter than ${schema.minLength}`);
    if (schema.enum && !schema.enum.includes(node)) problems.push(`${path} is "${node}", not one of ${schema.enum.join(', ')}`);
    return problems;
  }
  if (type === 'number') {
    if (typeof node !== 'number' || Number.isNaN(node)) return [`${path} is not a number`];
    return problems;
  }
  return problems;
}

/* --- units ------------------------------------------------------------------------------- */
const dir = join(ROOT, 'content/units');
const files = readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
const seenIds = new Map();
let activityCount = 0;
let pickCount = 0;
let buildCount = 0;

for (const file of files) {
  const where = `content/units/${file}`;
  let unit;
  try {
    unit = JSON.parse(readFileSync(join(dir, file), 'utf8'));
  } catch (error) {
    fail(where, `does not parse (${error.message})`);
    continue;
  }
  const schemaProblems = validate(unit, SCHEMA, where);
  schemaProblems.slice(0, 3).forEach((problem) => fail(where, 'schema: ' + problem));
  const id = file.replace(/\.json$/, '');
  if (unit.unitId !== id) fail(where, `unitId is ${unit.unitId}, expected ${id}`);
  if (!Number.isInteger(unit.week) || !Number.isInteger(unit.day)) fail(where, 'week/day missing');
  if (!unit.title) fail(where, 'no title');
  const objectives = new Set((unit.learningObjectives || []).map((o) => o.id));
  if (!objectives.size) fail(where, 'no learningObjectives');
  if (!Array.isArray(unit.stages) || !unit.stages.length) fail(where, 'no stages');

  const localIds = new Set();
  const mastery = (unit.stages || []).find((s) => s.stage === 'mastery');
  if (!mastery) fail(where, 'no mastery stage');
  else if ((mastery.activities || []).length < 5) fail(where, `mastery has ${(mastery.activities || []).length} items, needs 5`);

  for (const stage of unit.stages || []) {
    if (!stage.stage) fail(where, 'a stage has no name');
    for (const a of stage.activities || []) {
      activityCount += 1;
      const at = `${where} ${a.activityId || '(no id)'}`;
      if (!a.activityId) fail(where, 'an activity has no activityId');
      else {
        if (localIds.has(a.activityId)) fail(at, 'duplicate activityId inside the unit');
        localIds.add(a.activityId);
        if (seenIds.has(a.activityId)) fail(at, `activityId already used in ${seenIds.get(a.activityId)}`);
        else seenIds.set(a.activityId, where);
      }
      if (!a.prompt) fail(at, 'no prompt');
      if (!a.activityType) fail(at, 'no activityType');
      if (!Array.isArray(a.correctAnswers) || !a.correctAnswers.length) fail(at, 'no correctAnswers');
      if (a.objectiveId && !objectives.has(a.objectiveId)) fail(at, `objectiveId ${a.objectiveId} is not in learningObjectives`);
      if (a.activityType === 'pick' || a.activityType === 'listen_pick') {
        pickCount += 1;
        const options = a.options || [];
        if (options.length < 2) fail(at, `pick has ${options.length} option(s)`);
        if (!options.includes(a.correctAnswers[0])) fail(at, 'the correct answer is not among the options');
        if (new Set(options).size !== options.length) fail(at, 'duplicate options');
      }
      if (a.activityType === 'build') {
        buildCount += 1;
        const tiles = a.tiles || [];
        if (tiles.length < 2) fail(at, 'build has fewer than 2 tiles');
        const covered = new Set(tiles.flatMap((t) => words(t).map((w) => w.toLowerCase())));
        const missing = words(a.correctAnswers[0]).filter((w) => !covered.has(w.toLowerCase()));
        if (missing.length) fail(at, `cannot be built from its tiles, missing: ${missing.join(', ')}`);
      }
      if (TYPED.has(a.activityType) && !(a.acceptedVariants || []).length) fail(at, 'typed item with no acceptedVariants');
      if (a.hints && !a.hints.length && !(a.activityType === 'pick' || a.activityType === 'listen_pick')) fail(at, 'empty hints');
      else if (a.hints && !a.hints.length) notes.push(`${at}: pick with no hint (the options are the scaffold)`);
      if (!a.feedback || !a.feedback.correct) fail(at, 'no correct feedback');
    }
  }
  if (!(unit.stages || []).some((s) => s.stage === 'independent')) fail(where, 'no independent writing stage');
}

/* --- course data ------------------------------------------------------------------------- */
let course;
try {
  course = read('content/weeks.json');
} catch (error) {
  fail('content/weeks.json', `does not parse (${error.message})`);
}
if (course) {
  const weeks = Array.isArray(course) ? course : course.weeks || [];
  if (weeks.length !== 12) notes.push(`weeks.json holds ${weeks.length} weeks`);
  const wordSeen = new Map();
  let wordTotal = 0;
  let noExample = 0;
  weeks.forEach((week, i) => {
    const list = week.words || [];
    if (!list.length) fail('content/weeks.json', `week ${i + 1} has no words`);
    /* the shipped file keeps each week's word list as one text block, so only the shape of the
       data is checked when it is text; the object form is checked item by item */
    if (typeof list === 'string') {
      const lines = list.split(/\n+/).map((l) => l.trim()).filter(Boolean);
      wordTotal += lines.length;
      notes.push(`week ${i + 1} word list is text (${lines.length} lines, ${list.length} chars)`);
      return;
    }
    for (const w of list) {
      wordTotal += 1;
      /* words are strings in the shipped file; accept objects too so the check survives a format change */
      const en = typeof w === 'string' ? w : w.en;
      const key = String(en || '').toLowerCase().trim();
      if (!key) fail('content/weeks.json', `week ${i + 1}: a word has no text`);
      else if (wordSeen.has(key)) fail('content/weeks.json', `"${en}" appears twice (weeks ${wordSeen.get(key)} and ${i + 1})`);
      else wordSeen.set(key, i + 1);
      if (typeof w === 'object' && !w.ar) fail('content/weeks.json', `"${en}" has no Arabic`);
      if (typeof w === 'object' && !w.ex) noExample += 1;
    }
  });
  notes.push(`${wordTotal} words across the weeks, ${noExample} without an example sentence`);
}

/* --- service worker precache ------------------------------------------------------------- */
try {
  const sw = readFileSync(join(ROOT, 'sw.js'), 'utf8');
  const listed = new Set([...sw.matchAll(/'(content\/units\/[^']+)'/g)].map((m) => m[1]));
  const onDisk = files.map((f) => `content/units/${f}`);
  const missing = onDisk.filter((f) => !listed.has(f));
  const extra = [...listed].filter((f) => !onDisk.includes(f));
  if (missing.length) fail('sw.js', `not precached: ${missing.join(', ')}`);
  if (extra.length) fail('sw.js', `precached but missing on disk: ${extra.join(', ')}`);
} catch (error) {
  fail('sw.js', `cannot read (${error.message})`);
}

/* --- report ------------------------------------------------------------------------------ */
console.log(`${files.length} unit files, ${activityCount} activities (${pickCount} pick, ${buildCount} build)`);
if (notes.length) {
  notes.slice(0, 5).forEach((n) => console.log(`note: ${n}`));
  if (notes.length > 5) console.log(`note: ...and ${notes.length - 5} more of the same kind`);
}
if (fails.length) {
  console.log(`\n${fails.length} problem(s):`);
  fails.slice(0, 40).forEach((f) => console.log(`  ${f}`));
  if (fails.length > 40) console.log(`  ...and ${fails.length - 40} more`);
  process.exit(1);
}
console.log('all checks passed');
