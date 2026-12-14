/* Build step: an amplitude envelope per spoken line, so the mouth moves with the recording
   instead of on a timer. Decodes each clip with ffmpeg at 8 kHz mono, takes RMS over 40 ms
   frames, normalises and quantises to 0-9. The player maps audio.currentTime to one digit.
   Approximate by design: it is tied to the audio, not to phonemes.
   Run from the repo root: node tools/make-envelopes.mjs */
import fs from 'fs';
import { execFileSync } from 'child_process';

const FFMPEG = process.env.FFMPEG || 'ffmpeg';
function norm(t){return String(t||'').toLowerCase().replace(/[\u2018\u2019]/g,"'").replace(/[^a-z' ]/g,' ').replace(/\s+/g,' ').trim();}
function fnv(t){let h=0x811c9dc5;const b=new TextEncoder().encode(t);for(let i=0;i<b.length;i++){h^=b[i];h=Math.imul(h,0x01000193)>>>0;}return ('0000000'+h.toString(16)).slice(-8);}

const RATE = 8000, FRAME = 320; // 40 ms
function envelope(file) {
  const pcm = execFileSync(FFMPEG, ['-v','error','-i',file,'-ac','1','-ar',String(RATE),'-f','s16le','-'], { maxBuffer: 64 * 1024 * 1024 });
  const n = Math.floor(pcm.length / 2);
  const out = [];
  for (let i = 0; i + FRAME <= n; i += FRAME) {
    let sum = 0;
    for (let j = 0; j < FRAME; j += 1) {
      const v = pcm.readInt16LE((i + j) * 2) / 32768;
      sum += v * v;
    }
    out.push(Math.sqrt(sum / FRAME));
  }
  const peak = Math.max(...out, 0.0001);
  return out.map((v) => {
    const rel = Math.min(1, (v / peak) * 1.15);
    return rel < 0.04 ? 0 : Math.min(9, Math.max(1, Math.round(rel * 9)));
  }).join('');
}

const dir = 'content/videos';
let total = 0, lines = 0;
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json') && x !== 'index.json')) {
  const p = `${dir}/${f}`;
  const v = JSON.parse(fs.readFileSync(p, 'utf8'));
  const voices = Object.fromEntries((v.cast || []).map((c) => [c.id, c.voice || 'f']));
  for (const scene of v.scenes) {
    for (const beat of scene.beats || []) {
      if (beat.type !== 'line') continue;
      const voice = voices[beat.speaker] || 'f';
      const clip = `assets/a/${voice}/${fnv(norm(beat.en))}.mp3`;
      if (!fs.existsSync(clip)) { console.log('no clip for', beat.en); continue; }
      beat.env = envelope(clip);
      beat.envVoice = voice;
      total += beat.env.length;
      lines += 1;
    }
  }
  fs.writeFileSync(p, JSON.stringify(v, null, 2) + '\n');
  console.log(`${v.videoId}: ${lines} lines with envelopes, ${fs.statSync(p).size} bytes`);
  lines = 0;
}
/* The player asks for the lesson with ?v=<contentVersion> so a deploy is never half-visible: the
   index is fetched network-first, and a lesson URL changes whenever the lesson does. */
const index = {};
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json') && x !== 'index.json')) {
  const text = fs.readFileSync(`${dir}/${f}`, 'utf8');
  const v = JSON.parse(text);
  /* a content hash, not a hand-maintained number: any edit to the file changes the lesson URL, so a
     deploy can never be served from an older cached copy under the same stamp */
  index[v.videoId] = `${v.contentVersion || 1}-${fnv(text)}`;
}
fs.writeFileSync(`${dir}/index.json`, JSON.stringify(index, null, 2) + '\n');
console.log('version index:', JSON.stringify(index));
console.log('envelope digits written:', total);
