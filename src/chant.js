/* Original chant engine. No music is shipped or borrowed: the beat is generated with
   oscillators and noise at play time, and the words are our own recordings, scheduled
   on the same clock so the animation lands exactly on the syllable. */
import { clipFor } from './audio.js';

const BPM = 92;
const BEATS_PER_WORD = 4;

export class Chant {
  constructor({ onStep, onEnd } = {}) {
    this.onStep = onStep || (() => {});
    this.onEnd = onEnd || (() => {});
    this.ctx = null;
    this.playing = false;
    this.buffers = new Map();
    this.sources = [];
    this.raf = null;
  }

  get beatSeconds() { return 60 / BPM; }

  async load(words) {
    if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    const missing = [];
    await Promise.all(words.map(async (w) => {
      const url = clipFor(w.en, 'f');
      if (!url) { missing.push(w.en); return; }
      if (this.buffers.has(url)) return;
      try {
        const res = await fetch(url);
        const data = await res.arrayBuffer();
        const buffer = await this.ctx.decodeAudioData(data);
        this.buffers.set(url, buffer);
      } catch { missing.push(w.en); }
    }));
    return missing;
  }

  /* a kick and a hat built from an oscillator and noise, so nothing is licensed */
  percussive(at, kind) {
    const ctx = this.ctx;
    if (kind === 'kick') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.setValueAtTime(120, at);
      osc.frequency.exponentialRampToValueAtTime(48, at + 0.12);
      gain.gain.setValueAtTime(0.5, at);
      gain.gain.exponentialRampToValueAtTime(0.001, at + 0.18);
      osc.connect(gain).connect(ctx.destination);
      osc.start(at);
      osc.stop(at + 0.2);
      return;
    }
    const length = Math.floor(ctx.sampleRate * 0.05);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const src = ctx.createBufferSource();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 6000;
    gain.gain.setValueAtTime(kind === 'hat' ? 0.12 : 0.06, at);
    src.buffer = buffer;
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(at);
  }

  async play(words) {
    if (this.playing) return;
    this.playing = true;
    await this.load(words);
    if (this.ctx.state === 'suspended') await this.ctx.resume();

    const beat = this.beatSeconds;
    const start = this.ctx.currentTime + 0.35;
    const total = words.length * BEATS_PER_WORD;

    for (let step = 0; step < total; step++) {
      const at = start + step * beat;
      const inWord = step % BEATS_PER_WORD;
      if (inWord === 0) this.percussive(at, 'kick');
      else this.percussive(at, 'hat');

      if (inWord === 0) {
        const word = words[Math.floor(step / BEATS_PER_WORD)];
        const url = clipFor(word.en, 'f');
        const buffer = url && this.buffers.get(url);
        if (buffer) {
          const src = this.ctx.createBufferSource();
          const gain = this.ctx.createGain();
          gain.gain.value = 0.95;
          src.buffer = buffer;
          src.connect(gain).connect(this.ctx.destination);
          src.start(at);
          this.sources.push(src);
        }
      }
    }

    const endAt = start + total * beat;
    const tick = () => {
      if (!this.playing) return;
      const now = this.ctx.currentTime;
      const elapsed = now - start;
      const step = Math.floor(elapsed / beat);
      const wordIndex = Math.floor(step / BEATS_PER_WORD);
      this.onStep({ step, wordIndex, beat: elapsed / beat });
      if (now >= endAt) { this.stop(); this.onEnd(); return; }
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  stop() {
    this.playing = false;
    if (this.raf) { cancelAnimationFrame(this.raf); this.raf = null; }
    this.sources.forEach((src) => { try { src.stop(); } catch {} });
    this.sources = [];
  }
}
