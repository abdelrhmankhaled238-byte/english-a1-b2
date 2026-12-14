/* Prints every spoken line a lesson needs that has no clip in one or both voices.
   Used by tools/fill-lines.sh so a merge or reset that dropped index entries can be repaired. */
import fs from 'fs';
const idx = JSON.parse(fs.readFileSync('content/audio-index.json', 'utf8'));
const F = new Set(idx.files.f || []), M = new Set(idx.files.m || []);
const norm = (t) => String(t || '').toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ').trim();
function fnv(t) {
  let h = 0x811c9dc5;
  const b = Buffer.from(t, 'utf8');
  for (let i = 0; i < b.length; i++) { h ^= b[i]; h = Math.imul(h, 0x01000193) >>> 0; }
  return ('0000000' + h.toString(16)).slice(-8);
}
const out = new Set();
for (const f of fs.readdirSync('content/videos')) {
  if (!f.endsWith('.json') || f === 'index.json') continue;
  const v = JSON.parse(fs.readFileSync('content/videos/' + f, 'utf8'));
  for (const s of v.scenes || []) for (const b of s.beats || []) {
    const texts = [];
    if (b.type === 'line' && b.en) texts.push(b.en);
    if (b.type === 'branch') for (const o of b.options || []) if (o.label) texts.push(o.label);
    for (const t of texts) { const h = fnv(norm(t)); if (!F.has(h) || !M.has(h)) out.add(t); }
  }
}
console.log([...out].join('\n'));
