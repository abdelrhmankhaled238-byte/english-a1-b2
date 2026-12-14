/* The video lesson player. One deterministic timeline per lesson, offline, drawn in SVG, spoken
   with the app's own recorded clips (the device voice only where a line has no clip, and then it
   says so on screen). Checkpoints pause the lesson and write to the same mastery record the units
   write to, so a lesson can never pass itself off as mastery it did not measure.

   Rules it keeps (docs/VIDEO_PRODUCTION_STANDARD.md §3 and §5):
   - nothing advances on a timer while a checkpoint is open;
   - a correct alternative is never marked wrong;
   - a first wrong answer gets a hint, not the answer;
   - recognition evidence never sets `production`, and neither sets `retention`;
   - the lesson never schedules its own review; the unit does that;
   - leaving the screen stops the audio and remembers where he was. */
import { el, clear, toast, icon, fmt } from '../ui.js';
import { classify } from './unit.js';
import { todayNumber } from '../srs.js';
import { clipFor, loadIndex } from '../audio.js';
import { mountSpeaking } from '../speech-practice.js';
import { VIDEOS, videoById } from '../videos.js';

const SVGNS = 'http://www.w3.org/2000/svg';
function svg(tag, props = {}, children = []) {
  const node = document.createElementNS(SVGNS, tag);
  for (const [key, value] of Object.entries(props)) {
    if (value == null || value === false) continue;
    if (key === 'text') node.textContent = value;
    else if (key === 'class') node.setAttribute('class', value);
    else node.setAttribute(key, String(value));
  }
  [].concat(children).forEach((c) => c && node.appendChild(c));
  return node;
}

/* --- backgrounds: drawn, not photographed, and only what the sentence needs ---------------- */

function board(g) {
  g.appendChild(svg('rect', { x: 34, y: 30, width: 190, height: 74, rx: 4, fill: '#123f38' }));
  g.appendChild(svg('rect', { x: 46, y: 44, width: 92, height: 5, rx: 2.5, fill: '#d7efe9', opacity: '.8' }));
  g.appendChild(svg('rect', { x: 46, y: 58, width: 130, height: 4, rx: 2, fill: '#d7efe9', opacity: '.55' }));
  g.appendChild(svg('rect', { x: 46, y: 70, width: 70, height: 4, rx: 2, fill: '#d7efe9', opacity: '.4' }));
  g.appendChild(svg('rect', { x: 20, y: 104, width: 218, height: 7, rx: 3, fill: '#c9c1b4' }));
}
function windowPane(g, x = 262) {
  g.appendChild(svg('rect', { x, y: 34, width: 96, height: 66, rx: 5, fill: '#dbe9f2' }));
  g.appendChild(svg('path', { d: `M${x + 48} 34v66M${x} 67h96`, stroke: '#b9c9d4', 'stroke-width': 3, fill: 'none' }));
}
function desk(g, x, y) {
  g.appendChild(svg('rect', { x, y, width: 108, height: 9, rx: 3, fill: '#c9a882' }));
  g.appendChild(svg('rect', { x: x + 8, y: y + 9, width: 7, height: 34, fill: '#b3936f' }));
  g.appendChild(svg('rect', { x: x + 93, y: y + 9, width: 7, height: 34, fill: '#b3936f' }));
}
function counter(g) {
  g.appendChild(svg('rect', { x: 0, y: 150, width: 390, height: 16, rx: 4, fill: '#b8a48c' }));
  g.appendChild(svg('rect', { x: 0, y: 166, width: 390, height: 94, fill: '#a08a72' }));
  for (let i = 0; i < 4; i += 1) {
    g.appendChild(svg('rect', { x: 26 + i * 62, y: 120, width: 42, height: 30, rx: 4, fill: '#d9e2e6' }));
    g.appendChild(svg('rect', { x: 34 + i * 62, y: 112, width: 26, height: 9, rx: 3, fill: '#c3ced4' }));
  }
}
function shelf(g) {
  g.appendChild(svg('rect', { x: 268, y: 40, width: 96, height: 108, rx: 4, fill: '#d9d2c6' }));
  for (let i = 0; i < 3; i += 1) g.appendChild(svg('rect', { x: 274, y: 52 + i * 34, width: 84, height: 5, fill: '#b9b0a1' }));
}
function deskOffice(g) {
  g.appendChild(svg('rect', { x: 30, y: 118, width: 150, height: 60, rx: 5, fill: '#b7c2c9' }));
  g.appendChild(svg('rect', { x: 44, y: 130, width: 122, height: 36, rx: 3, fill: '#2f4a55' }));
  g.appendChild(svg('rect', { x: 96, y: 178, width: 18, height: 12, fill: '#94a1a9' }));
}
function plant(g, x, y) {
  g.appendChild(svg('path', { d: `M${x} ${y}q-16-30 4-44 6 20 4 44z`, fill: '#4f8a63' }));
  g.appendChild(svg('path', { d: `M${x + 4} ${y}q18-26 34-24-6 18-30 26z`, fill: '#5d9a70' }));
  g.appendChild(svg('rect', { x: x - 14, y, width: 30, height: 22, rx: 3, fill: '#a8724f' }));
}
function houses(g) {
  g.appendChild(svg('path', { d: 'M0 190h390v70H0z', fill: '#d9cfc0' }));
  [[24, 108], [128, 96], [232, 116]].forEach(([x, h], i) => {
    g.appendChild(svg('rect', { x, y: 190 - h, width: 84, height: h, rx: 3, fill: i % 2 ? '#c8bda9' : '#d5cab6' }));
    g.appendChild(svg('path', { d: `M${x - 6} ${190 - h}L${x + 42} ${190 - h - 26}L${x + 90} ${190 - h}z`, fill: '#a8846a' }));
    g.appendChild(svg('rect', { x: x + 18, y: 190 - h + 26, width: 20, height: 18, rx: 2, fill: '#e7e2d6' }));
    g.appendChild(svg('rect', { x: x + 48, y: 190 - h + 26, width: 20, height: 18, rx: 2, fill: '#e7e2d6' }));
  });
}
function cafe(g) {
  g.appendChild(svg('rect', { x: 0, y: 0, width: 390, height: 260, fill: '#f3e7d6' }));
  g.appendChild(svg('rect', { x: 20, y: 26, width: 120, height: 60, rx: 4, fill: '#e6d3ba' }));
  g.appendChild(svg('rect', { x: 250, y: 26, width: 110, height: 60, rx: 4, fill: '#e6d3ba' }));
  g.appendChild(svg('ellipse', { cx: 195, cy: 208, rx: 120, ry: 22, fill: '#e2d2bb' }));
  g.appendChild(svg('rect', { x: 150, y: 150, width: 92, height: 10, rx: 4, fill: '#b98f63' }));
  g.appendChild(svg('rect', { x: 190, y: 160, width: 12, height: 48, fill: '#a87f57' }));
  g.appendChild(svg('rect', { x: 166, y: 132, width: 16, height: 18, rx: 3, fill: '#ffffff' }));
  g.appendChild(svg('rect', { x: 210, y: 132, width: 16, height: 18, rx: 3, fill: '#ffffff' }));
}

function ward(g) {
  /* A bed, a rail and a curtain: the room reads as a ward before a word is spoken. The template's
     own drip stand came out, because every hospital scene in the course is in the sick week, whose
     stage object is a drip stand: two of them stood side by side at the same wall. */
  g.appendChild(svg('rect', { x: 0, y: 0, width: 390, height: 260, fill: '#eef3f4' }));
  g.appendChild(svg('rect', { x: 0, y: 196, width: 390, height: 64, fill: '#dfe8ea' }));
  g.appendChild(svg('path', { d: 'M226 34q10 0 10 10v168q0 10-10 10', stroke: '#cdd9dc', 'stroke-width': 7, fill: 'none' }));
  g.appendChild(svg('rect', { x: 236, y: 30, width: 96, height: 176, rx: 4, fill: '#e4ecee' }));
  for (let i = 0; i < 5; i += 1) g.appendChild(svg('rect', { x: 244, y: 42 + i * 34, width: 80, height: 3, fill: '#cfdadd' }));
  g.appendChild(svg('rect', { x: 22, y: 168, width: 150, height: 14, rx: 5, fill: '#c9d6da' }));
  g.appendChild(svg('rect', { x: 22, y: 182, width: 150, height: 40, rx: 4, fill: '#d7e2e5' }));
  g.appendChild(svg('rect', { x: 34, y: 150, width: 44, height: 20, rx: 5, fill: '#fbfdfd' }));
}
function gate(g) {
  /* A gate desk and a departure board: the place is the airport, not a generic room. */
  g.appendChild(svg('rect', { x: 0, y: 0, width: 390, height: 260, fill: '#eaf0f6' }));
  g.appendChild(svg('rect', { x: 0, y: 186, width: 390, height: 74, fill: '#dde5ee' }));
  g.appendChild(svg('rect', { x: 30, y: 26, width: 148, height: 66, rx: 4, fill: '#22303d' }));
  for (let i = 0; i < 3; i += 1) {
    g.appendChild(svg('rect', { x: 40, y: 38 + i * 17, width: 76, height: 4, rx: 2, fill: '#8fd7c8', opacity: String(0.85 - i * 0.2) }));
    g.appendChild(svg('rect', { x: 126, y: 38 + i * 17, width: 40, height: 4, rx: 2, fill: '#f2f7f9', opacity: '0.6' }));
  }
  g.appendChild(svg('rect', { x: 238, y: 34, width: 122, height: 84, rx: 5, fill: '#cfe3ef' }));
  g.appendChild(svg('path', { d: 'M238 96h122M299 34v84', stroke: '#b6cddb', 'stroke-width': 3, fill: 'none' }));
  g.appendChild(svg('path', { d: 'M262 118l20-10 20 6 14-12', stroke: '#9fbccd', 'stroke-width': 3, fill: 'none' }));
  g.appendChild(svg('rect', { x: 0, y: 146, width: 140, height: 12, rx: 4, fill: '#b9c4cf' }));
  g.appendChild(svg('rect', { x: 0, y: 158, width: 140, height: 60, fill: '#a9b6c2' }));
}
function dining(g) {
  /* Two covers, a menu board and hanging lamps: a restaurant table, not a living room. */
  g.appendChild(svg('rect', { x: 0, y: 0, width: 390, height: 260, fill: '#f6efe4' }));
  g.appendChild(svg('rect', { x: 0, y: 200, width: 390, height: 60, fill: '#e6d9c6' }));
  g.appendChild(svg('rect', { x: 116, y: 24, width: 86, height: 56, rx: 4, fill: '#3d2f26' }));
  g.appendChild(svg('rect', { x: 126, y: 34, width: 66, height: 4, rx: 2, fill: '#e9dcc9' }));
  g.appendChild(svg('rect', { x: 126, y: 46, width: 46, height: 3, rx: 1.5, fill: '#e9dcc9', opacity: '.7' }));
  g.appendChild(svg('rect', { x: 126, y: 56, width: 56, height: 3, rx: 1.5, fill: '#e9dcc9', opacity: '.5' }));
  [[70, 40], [318, 44]].forEach(([x, y]) => {
    g.appendChild(svg('path', { d: `M${x} 0v${y - 12}`, stroke: '#c2ac8e', 'stroke-width': 2.5, fill: 'none' }));
    g.appendChild(svg('path', { d: `M${x - 16} ${y + 12}q16-22 32 0z`, fill: '#d9b382' }));
  });
  g.appendChild(svg('ellipse', { cx: 195, cy: 214, rx: 128, ry: 20, fill: '#dccbb2' }));
  g.appendChild(svg('rect', { x: 148, y: 166, width: 96, height: 10, rx: 4, fill: '#b98f63' }));
  g.appendChild(svg('rect', { x: 190, y: 176, width: 12, height: 40, fill: '#a87f57' }));
  g.appendChild(svg('circle', { cx: 176, cy: 160, r: 9, fill: '#ffffff' }));
  g.appendChild(svg('circle', { cx: 216, cy: 160, r: 9, fill: '#ffffff' }));
}

/* --- what the week is about: two objects per unit, drawn where the people are not -------------
   The place comes from the scene, because the Arabic narration names it; the unit adds its own
   identity on top: an accent colour of its own and two objects that say what the week is about
   before a word is read. A drip stand in the sick week, a price board in the shopping week. The
   cast is never touched here, so the two leads read the same in every lesson. */
/* Every object stands on the floor, not on the wall. Each one is drawn upward from its own base at
   (0,0), so the point it is placed at is the point where it touches the ground, and each carries a
   soft shadow under that base. Heights are chosen against the figures (their feet are at y 246 and
   their heads at y 84, so a person is 162 px tall): a bag is knee height, a side table is waist
   height, a grandfather clock is shoulder height, a drip stand is taller than the person. Nothing
   here is drawn above the floor line: an object that floats is what made the old set read as
   stickers hung on a wall. */
function floorShadow(g, rx) {
  g.appendChild(svg('ellipse', { cx: 0, cy: 1, rx: rx + 4, ry: 4.8, fill: '#3b3229', opacity: '.12' }));
  g.appendChild(svg('ellipse', { cx: 0, cy: 0, rx: rx * 0.6, ry: 2.6, fill: '#3b3229', opacity: '.22' }));
}

const PROPS = {
  /* a grandfather clock, 118 px, with a plinth: the tallest object of the set */
  clock: (g) => {
    floorShadow(g, 17);
    g.appendChild(svg('rect', { x: -17, y: -118, width: 34, height: 112, rx: 3, fill: '#7a5a3a' }));
    g.appendChild(svg('rect', { x: -13, y: -114, width: 26, height: 56, rx: 2, fill: '#8f6c47' }));
    g.appendChild(svg('circle', { cx: 0, cy: -86, r: 11, fill: '#fbfaf7', stroke: '#5f4529', 'stroke-width': 1.4 }));
    g.appendChild(svg('path', { d: 'M0 -97v11l7 5', stroke: '#5d5348', 'stroke-width': 2, fill: 'none', 'stroke-linecap': 'round' }));
    g.appendChild(svg('path', { d: 'M0 -54v28', stroke: '#d9cdb8', 'stroke-width': 2, fill: 'none' }));
    g.appendChild(svg('circle', { cx: 0, cy: -23, r: 4.5, fill: '#d9cdb8' }));
    g.appendChild(svg('rect', { x: -19, y: -7, width: 38, height: 7, rx: 2, fill: '#5f4529' }));
  },
  /* a bag set down on the ground, 46 px: knee height, strap hanging above the mouth */
  bag: (g) => {
    floorShadow(g, 17);
    g.appendChild(svg('path', { d: 'M-9 -40q0-7 9-7t9 7', stroke: '#8a5f3b', 'stroke-width': 2.4, fill: 'none' }));
    g.appendChild(svg('path', { d: 'M-16 -40h32l3 32q0 8-8 8h-22q-8 0-8-8z', fill: '#c98f5f' }));
    g.appendChild(svg('rect', { x: -16, y: -37, width: 32, height: 6, fill: '#b87d4e' }));
    g.appendChild(svg('rect', { x: -5, y: -24, width: 10, height: 7, rx: 2, fill: '#b87d4e' }));
  },
  /* a stack of folders on a low stool, 52 px: papers need something under them to stand up */
  papers: (g) => {
    floorShadow(g, 18);
    g.appendChild(svg('rect', { x: -17, y: -30, width: 34, height: 6, rx: 2, fill: '#b3936f' }));
    g.appendChild(svg('rect', { x: -13, y: -24, width: 5, height: 24, fill: '#a8845f' }));
    g.appendChild(svg('rect', { x: 8, y: -24, width: 5, height: 24, fill: '#a8845f' }));
    g.appendChild(svg('rect', { x: -15, y: -38, width: 30, height: 8, rx: 2, fill: '#cfc6b6' }));
    g.appendChild(svg('rect', { x: -13, y: -44, width: 29, height: 7, rx: 2, fill: '#e6ddcc' }));
    g.appendChild(svg('rect', { x: -11, y: -52, width: 27, height: 9, rx: 2, fill: '#fbfaf7', stroke: '#b9b0a1', 'stroke-width': 1.1 }));
    g.appendChild(svg('rect', { x: -6, y: -48, width: 17, height: 2, fill: '#b9b0a1' }));
  },
  /* a side table with the phone standing on it, 76 px: the object needs something to stand on */
  phone: (g) => {
    floorShadow(g, 20);
    g.appendChild(svg('rect', { x: -20, y: -56, width: 40, height: 7, rx: 2, fill: '#c9a882' }));
    g.appendChild(svg('rect', { x: -16, y: -49, width: 5, height: 49, fill: '#b3936f' }));
    g.appendChild(svg('rect', { x: 11, y: -49, width: 5, height: 49, fill: '#b3936f' }));
    g.appendChild(svg('rect', { x: -7, y: -76, width: 15, height: 21, rx: 3, fill: '#2f4a55' }));
    g.appendChild(svg('rect', { x: -5, y: -73, width: 11, height: 14, rx: 1, fill: '#9fd6cc' }));
  },
  /* an A-frame price sign standing on the pavement, 74 px */
  price: (g) => {
    floorShadow(g, 19);
    g.appendChild(svg('path', { d: 'M-18 0l12-74h12L18 0z', fill: '#d9cdb8' }));
    g.appendChild(svg('rect', { x: -14, y: -66, width: 28, height: 26, rx: 2, fill: '#fbfaf7', stroke: '#8b8074', 'stroke-width': 1.3 }));
    g.appendChild(svg('text', { x: 0, y: -48, 'text-anchor': 'middle', 'font-size': 10, fill: '#8a5a2b', text: '10%' }));
  },
  /* a menu stand, 92 px: a post with its board, taller than the table it belongs to */
  menu: (g) => {
    floorShadow(g, 18);
    g.appendChild(svg('path', { d: 'M-14 0l5-12h18l5 12z', fill: '#6b5642' }));
    g.appendChild(svg('rect', { x: -2, y: -86, width: 4, height: 74, fill: '#6b5642' }));
    g.appendChild(svg('rect', { x: -14, y: -92, width: 28, height: 34, rx: 3, fill: '#3d2f26' }));
    [-82, -74, -66].forEach((y) => g.appendChild(svg('rect', { x: -10, y, width: 20, height: 2.4, rx: 1.2, fill: '#e9dcc9' })));
  },
  /* a drip stand with wheels, 122 px: the one object taller than the person standing next to it */
  drip: (g) => {
    floorShadow(g, 15);
    g.appendChild(svg('circle', { cx: -11, cy: -3, r: 3.4, fill: '#7d8b8f' }));
    g.appendChild(svg('circle', { cx: 11, cy: -3, r: 3.4, fill: '#7d8b8f' }));
    g.appendChild(svg('path', { d: 'M-13 -7h26', stroke: '#9aa9ad', 'stroke-width': 3, 'stroke-linecap': 'round' }));
    g.appendChild(svg('path', { d: 'M0 -7V-108', stroke: '#9aa9ad', 'stroke-width': 3, 'stroke-linecap': 'round' }));
    g.appendChild(svg('path', { d: 'M0 -108q0-6-6-6h-5', stroke: '#9aa9ad', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' }));
    g.appendChild(svg('rect', { x: -25, y: -114, width: 14, height: 22, rx: 6, fill: '#e9f2f4', stroke: '#9aa9ad', 'stroke-width': 1.4 }));
    g.appendChild(svg('path', { d: 'M-18 -92v12', stroke: '#9aa9ad', 'stroke-width': 1.6, fill: 'none' }));
  }
};

/* One accent per unit so two units in the same week are not the same room, and the objects the week
   is about. Keyed by week; the unit's own tone comes from its position in the week. */
const WEEK_PROPS = {
  w1: ['clock', 'bag'], w2: ['menu', 'clock'], w3: ['bag', 'papers'], w4: ['price', 'bag'],
  w5: ['drip', 'papers'], w6: ['papers', 'clock'], w7: ['phone', 'papers'], w8: ['papers', 'phone'],
  w9: ['phone', 'papers'], w10: ['papers', 'clock'], w11: ['papers', 'phone'], w12: ['papers', 'clock']
};
const UNIT_TONES = ['#0c6b60', '#8a5a2b', '#3a5f8a', '#7a4a6a', '#4f7a3a', '#9c4a3a', '#4a6a7a'];
const TONE_FALLBACK = '#0c6b60';

/* Where an object can stand in each place, worked out from that template's own furniture so nothing
   is ever drawn behind a plant, a desk or a counter. Two slots per place, wall line first. */
/* Where the unit's two objects stand, per place: one point on the floor line, between the two
   figures. Their silhouettes take x 60-148 and x 242-330, so the pair sits inside x 148-242 and is
   never drawn behind a person; the camera's 1.12 zoom on either speaker crops the far corner, never
   the middle, so nothing that carries the week's meaning is ever cut off. The point moves by a few
   pixels per place where that template's own furniture sits under it. */
const FLOOR = 232;                    /* the figures' feet are at y 246; an object stands 14 px
                                         behind that line, because the camera crops the frame at the
                                         waist on a line beat and a base at 246 loses its shadow off
                                         the bottom edge */
const PROP_SLOTS = {
  classroom: 196,   /* the desks end at y193, so the floor in front of them is clear */
  shop: 194,        /* the counter is the whole floor from y150; the objects stand in front of it */
  office: 198,      /* desk 30-180, plant 26-54, the window is above */
  home: 194,        /* the table is centred from y150; the pair stands in front of its leg */
  street: 196,      /* the pavement: a bag set down here rests on the ground beside the figure */
  hospital: 198,    /* bed 22-172, the ward's own drip stand at 178-196, curtain from 226 */
  airport: 196,     /* the gate desk is 0-140 from y146, the window above */
  restaurant: 194   /* the table is centred from y166 */
};

/* The unit's stage dressing: accent + objects, derived from the unit id alone so it is the same on
   every load and needs no lesson file to change. */
export function unitStage(unitId) {
  const id = String(unitId || '');
  const m = /^(w\d+)(u\d+)$/.exec(id);
  const week = m ? m[1] : '';
  const unitNo = m ? Number(m[2].slice(1)) : 1;
  const props = WEEK_PROPS[week] || [];
  const tone = UNIT_TONES[(Math.max(1, unitNo) - 1) % UNIT_TONES.length] || TONE_FALLBACK;
  return { tone, props };
}

const BACKGROUNDS = {
  classroom: (g) => { board(g); windowPane(g); desk(g, 24, 150); desk(g, 252, 150); plant(g, 356, 210); },
  hospital: (g) => { ward(g); plant(g, 60, 226); },
  airport: (g) => { gate(g); plant(g, 356, 226); },
  restaurant: (g) => { dining(g); plant(g, 60, 226); },
  shop: (g) => { counter(g); shelf(g); },
  office: (g) => { deskOffice(g); windowPane(g, 246); plant(g, 40, 200); },
  home: (g) => { cafe(g); },
  street: (g) => { houses(g); }
};

/* --- people: a head, a shirt and a mouth that moves only while that person is speaking ------ */

const LOOKS = {
  hana: { skin: '#e8bf9a', shade: '#d5a67f', hair: '#3b2a20', shirt: '#0c6b60', style: 'long' },
  omar: { skin: '#d9a878', shade: '#c4925f', hair: '#241a13', shirt: '#3a5f8a', style: 'short' },
  nadia: { skin: '#e2b48f', shade: '#cd9c73', hair: '#2a1d16', shirt: '#9c4a5a', style: 'bun' },
  mona: { skin: '#e6bd97', shade: '#d2a679', hair: '#3a2a1e', shirt: '#5b7a4a', style: 'long' }
};

function hairPath(style, hair) {
  if (style === 'bun') {
    return [svg('path', { d: 'M-34 122q2-40 34-40t34 40q-10-22-34-22t-34 22z', fill: hair }),
      svg('circle', { cx: 0, cy: 84, r: 11, fill: hair })];
  }
  if (style === 'long') {
    return [svg('path', { d: 'M-35 126q0-46 35-46t35 46q-6-24-35-24t-35 24z', fill: hair }),
      svg('path', { d: 'M-35 120q-6 30 0 52 8-4 10-30z', fill: hair }),
      svg('path', { d: 'M35 120q6 30 0 52-8-4-10-30z', fill: hair })];
  }
  return [svg('path', { d: 'M-33 120q3-38 33-38t33 38q-12-20-33-20t-33 20z', fill: hair })];
}

function mouthPath(open, smile) {
  const w = 7 + open * 0.5;
  const h = 1 + open * 1.15;
  if (open <= 0) return `M${-w} 0q${w} ${smile ? 3.4 : 1.4} ${w * 2} 0`;
  return `M${-w} 0q${w} ${h * 2} ${w * 2} 0q${-w} ${-h * 0.5} ${-w * 2} 0z`;
}

const ARMS = {
  rest: ['M-38 200q-14 14-12 40', 'M38 200q14 14 12 40'],
  open: ['M-38 198q-22 10-30 30', 'M38 198q22 10 30 30'],
  raise: ['M-38 200q-14 14-12 40', 'M38 196q18-14 30-32'],
  point: ['M-38 200q-14 14-12 40', 'M38 198q26-2 44-6'],
  think: ['M-38 200q-14 14-12 40', 'M38 202q-4 22-22 24']
};

/* A person is a group of shapes that can be re-posed without rebuilding the DOM: the mouth path
   is rewritten from the audio envelope, the brows from the mood, the eyes blink on a timer. */
function person(who, side, opts = {}) {
  const look = LOOKS[who] || LOOKS.omar;
  const x = side === 'left' ? 104 : 286;
  const flip = side === 'left' ? 1 : -1;
  const g = svg('g', { class: 'vid-person' + (opts.speaking ? ' is-speaking' : ''), 'data-who': who, transform: `translate(${x} 0)` });
  const arms = ARMS[opts.gesture] || ARMS.rest;
  arms.forEach((d) => g.appendChild(svg('path', { d, stroke: look.shirt, 'stroke-width': 13, fill: 'none', 'stroke-linecap': 'round' })));
  g.appendChild(svg('path', { d: 'M-40 246q-3-46 14-58 12-9 26-9t26 9q17 12 14 58z', fill: look.shirt }));
  g.appendChild(svg('rect', { x: -9, y: 156, width: 18, height: 24, rx: 6, fill: look.shade }));

  const head = svg('g', { class: 'vid-head-g', transform: `translate(${(opts.headTurn || 0) * flip} 0)` });
  head.appendChild(svg('circle', { cx: 0, cy: 124, r: 33, fill: look.skin }));
  head.appendChild(svg('ellipse', { cx: -33, cy: 128, rx: 5, ry: 7, fill: look.shade }));
  head.appendChild(svg('ellipse', { cx: 33, cy: 128, rx: 5, ry: 7, fill: look.shade }));
  hairPath(look.style, look.hair).forEach((n) => head.appendChild(n));

  const browUp = opts.mood === 'surprise' ? -4 : opts.mood === 'think' ? -2 : 0;
  const browTilt = opts.mood === 'concern' ? 2 : 0;
  head.appendChild(svg('path', { d: `M-19 ${113 + browUp + browTilt}q7-4 14-1`, stroke: look.hair, 'stroke-width': 2.6, fill: 'none', 'stroke-linecap': 'round' }));
  head.appendChild(svg('path', { d: `M5 ${112 + browUp}q7-3 14 1`, stroke: look.hair, 'stroke-width': 2.6, fill: 'none', 'stroke-linecap': 'round' }));

  const eye = (dx) => {
    const eg = svg('g', { class: 'vid-eye', transform: `translate(${dx} 124)` });
    eg.appendChild(svg('ellipse', { class: 'vid-eye-white', cx: 0, cy: 0, rx: 5.2, ry: 4.6, fill: '#ffffff' }));
    eg.appendChild(svg('circle', { cx: 0.9 * flip, cy: 0.4, r: 2.4, fill: '#2b211a' }));
    eg.appendChild(svg('path', { d: 'M-5.4 -3.4q5.4-2.6 10.8 0', stroke: '#2b211a', 'stroke-width': 1.5, fill: 'none' }));
    return eg;
  };
  head.appendChild(eye(-11)); head.appendChild(eye(11));
  head.appendChild(svg('path', { d: 'M0 128q2 6-2 7', stroke: look.shade, 'stroke-width': 2, fill: 'none', 'stroke-linecap': 'round' }));

  const mouth = svg('path', { class: 'vid-mouth', d: mouthPath(0, opts.mood === 'smile'), fill: '#8c3f3f' });
  mouth.setAttribute('transform', 'translate(0 143)');
  head.appendChild(mouth);
  g.appendChild(head);
  g.__mouth = mouth;
  g.__mood = opts.mood || 'neutral';
  return g;
}

/* Blink and idle sway are CSS; the mood changes the brows; only the mouth is per-frame. */
function setMouth(node, level) {
  if (!node || !node.__mouth) return;
  if (node.__level === level) return;
  node.__level = level;
  node.__mouth.setAttribute('d', mouthPath(level, node.__mood === 'smile'));
}

/* --- audio: the shipped clip when the line has one, the device voice otherwise -------------- */

let runToken = 0;
let currentAudio = null;

/* Resolves to 'neural' | 'device' | 'silent' | 'stopped'. */
function speak(text, voice, rate, token, onRefused) {
  return new Promise((resolve) => {
    const done = (kind) => resolve(token === runToken ? kind : 'stopped');
    const src = clipFor(text, voice);
    if (src) {
      const audio = new Audio(src);
      audio.playbackRate = rate;
      currentAudio = audio;
      audio.onended = () => done('neural');
      audio.onerror = () => done('neural');
      audio.play().then(() => {}).catch((err) => {
        if (token !== runToken) return done('stopped');
        /* A rejected play() is usually a pause or a policy block, not a missing recording: try the
           same clip once more, and only then say the device voice is being used. */
        setTimeout(() => {
          if (token !== runToken) return done('stopped');
          audio.play().then(() => {}).catch((err2) => {
            if (token !== runToken) return done('stopped');
            /* The recording exists but the browser refused to start it. That is a policy or a
               device problem, not a missing clip, so it is never papered over with another voice:
               the learner gets a play button and one tap fixes it. */
            console.warn('recorded clip refused', err && err.name, err2 && err2.name, text);
            if (onRefused) { onRefused(); done('refused'); }
            else deviceVoice(text, rate, token).then(done);
          });
        }, 220);
      });
      return;
    }
    deviceVoice(text, rate, token).then(done);
  });
}

function deviceVoice(text, rate, token) {
  return new Promise((resolve) => {
    try {
      if (!window.speechSynthesis) return resolve('silent');
      const u = new SpeechSynthesisUtterance(String(text || ''));
      u.lang = 'en-US';
      u.rate = rate;
      const voices = window.speechSynthesis.getVoices() || [];
      const pick = voices.find((v) => /^en-US/i.test(v.lang)) || voices.find((v) => /^en/i.test(v.lang));
      if (pick) u.voice = pick;
      u.onend = () => resolve(token === runToken ? 'device' : 'stopped');
      u.onerror = () => resolve(token === runToken ? 'device' : 'stopped');
      window.speechSynthesis.speak(u);
      setTimeout(() => resolve(token === runToken ? 'device' : 'stopped'), 1400 + String(text).split(' ').length * 460);
    } catch { resolve('silent'); }
  });
}

/* --- the screen ---------------------------------------------------------------------------- */

export function videoScreen(ctx, params) {
  const videoId = (params && params[0]) || (VIDEOS[0] && VIDEOS[0].id);
  const host = el('div', { class: 'stack vid-host' });
  host.appendChild(el('p', { class: 'card-sub', text: 'بحمّل الدرس…' }));

  loadIndex().then(() => {
    clear(host);
    const meta = videoById(videoId);
    if (!meta) {
      host.appendChild(el('div', { class: 'card stack' }, [
        el('p', { class: 'card-title', text: 'الدرس مش موجود' }),
        el('button', { class: 'btn', onclick: () => ctx.go('#/learn'), text: 'رجّعني لاتعلم' })
      ]));
      return;
    }
    /* Version-stamped lesson URL: the index is fetched network-first, so a content deploy is visible
       on the next open instead of one load later. If the index cannot be reached, the plain URL is
       used and the cached lesson still plays offline. */
    const base = new URL('content/videos/', document.baseURI).href;
    const stamp = fetch(base + 'index.json', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((idx) => (idx && idx[videoId] ? idx[videoId] : null))
      .catch(() => null);
    stamp.then((v) => {
    const url = base + videoId + '.json' + (v ? `?v=${v}` : '');
    fetch(url)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((lesson) => { clear(host); build(host, ctx, lesson, videoId); })
      .catch((err) => {
        console.error('video lesson failed', videoId, err);
        clear(host);
        host.appendChild(el('div', { class: 'card stack' }, [
          el('p', { class: 'card-title', text: 'الدرس مش عارف يفتح' }),
          el('p', { class: 'card-sub', text: 'غالبًا محتاج نت مرة واحدة عشان ينزّل الدرس. جرّب تاني.' }),
          el('button', { class: 'btn', onclick: () => ctx.render(), text: 'جرّب تاني' })
        ]));
      });
    });
  });

  return host;
}

function build(host, ctx, lesson, videoId) {
  const state = ctx.state;
  /* additive keys only: an existing device keeps every other field of b2state.v1 untouched */
  if (!state.videos || typeof state.videos !== 'object') state.videos = {};
  if (!state.mastery || typeof state.mastery !== 'object') state.mastery = {};
  if (!state.objectives || typeof state.objectives !== 'object') state.objectives = {};
  const prefs = state.videos[lesson.videoId] || (state.videos[lesson.videoId] = {});
  const pref = { captions: prefs.captions || lesson.captions || 'en', speed: prefs.speed || 1 };

  const cast = lesson.cast || [];
  const byId = Object.fromEntries(cast.map((c) => [c.id, c]));
  const beats = [];
  lesson.scenes.forEach((scene) => (scene.beats || []).forEach((beat) => beats.push({ scene, beat })));

  let index = 0;
  let playing = false;
  let token = 0;
  let timer = null;
  let mouthRaf = null;
  let blinkTimer = null;
  /* The Arabic gloss is earned at B1 and B2: it appears after the first missed item, or on request.
     At A1 and A2 it is part of the lesson. */
  let arUnlocked = !(lesson.level === 'B1' || lesson.level === 'B2');
  /* The speaking block owns a microphone while it is on screen; it is torn down the moment the
     beat moves on, so nothing keeps recording in the background. */
  let speakingBlock = null;
  const path = [];
  const answered = {};
  /* Scenes that are the road not taken: a branch has one consequence per option, and only the
     chosen one should ever play. Without this the player walked out of the chosen scene and into
     the other consequence, so a learner who chose correctly still saw the wrong-choice scene. */
  const skipScenes = new Set();

  const stage = el('div', { class: 'vid-stage' });
  const captionEn = el('p', { class: 'vid-cap-en', dir: 'ltr', 'aria-live': 'polite' });
  const captionAr = el('p', { class: 'vid-cap-ar' });
  const voiceTag = el('span', { class: 'vid-voice-tag is-hidden', text: '' });
  const captionBox = el('div', { class: 'vid-captions is-hidden', role: 'button', tabindex: '0', 'aria-label': 'اسمع الجملة تاني' }, [voiceTag, captionEn, captionAr]);
  const overlay = el('div', { class: 'vid-overlay is-hidden' });
  const progressBar = el('div', { class: 'vid-progress-bar' });
  const progressTrack = el('div', { class: 'vid-progress-track' }, [progressBar]);
  const counter = el('span', { class: 'vid-count' });
  const stageWrap = el('div', { class: 'vid-frame' }, [stage, overlay]);

  const playBtn = el('button', { class: 'btn btn-primary vid-play', 'aria-label': 'شغّل' });
  const controls = el('div', { class: 'vid-controls' }, [
    el('button', { class: 'btn btn-ghost vid-step', onclick: () => { halt(); if (index > 0) show(index - 1); } }, ['السابق']),
    playBtn,
    el('button', { class: 'btn btn-ghost vid-step', onclick: () => { halt(); show(index); } }, ['أعد']),
    el('button', { class: 'btn btn-ghost vid-step', onclick: () => { halt(); if (index < beats.length - 1) show(nextBeat(index)); } }, ['التالي'])
  ]);

  const capBtn = el('button', { class: 'btn btn-ghost vid-toggle', onclick: () => cycleCaptions() });
  const speedBtn = el('button', { class: 'btn btn-ghost vid-toggle', onclick: () => cycleSpeed() });

  host.appendChild(el('div', { class: 'row row-between vid-head' }, [
    el('div', { class: 'stack', style: 'gap:2px' }, [
      el('p', { class: 'vid-level', text: `${lesson.level} · ${lesson.formatLabel || 'محادثة'}` }),
      el('p', { class: 'vid-title', text: lesson.title })
    ]),
    el('button', { class: 'icon-btn', 'aria-label': 'اقفل الدرس', onclick: () => { stop(); if (speakingBlock) { speakingBlock.destroy(); speakingBlock = null; } ctx.go(`#/unit/${lesson.unitId}`); } }, [icon('close')])
  ]));
  host.appendChild(stageWrap);
  host.appendChild(captionBox);
  host.appendChild(el('div', { class: 'vid-progress' }, [progressTrack, counter]));
  host.appendChild(controls);
  host.appendChild(el('div', { class: 'row vid-toggles' }, [capBtn, speedBtn]));
  host.appendChild(el('p', { class: 'card-sub vid-foot', text: 'الدرس جزء من الوحدة. مفيش هنا درجة ولا مستوى — اللي بيتسجل هو اللي جاوبته بنفسك.' }));

  function paintToggles() {
    capBtn.textContent = pref.captions === 'both' ? 'الترجمة: إنجليزي + عربي'
      : pref.captions === 'off' ? 'الترجمة: مقفولة' : 'الترجمة: إنجليزي';
    speedBtn.textContent = `السرعة: ${pref.speed}×`;
  }
  paintToggles();

  captionBox.addEventListener('click', () => {
    const item = beats[index];
    if (!item || item.beat.type !== 'line') return;
    playing = true;
    show(index);
  });

  function cycleCaptions() {
    pref.captions = pref.captions === 'en' ? 'both' : pref.captions === 'both' ? 'off' : 'en';
    prefs.captions = pref.captions;
    ctx.save();
    paintToggles();
    const item = beats[index];
    renderCaption(item && item.beat.type === 'line' ? item.beat : null, null);
  }

  function cycleSpeed() {
    pref.speed = pref.speed >= 1.15 ? 0.85 : pref.speed >= 1 ? 1.15 : 1;
    prefs.speed = pref.speed;
    ctx.save();
    paintToggles();
  }

  function currentLine() {
    const it = beats[index];
    return it && it.beat.type === 'line' ? it.beat : null;
  }

  function renderCaption(line, kind) {
    /* Never label a line before we know: the tag is empty and hidden until a line has actually
       fallen back to the device voice (the index can still be loading on a first visit). */
    if (kind === 'device') voiceTag.textContent = 'صوت الجهاز';
    voiceTag.classList.toggle('is-hidden', kind !== 'device');
    if (!line || pref.captions === 'off') {
      captionEn.textContent = '';
      captionAr.textContent = '';
      captionBox.classList.add('is-hidden');
      return;
    }
    captionBox.classList.remove('is-hidden');
    captionEn.textContent = line.en || '';
    const showAr = pref.captions === 'both' && arUnlocked;
    captionAr.textContent = showAr ? (line.ar || '') : '';
    captionAr.classList.toggle('is-hidden', !showAr || !line.ar);
  }

  function drawScene(item) {
    const scene = item.scene;
    const beat = item.beat;
    stage.innerHTML = '';
    const root = svg('svg', { viewBox: '0 0 390 260', class: 'vid-svg', role: 'img', 'aria-label': scene.alt || 'مشهد' });
    const cam = svg('g', { class: 'vid-cam' });
    const bg = svg('g', {});
    const stageUnit = unitStage(lesson.unitId);
    (BACKGROUNDS[scene.background] || BACKGROUNDS.classroom)(bg);
    /* the unit's own tone and objects, drawn over the place the scene asked for and behind the
       people, so nothing the learner reads ever changes */
    bg.appendChild(svg('rect', { x: 0, y: 0, width: 390, height: 260, fill: stageUnit.tone, opacity: '0.05' }));
    bg.appendChild(svg('rect', { x: 0, y: 0, width: 390, height: 9, fill: stageUnit.tone, opacity: '0.9' }));
    const floorX = PROP_SLOTS[scene.background] || PROP_SLOTS.home;
    const pair = svg('g', { transform: `translate(${floorX} ${FLOOR})` });
    stageUnit.props.forEach((name, i) => {
      const draw = PROPS[name];
      if (!draw) return;
      /* the two objects stand side by side on the same floor point: the first to its left, the
         second to its right, so a pair reads as one arrangement and neither lands on a figure */
      const g2 = svg('g', { transform: `translate(${i === 0 ? -30 : 27} 0)` });
      draw(g2);
      pair.appendChild(g2);
    });
    bg.appendChild(pair);
    cam.appendChild(bg);
    const speaking = beat.type === 'line' ? beat.speaker : null;
    (scene.cast || []).forEach((id, i) => {
      const c = byId[id] || { id };
      const side = c.side || (i === 0 ? 'left' : 'right');
      const mood = beat.moods && beat.moods[id] ? beat.moods[id] : (id === speaking ? (beat.mood || 'neutral') : 'neutral');
      const gesture = id === speaking ? (beat.gesture || 'raise') : (beat.listenGesture || 'rest');
      cam.appendChild(person(id, side, { speaking: id === speaking, mood, gesture, headTurn: id === speaking ? 0 : 3 }));
    });
    root.appendChild(cam);
    if (scene.note) {
      root.appendChild(svg('text', { x: 195, y: 250, 'text-anchor': 'middle', 'font-size': 11, fill: '#6a6259', text: scene.note }));
    }
    stage.appendChild(root);
    applyCamera(item);
  }

  function applyCamera(item) {
    const cam = stage.querySelector('.vid-cam');
    if (!cam) return;
    const beat = item.beat;
    const who = beat.type === 'line' ? (byId[beat.speaker] || {}) : null;
    const x = who ? (who.side === 'left' ? 104 : 286) : 195;
    const zoom = who ? 1.12 : 1.02;
    cam.style.transformOrigin = `${x}px 152px`;
    cam.style.transform = `scale(${zoom}) translate(${(195 - x) * 0.32}px, ${who ? 2 : 0}px)`;
  }

  /* The mouth follows the recording: the build step stored one digit per 40 ms of audio, and
     audio.currentTime picks the digit. Approximate on purpose, never claimed as lip-sync. */
  function startMouth(beat, my) {
    const node = stage.querySelector(`.vid-person[data-who="${beat.speaker}"]`);
    if (!node) return;
    const env = beat.env || '';
    const started = performance.now();
    const step = () => {
      if (my !== token) { setMouth(node, 0); return; }
      const t = currentAudio ? currentAudio.currentTime : (performance.now() - started) / 1000;
      const level = env ? Number(env[Math.min(env.length - 1, Math.floor(t / 0.04))]) || 0
        : Math.round(4 + 4 * Math.sin(t * 17));
      setMouth(node, level);
      mouthRaf = requestAnimationFrame(step);
    };
    mouthRaf = requestAnimationFrame(step);
  }

  function highlightSpeaker(id) {
    const castIds = (beats[index] && beats[index].scene.cast) || [];
    stage.querySelectorAll('.vid-person').forEach((node, i) => {
      node.classList.toggle('is-speaking', !!id && castIds[i] === id);
    });
  }

  /* The scene answers him: the person he is talking to nods once when a recording lands. */
  function nodSpeaker(id) {
    const castIds = (beats[index] && beats[index].scene.cast) || [];
    stage.querySelectorAll('.vid-person').forEach((node, i) => {
      if (!id || castIds[i] !== id) return;
      node.classList.add('is-nod');
      setTimeout(() => node.classList.remove('is-nod'), 1100);
    });
  }

  function setPlayIcon() {
    clear(playBtn);
    playBtn.appendChild(icon(playing ? 'stop' : 'play'));
    playBtn.appendChild(document.createTextNode(playing ? ' وقف' : ' شغّل'));
  }

  function halt() {
    runToken += 1;
    token = runToken;
    clearTimeout(timer);
    timer = null;
    if (mouthRaf) { cancelAnimationFrame(mouthRaf); mouthRaf = null; }
    stage.querySelectorAll('.vid-person').forEach((n) => setMouth(n, 0));
    if (currentAudio) { try { currentAudio.pause(); currentAudio.currentTime = 0; } catch {} currentAudio = null; }
    try { window.speechSynthesis?.cancel(); } catch {}
    highlightSpeaker(null);
  }

  function stop() {
    playing = false;
    halt();
    setPlayIcon();
  }

  function nextBeat(i) {
    let j = i + 1;
    while (j < beats.length - 1 && skipScenes.has(beats[j].scene.sceneId)) j += 1;
    return j;
  }

  function show(i) {
    halt();
    index = Math.max(0, Math.min(beats.length - 1, i));
    if (skipScenes.has(beats[index].scene.sceneId) && index < beats.length - 1) index = nextBeat(index);
    const item = beats[index];
    const my = token;
    drawScene(item);
    /* "1 / 24" reorders inside an RTL paragraph and reads as the last beat; the Arabic form with the
       word in front cannot misorder even in a screenshot read out of context. */
    counter.textContent = `محطة ${fmt.n(index + 1)} من ${fmt.n(beats.length)}`;
    progressBar.style.width = `${Math.round(((index + 1) / beats.length) * 100)}%`;
    clear(overlay);
    overlay.classList.add('is-hidden');
    stageWrap.classList.remove('is-checkpoint');
    prefs.lastBeat = index;
    prefs.lastAt = Date.now();
    ctx.save();

    if (item.beat.type === 'line') {
      const c = byId[item.beat.speaker] || {};
      renderCaption(item.beat, null);
      if (item.beat.blind) {
        captionEn.textContent = '…';
        captionAr.classList.add('is-hidden');
      }
      if (pref.captions === 'off') prefs.heardFirst = true;
      highlightSpeaker(item.beat.speaker);
      const voice = c.voice || (c.side === 'right' ? 'm' : 'f');
      startMouth(item.beat, my);
      speak(item.beat.en, voice, pref.speed, my, () => {
        if (my !== token) return;
        voiceTag.textContent = 'اضغط على الجملة عشان تسمعها';
        voiceTag.classList.remove('is-hidden');
      }).then((kind) => {
        if (my !== token) return;
        if (kind === 'device') { voiceTag.textContent = 'صوت الجهاز'; voiceTag.classList.remove('is-hidden'); }
        if (kind === 'silent') { voiceTag.textContent = 'مفيش صوت على الجهاز — اقرأ الجملة'; voiceTag.classList.remove('is-hidden'); }
        highlightSpeaker(null);
        if (item.beat.blind) renderCaption(item.beat, kind);
        if (playing) timer = setTimeout(() => { if (playing && my === token) show(nextBeat(index)); }, item.beat.blind ? 1100 : 520);
      });
      setPlayIcon();
      return;
    }

    if (item.beat.type === 'text') {
      renderCaption(null, null);
      overlay.classList.remove('is-hidden');
      overlay.appendChild(el('div', { class: 'vid-text-beat' }, [
        el('p', { class: 'vid-beat-ar', text: item.beat.ar }),
        item.beat.en ? el('p', { class: 'vid-beat-en', dir: 'ltr', text: item.beat.en }) : null
      ]));
      const seconds = Number(item.beat.seconds) || 4;
      if (playing) timer = setTimeout(() => { if (playing && my === token) show(nextBeat(index)); }, seconds * 1000);
      setPlayIcon();
      return;
    }

    if (item.beat.type === 'slow') {
      const prev = beats.slice(0, index).reverse().find((b) => b.beat.type === 'line');
      if (!prev) { if (playing) timer = setTimeout(() => show(index + 1), 800); return; }
      const c = byId[prev.beat.speaker] || {};
      renderCaption(prev.beat, null);
      highlightSpeaker(prev.beat.speaker);
      if (item.beat.note) {
        overlay.classList.remove('is-hidden');
        overlay.appendChild(el('p', { class: 'vid-slow-note', text: item.beat.note }));
      }
      speak(prev.beat.en, c.voice || (c.side === 'right' ? 'm' : 'f'), 0.8, my).then((kind) => {
        if (my !== token) return;
        highlightSpeaker(null);
        if (playing) timer = setTimeout(() => { if (playing && my === token) show(index + 1); }, 900);
      });
      setPlayIcon();
      return;
    }

    if (item.beat.type === 'branch') {
      renderCaption(null, null);
      playing = false;
      setPlayIcon();
      openBranch(item.beat);
      return;
    }

    if (item.beat.type === 'checkpoint') {
      renderCaption(null, null);
      playing = false;
      setPlayIcon();
      openCheckpoint(item.beat);
    }
  }

  function togglePlay() {
    if (playing) { stop(); return; }
    const item = beats[index];
    if (item && item.beat.type === 'checkpoint' && !answered[item.beat.checkpointId]) {
      openCheckpoint(item.beat);
      return;
    }
    playing = true;
    show(index);
  }
  playBtn.addEventListener('click', togglePlay);

  /* --- checkpoints ------------------------------------------------------------------------ */

  function openCheckpoint(cp) {
    if (speakingBlock) { speakingBlock.destroy(); speakingBlock = null; }
    clear(overlay);
    stageWrap.classList.add('is-checkpoint');
    overlay.classList.remove('is-hidden');
    const card = el('div', { class: 'vid-cp' });
    card.appendChild(el('p', { class: 'vid-cp-kicker', text: cp.kicker || 'وقفة' }));
    card.appendChild(el('p', { class: 'vid-cp-prompt', text: cp.prompt }));
    if (cp.audioPrompt) {
      card.appendChild(el('button', {
        class: 'btn vid-cp-audio',
        onclick: () => {
          halt();
          const c = byId[cp.audioSpeaker] || {};
          speak(cp.audioPrompt, c.voice || 'f', pref.speed, token).then(() => {});
        }
      }, [icon('speaker'), ' اسمع']));
    }

    const feedback = el('div', { class: 'vid-cp-feedback' });
    let answerRow = null;
    let attempts = 0;
    let locked = false;

    const record = (ok, assisted, category) => {
      answered[cp.checkpointId] = { ok, assisted, attempts, category: category || null };
      if (ok && !assisted) {
        (cp.masteryTargets || []).forEach((id) => {
          const m = state.mastery[id] || { recognition: null, production: null, retention: null };
          if (cp.evidence === 'production') m.production = 'pass';
          else if (m.production !== 'pass') m.recognition = 'pass';
          m.at = Date.now();
          m.videoId = videoId;
          state.mastery[id] = m;
        });
      }
      /* The transfer item hands its objectives to the same +1/+3/+7 queue the units use, so the skill
         comes back on its own. Only an unassisted correct answer does this, and it never marks
         retention: that stays reserved for a later retrieval. */
      if (ok && !assisted && cp.transfer) {
        const today = todayNumber();
        (cp.masteryTargets || []).forEach((id) => {
          if (!state.objectives[id]) {
            state.objectives[id] = { offsets: [1, 3, 7], step: 0, nextDueDay: today + 1, at: Date.now(), unitId: lesson.unitId, from: 'video' };
          }
        });
        prefs.transferPassed = Date.now();
      }
      prefs.checkpoints = prefs.checkpoints || {};
      prefs.checkpoints[cp.checkpointId] = { ok, assisted, attempts, category: category || null, at: Date.now() };
      ctx.save();
    };

    const advance = () => {
      if (speakingBlock) { speakingBlock.destroy(); speakingBlock = null; }
      overlay.classList.add('is-hidden');
      if (index < beats.length - 1) { playing = true; show(nextBeat(index)); } else finishLesson();
    };

    const grade = (value) => {
      if (locked) return;
      attempts += 1;
      const answers = [].concat(cp.correctAnswers || [], cp.acceptedVariants || []);
      /* A tapped option is compared as a label. classify() normalises to latin letters, which is
         right for typed English and wrong for an Arabic option, so it is never used for options. */
      const isOption = Array.isArray(cp.options) && cp.options.length > 0;
      const result = isOption
        ? { ok: String(value).trim() === String((cp.correctAnswers || [])[0] || '').trim(), category: 'meaning' }
        : classify(value, answers, cp.errorCategories || []);
      clear(feedback);
      if (result.ok) {
        locked = true;
        feedback.appendChild(el('p', { class: 'pill good', text: (cp.feedback && cp.feedback.correct) || 'صح.' }));
        record(true, false, null);
        /* Speaking practice: say the line yourself, then hear it beside the model. Optional by
           design, so a lesson without a mic, or a learner who skips it, still finishes the beat. */
        /* Once the answer is in, the input has done its job: retiring it leaves room for the
           speaking block inside the same card instead of pushing it below the fold. */
        if (answerRow) { answerRow.remove(); answerRow = null; }
        if (cp.speak && cp.speak.model) {
          const modelVoice = cp.speak.voice || 'f';
          speakingBlock = mountSpeaking(card, {
            model: cp.speak.model,
            voice: modelVoice,
            introSeen: !!prefs.speakingIntroSeen,
            el, icon,
            onIntroSeen: () => { prefs.speakingIntroSeen = true; ctx.save(); },
            onPlayModel: () => {
              const speaker = (cp.speak && cp.speak.speaker) || null;
              highlightSpeaker(speaker);
              speak(cp.speak.model, modelVoice, pref.speed, token).then(() => highlightSpeaker(null));
            },
            onSpoke: (ms) => {
              const speaker = (cp.speak && cp.speak.speaker) || null;
              nodSpeaker(speaker);
              prefs.speaking = prefs.speaking || {};
              const row = prefs.speaking[videoId] || { count: 0, lastMs: 0, at: 0 };
              row.count += 1;
              row.lastMs = ms;
              row.at = Date.now();
              prefs.speaking[videoId] = row;
              ctx.save();
              toast('سمعتك. اسمعها جانب الجملة الأصلية.');
            }
          });
          card.classList.add('has-speak');
          if (speakingBlock.node && speakingBlock.node.scrollIntoView) {
            speakingBlock.node.scrollIntoView({ block: 'nearest' });
          }
        }
        card.appendChild(el('button', { class: 'btn btn-primary btn-block', onclick: advance }, ['كمّل']));
        return;
      }
      if (attempts === 1) {
        if (!arUnlocked) { arUnlocked = true; renderCaption(currentLine(), null); }
        feedback.appendChild(el('p', { class: 'pill', text: (cp.hints && cp.hints[0]) || 'قربت. جرّب تاني قبل ما أوريك الحل.' }));
        return;
      }
      locked = true;
      feedback.appendChild(el('p', { class: 'pill', text: 'الصح: ' + ((cp.correctAnswers || [])[0] || '') }));
      const why = (cp.feedback && cp.feedback.wrongCategory && cp.feedback.wrongCategory[result.category]) || '';
      if (why) feedback.appendChild(el('p', { class: 'card-sub', text: why }));
      if (cp.feedback && cp.feedback.rule) feedback.appendChild(el('p', { class: 'card-sub', text: cp.feedback.rule }));
      record(false, true, result.category);
      card.appendChild(el('button', { class: 'btn btn-primary btn-block', onclick: advance }, ['كمّل']));
    };

    if (Array.isArray(cp.options) && cp.options.length) {
      const grid = el('div', { class: 'answer-grid' });
      cp.options.forEach((opt) => {
        grid.appendChild(el('button', {
          class: 'answer', dir: 'auto', text: opt,
          onclick: () => { if (!locked) grade(opt); }
        }));
      });
      card.appendChild(grid);
    } else {
      const input = el('input', { class: 'vid-cp-input', dir: 'ltr', type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: 'اكتب بالإنجليزي…' });
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') grade(input.value); });
      answerRow = el('div', { class: 'vid-cp-answer' }, [input, el('button', { class: 'btn btn-primary btn-block', onclick: () => grade(input.value) }, ['تأكيد'])]);
      card.appendChild(answerRow);
    }
    card.appendChild(feedback);
    overlay.appendChild(card);
  }

  /* A branch is a choice the conversation reacts to: each option leads to a different scene and
     comes back together afterwards. Authored, not generated. */
  function openBranch(b) {
    clear(overlay);
    stageWrap.classList.add('is-checkpoint');
    overlay.classList.remove('is-hidden');
    const card = el('div', { class: 'vid-cp' });
    card.appendChild(el('p', { class: 'vid-cp-kicker', text: b.kicker || 'اختار' }));
    card.appendChild(el('p', { class: 'vid-cp-prompt', text: b.prompt }));
    (b.options || []).forEach((opt) => {
      card.appendChild(el('button', {
        class: 'answer', dir: 'auto', text: opt.label,
        onclick: () => {
          path.push(opt.label);
          prefs.path = path;
          prefs.branches = prefs.branches || {};
          prefs.branches[b.branchId] = opt.label;
          ctx.save();
          /* Any number of options. Every consequence scene that belongs to an option this learner
             did not pick is skipped, and the chosen one is cleared of any skip so it plays once.
             The chosen scene is looked up after the branch, so a stray earlier scene with the same
             id can never send him backwards. */
          const branchAt = index;
          (b.options || []).forEach((o) => {
            if (!o.goto) return;
            if (o.goto === opt.goto) skipScenes.delete(o.goto);
            else skipScenes.add(o.goto);
          });
          let target = -1;
          for (let i = branchAt + 1; i < beats.length; i += 1) {
            if (beats[i].scene.sceneId === opt.goto) { target = i; break; }
          }
          if (opt.why) toast(opt.why);
          if (target >= 0) { playing = true; show(target); }
          else { playing = true; show(nextBeat(branchAt)); }
        }
      }));
    });
    overlay.appendChild(card);
  }

  /* --- the end ---------------------------------------------------------------------------- */

  function finishLesson() {
    stop();
    const done = Object.values(answered);
    const ok = done.filter((d) => d.ok).length;
    prefs.runs = (prefs.runs || 0) + 1;
    prefs.lastAt = Date.now();
    prefs.lastBeat = 0;
    ctx.save();
    clear(overlay);
    stageWrap.classList.add('is-checkpoint');
    overlay.classList.remove('is-hidden');
    overlay.appendChild(el('div', { class: 'vid-cp' }, [
      el('p', { class: 'vid-cp-kicker', text: 'خلص الدرس' }),
      el('p', { class: 'vid-cp-prompt', text: `${fmt.n(ok)} من ${fmt.n(done.length)} صح من أول مرة.` }),
      el('p', { class: 'card-sub', text: 'ده مش امتحان ومش مستوى. الوحدة هي اللي هتسألك تاني وتقرر إذا كانت الأهداف دي اتقنت.' }),
      el('button', { class: 'btn btn-primary btn-block', onclick: () => ctx.go(`#/unit/${lesson.unitId}`) }, ['كمّل الوحدة']),
      el('button', { class: 'btn btn-block', onclick: () => { Object.keys(answered).forEach((k) => delete answered[k]); show(0); } }, ['أعد الدرس'])
    ]));
  }

  blinkTimer = setInterval(() => {
    const people = stage.querySelectorAll('.vid-person');
    if (!people.length) return;
    const node = people[Math.floor(Math.random() * people.length)];
    node.classList.add('is-blinking');
    setTimeout(() => node.classList.remove('is-blinking'), 140);
  }, 2600);
  window.addEventListener('hashchange', () => {
    clearInterval(blinkTimer);
    stop();
    if (speakingBlock) { speakingBlock.destroy(); speakingBlock = null; }
  }, { once: true });

  const resumeAt = Number(prefs.lastBeat) || 0;
  if (resumeAt > 0 && resumeAt < beats.length - 1) {
    show(resumeAt);
    toast('رجّعتك للمكان اللي وقفت عنده');
  } else {
    show(0);
  }
  setPlayIcon();

}
