/* Renders the plan screen outside a browser so the tree can be read before anything is pushed.
   Minimal DOM stub: only what src/ui.js and the screens touch. */
import fs from 'node:fs';

class Node2 {
  constructor(tag) {
    this.tagName = String(tag || '').toUpperCase();
    this.children = [];
    this.attrs = {};
    this.className = '';
    this._text = '';
    this.style = {};
    this.classList = {
      _set: new Set(),
      add: (...c) => c.forEach((x) => this.classList._set.add(x)),
      remove: (...c) => c.forEach((x) => this.classList._set.delete(x)),
      contains: (c) => this.classList._set.has(c),
      toggle: (c, on) => { const has = this.classList._set.has(c); const want = on === undefined ? !has : on; if (want) this.classList._set.add(c); else this.classList._set.delete(c); return want; }
    };
    this.dataset = {};
  }
  set textContent(v) { this._text = String(v == null ? '' : v); this.children = []; }
  get textContent() { return this._text + this.children.map((c) => c.textContent).join(''); }
  set innerHTML(v) { this._html = String(v); }
  get innerHTML() { return this._html || ''; }
  get firstChild() { return this.children[0] || null; }
  appendChild(child) { this.children.push(child); return child; }
  removeChild(child) { this.children = this.children.filter((c) => c !== child); return child; }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  getAttribute(k) { return this.attrs[k]; }
  addEventListener() {}
  remove() {}
  querySelectorAll() { return []; }
}

global.document = {
  createElement: (tag) => new Node2(tag),
  createElementNS: (ns, tag) => new Node2(tag),
  createTextNode: (t) => { const n = new Node2('#text'); n._text = String(t); return n; },
  getElementById: () => new Node2('div'),
  querySelectorAll: () => [],
  body: new Node2('body'),
  documentElement: new Node2('html'),
  addEventListener: () => {}
};
global.window = { addEventListener: () => {}, scrollTo: () => {} };
global.location = { hash: '#/learn', pathname: '/' };
global.localStorage = { getItem: () => null, setItem: () => {} };
global.fetch = async () => ({ ok: false, json: async () => null });
global.Intl = Intl;
// navigator exists in node 22 already

const { buildCourse } = await import('../src/data.js');
const { learnScreen, dayScreen } = await import('../src/screens/learn.js');

const raw = JSON.parse(fs.readFileSync('./content/weeks.json', 'utf8'));
const course = buildCourse(raw);

function stateFor(posDay) {
  return {
    v: 1, xp: 120, goal: 15, theme: 'light',
    pos: { day: posDay, task: 0 },
    days: {}, onb: { mins: 15, weak: ['vocab'], done: true },
    skills: {}, coverage: [], checks: {},
    progress: { done: { 'w1d1:words': true, 'w1d1:exercise': true }, tally: {} },
    srs: {}, mistakes: [], log: {}, real: {}, notebook: [], level: 'A1',
    unitDone: { w1u1: { at: 1, ok: 6, total: 7 }, w1u2: { at: 1, ok: 5, total: 7 } },
    unitRuns: { w1u3: { unitId: 'w1u3', answered: 3, ok: 2 } }
  };
}

function text(node, depth = 0) {
  const out = [];
  const cls = (node.className || '') + (node.classList && node.classList._set.size ? ' .' + [...node.classList._set].join('.') : '');
  const own = (node._text || '').trim();
  const label = `${'  '.repeat(depth)}<${node.tagName.toLowerCase()}${cls ? ' class="' + cls.trim() + '"' : ''}${node.attrs && node.attrs['aria-expanded'] ? ' expanded=' + node.attrs['aria-expanded'] : ''}>`;
  if (own) out.push(`${label} ${own}`);
  else if (node.children.length) out.push(label);
  for (const c of node.children) out.push(...text(c, depth + 1));
  return out;
}

for (const [name, args] of [['plan', []], ['plan-day7', []], ['week2', ['2']], ['week10', ['10']], ['day-w1d1', ['w1d1']]]) {
  const state = stateFor(name === 'plan-day7' ? 7 : 9);
  const ctx = { state, course, save: () => {}, go: () => {}, render: () => {} };
  const node = name === 'day-w1d1' ? dayScreen(ctx, ['w1d1']) : learnScreen(ctx, args);
  const lines = text(node).join('\n');
  console.log(`\n===== ${name} =====`);
  console.log(lines.slice(0, name === 'plan' ? 4000 : 2500));
}
