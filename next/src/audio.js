/* Shipped neural audio first, the device voice only as a fallback.
   A clip's file name is the FNV-1a hash of the normalised text, which is how the
   shipped index is keyed. */
/* resolved lazily so the modules can be imported and tested outside a browser */
const base = () => new URL(
  /* the preview copy under /next/ reuses the app's own recordings, one directory up */
  location.pathname.includes('/next/') ? '../assets/a/' : 'assets/a/',
  document.baseURI
).href;
const indexUrl = () => base() + 'index.json';

let index = null;
let loading = null;

export function norm(text) {
  return String(text || '').toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[^a-z' ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function fnv(text) {
  let h = 0x811c9dc5;
  const bytes = new TextEncoder().encode(text);
  for (let i = 0; i < bytes.length; i++) {
    h ^= bytes[i];
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return ('0000000' + h.toString(16)).slice(-8);
}

export function loadIndex() {
  if (index) return Promise.resolve(index);
  if (!loading) {
    loading = fetch(indexUrl())
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => { index = data; return data; })
      .catch(() => { index = null; return null; });
  }
  return loading;
}

export function voiceIds() {
  return index && Array.isArray(index.voices) ? index.voices.map((v) => v.id) : [];
}

export function clipFor(text, voice = 'f') {
  if (!index || !index.files || !index.files[voice]) return null;
  const hash = fnv(norm(text));
  return index.files[voice].includes(hash) ? `${base()}${voice}/${hash}.mp3` : null;
}

let current = null;
export function stop() {
  if (current) { current.pause(); current.currentTime = 0; current = null; }
  try { window.speechSynthesis?.cancel(); } catch {}
}

export function play(text, { voice = 'f', rate = 1 } = {}) {
  stop();
  const src = clipFor(text, voice);
  if (src) {
    const audio = new Audio(src);
    audio.playbackRate = rate;
    current = audio;
    audio.play().catch(() => speak(text, rate));
    return 'neural';
  }
  speak(text, rate);
  return 'device';
}

function speak(text, rate = 1) {
  try {
    if (!window.speechSynthesis) return;
    const u = new SpeechSynthesisUtterance(String(text || ''));
    u.lang = 'en-US';
    u.rate = rate;
    const voices = window.speechSynthesis.getVoices() || [];
    const pick = voices.find((v) => /^en-US/i.test(v.lang)) || voices.find((v) => /^en/i.test(v.lang));
    if (pick) u.voice = pick;
    window.speechSynthesis.speak(u);
  } catch {}
}
