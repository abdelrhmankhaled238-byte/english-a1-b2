/* Abilities and achievements, ported from the old engine to the data this app keeps.
   Everything here is a threshold over work he actually did: finished tasks by kind, words at
   mastery, mistakes he cleared, conversations he ran, and checkpoint scores. Nothing is
   awarded for opening a screen. */
import { status } from './srs.js';
import { skillStats, lastDays } from './stats.js';

const SKILL_OF = { words: 'vocab', exercise: 'vocab', grammar: 'grammar', lesson: 'grammar', listen: 'listening', speak: 'speaking', reading: 'reading', writing: 'writing', order: 'grammar', weekreview: 'vocab' };

/* every finished task, indexed by kind and by week+kind, from the done keys (w1d3:listen) */
export function taskIndex(state) {
  const byKind = {};
  const byWeekKind = {};
  Object.keys((state.progress && state.progress.done) || {}).forEach((key) => {
    const m = /^w(\d+)d(\d+):(.+)$/.exec(key);
    if (!m) return;
    const week = Number(m[1]);
    const kind = m[3];
    byKind[kind] = (byKind[kind] || 0) + 1;
    const wk = `${week}:${kind}`;
    byWeekKind[wk] = (byWeekKind[wk] || 0) + 1;
  });
  return { byKind, byWeekKind };
}

export function masteredCount(state) {
  return Object.values(state.srs || {}).filter((rec) => status(rec) === 'mastered').length;
}

const realCount = (state, prefix) => Object.keys(state.real || {}).filter((id) => id.startsWith(prefix) && state.real[id]).length;
const checkpointPassed = (state, id) => {
  const row = (state.checkpointTests || {})[id];
  return !!row && Number.isFinite(row.best) && row.best >= 70;
};

export function bestStreak(state) {
  const keys = Object.keys(state.days || {}).filter((k) => state.days[k] > 0).sort();
  let best = 0;
  let run = 0;
  let prev = null;
  keys.forEach((key) => {
    const [y, m, d] = key.split('-').map(Number);
    const num = Math.floor(Date.UTC(y, m - 1, d) / 86400000);
    run = prev !== null && num - prev === 1 ? run + 1 : 1;
    prev = num;
    if (run > best) best = run;
  });
  return best;
}

export function abilities(state) {
  const { byKind, byWeekKind } = taskIndex(state);
  const any = (kind, n) => (byKind[kind] || 0) >= n;
  const ck = (week, kind, n) => (byWeekKind[`${week}:${kind}`] || 0) >= n;
  const mastered = masteredCount(state);
  const fixed = Number(state.fixedMistakes) || 0;
  const conv = realCount(state, 'sc-');
  const mis = realCount(state, 'm-');
  const L = (id, ar, cefr, skill, checks) => {
    const have = checks.filter((c) => c.ok).length;
    return { id, ar, cefr, skill, checks, have, status: have === 0 ? 'not' : have < checks.length ? 'prog' : 'done' };
  };
  return [
    L('a1', 'أعرّف بنفسي وأقول اسمي وشغلي', 'A1', 'speaking', [
      { ok: any('words', 2), ar: 'خلصت كلمات يومين' },
      { ok: any('speak', 2), ar: 'نطقت جمل بصوت عالي مرتين' }
    ]),
    L('a2', 'أسأل وأجاوب عن العيلة والأرقام والوقت', 'A1', 'vocab', [
      { ok: ck(1, 'exercise', 2), ar: 'تمرين كلمات الأسبوع ١ مرتين' },
      { ok: ck(2, 'exercise', 2), ar: 'تمرين كلمات الأسبوع ٢ مرتين' }
    ]),
    L('a3', 'أوصف بيتي ومدينتي', 'A1', 'writing', [
      { ok: ck(3, 'grammar', 2), ar: 'تمارين قواعد الأسبوع ٣ مرتين' },
      { ok: any('writing', 1), ar: 'مهمة كتابة واحدة' }
    ]),
    L('a4', 'أطلب أكل ومشروب في مطعم', 'A1', 'speaking', [
      { ok: !!state.real && !!state.real['sc-rest'], ar: 'خلصت محادثة المطعم' },
      { ok: !!state.real && !!state.real['m-order'], ar: 'عملت مهمة الطلب الحقيقية' }
    ]),
    L('a5', 'أفهم محادثة قصيرة وأجاوب عليها', 'A2', 'listening', [
      { ok: any('listen', 4), ar: '٤ تمارين استماع' },
      { ok: any('reading', 2), ar: 'قراءتين بأسئلة فهم' }
    ]),
    L('a6', 'أكتب رسالة قصيرة بالإنجليزي', 'A2', 'writing', [
      { ok: any('writing', 3), ar: '٣ مهام كتابة' },
      { ok: mis >= 3, ar: '٣ مهام واقعية' }
    ]),
    L('a7', 'أتكلم عن اللي عملته امبارح (الماضي)', 'A2', 'grammar', [
      { ok: ck(7, 'grammar', 2), ar: 'تمارين قواعد الأسبوع ٧ مرتين' },
      { ok: any('order', 4), ar: '٤ تمارين ترتيب جمل' }
    ]),
    L('a8', 'أتعامل في المطار والفندق', 'A2', 'speaking', [
      { ok: !!state.real && !!state.real['sc-hotel'], ar: 'خلصت محادثة الفندق' },
      { ok: mis >= 5, ar: '٥ مهام واقعية' }
    ]),
    L('a9', 'أستخدم المضارع التام في الكلام', 'B1', 'grammar', [
      { ok: ck(6, 'grammar', 2), ar: 'تمارين قواعد الأسبوع ٦ مرتين' },
      { ok: checkpointPassed(state, 'cp-b1'), ar: 'اختبار B1 بـ ٧٠٪ أو أكتر' }
    ]),
    L('a10', 'أقرأ نص أو خبر وألخصه', 'B1', 'reading', [
      { ok: any('reading', 4), ar: '٤ قراءات' },
      { ok: any('writing', 4), ar: '٤ مهام كتابة' }
    ]),
    L('a11', 'أعمل مقابلة شغل وأجاوب عن خبرتي', 'B1', 'speaking', [
      { ok: !!state.real && !!state.real['sc-interview'], ar: 'خلصت محادثة المقابلة' },
      { ok: mis >= 8, ar: '٨ مهام واقعية' }
    ]),
    L('a12', 'أعبر عن رأيي وأدّي سبب ومثال', 'B1', 'writing', [
      { ok: any('writing', 6), ar: '٦ مهام كتابة' },
      { ok: ck(9, 'writing', 1) || any('writing', 8), ar: 'كتابة في الأسبوع ٩ أو ٨ مهام' }
    ]),
    L('a13', 'أفهم فيديو أو مسلسل من غير ترجمة عربي', 'B1', 'listening', [
      { ok: any('listen', 10), ar: '١٠ تمارين استماع' },
      { ok: mis >= 10, ar: '١٠ مهام واقعية' }
    ]),
    L('a14', 'أتكلم دقيقتين من غير ما أقف', 'B1', 'speaking', [
      { ok: any('speak', 8), ar: '٨ تمارين نطق وكلام' },
      { ok: any('weekreview', 4), ar: '٤ مراجعات أسبوع' }
    ]),
    L('a15', 'أنطق الأصوات الصعبة بوضوح (p/b و v/f و th)', 'A1', 'speaking', [
      { ok: any('speak', 4), ar: '٤ تمارين نطق' },
      { ok: any('listen', 2), ar: 'تمرينان استماع' }
    ]),
    L('a16', `أتقنت ${mastered} كلمة على الأقل بالمراجعة المتباعدة`, 'A2', 'vocab', [
      { ok: mastered >= 50, ar: '٥٠ كلمة وصلت لمرحلة الإتقان' },
      { ok: any('exercise', 6), ar: '٦ تمارين كلمات' }
    ]),
    L('a17', 'أصحح غلطاتي القديمة لوحدي', 'A2', 'grammar', [
      { ok: fixed >= 5, ar: '٥ غلطات صححتها' },
      { ok: any('grammar', 6), ar: '٦ تمارين قواعد' }
    ])
  ];
}

export const ABILITY_AR = { not: 'لسه مبدأناهاش', prog: 'شغالين عليها', done: 'أتقنتها' };

export function achievements(state) {
  const { byKind } = taskIndex(state);
  const any = (kind) => byKind[kind] || 0;
  const mastered = masteredCount(state);
  const fixed = Number(state.fixedMistakes) || 0;
  const conv = realCount(state, 'sc-');
  const streak = bestStreak(state);
  const passed = ['cp-a2', 'cp-b1', 'final-b2'].filter((id) => checkpointPassed(state, id)).length;
  const A = (id, ar, hint, have, need) => ({ id, ar, hint, have: Math.min(have, need), need, got: have >= need });
  return [
    A('first', 'أول مهمة خلصتها', 'خلّص أي مهمة في الخطة', any('words') + any('exercise') > 0 ? 1 : 0, 1),
    A('first-lesson', 'أول درس', 'خلّص درس واحد', any('lesson'), 1),
    A('first-conv', 'أول محادثة إنجليزي', 'خلّص محادثة من المحادثات المكتوبة', conv, 1),
    A('streak7', '٧ أيام ورا بعض', 'اتعلم ٧ أيام متتالية', streak, 7),
    A('streak30', 'شهر كامل', 'ستريك ٣٠ يوم', streak, 30),
    A('words50', '٥٠ كلمة متقنة', 'وصلت لمرحلة الإتقان في ٥٠ كلمة', mastered, 50),
    A('words150', '١٥٠ كلمة متقنة', 'إتقان ١٥٠ كلمة', mastered, 150),
    A('words300', '٣٠٠ كلمة متقنة', 'إتقان ٣٠٠ كلمة (من ٤٨٠ في الخطة)', mastered, 300),
    A('listening', 'بطل استماع', '١٠ تمارين استماع', any('listen'), 10),
    A('speaker', 'واثق في الكلام', '٨ تمارين نطق وكلام', any('speak'), 8),
    A('grammar', 'قواعد محترمة', '١٠ تمارين قواعد', any('grammar'), 10),
    A('writer', 'كاتب', '٥ مهام كتابة', any('writing'), 5),
    A('conqueror', 'فاتح الغلطات', 'صحّح ١٠ غلطات من بنك الغلطات', fixed, 10),
    A('level', 'خلصت مرحلة', 'عدّيت اختبار A2 أو B1 أو B2 بنسبة ٧٠٪', passed, 1),
    A('weektest', 'اختبار أسبوع ناجح', 'عدّيت اختبار أسبوع بـ ٧٠٪', Object.values(state.weekTests || {}).filter((r) => r && r.best >= 70).length, 1)
  ];
}

export function skillName(skill) {
  return { vocab: 'المفردات', grammar: 'القواعد', listening: 'الاستماع', speaking: 'الكلام', reading: 'القراءة', writing: 'الكتابة' }[skill] || skill;
}

/* ---------------- the weekly report ---------------- */
/* The same prose the old app wrote, from the same counters: this week against last week,
   the strongest and weakest skill, and the mistake that repeats. */
export function weeklyReport(state) {
  const week = lastDays(state, 7);
  const prev = lastDaysRange(state, 7, 13);
  const skills = skillStats(state).filter((s) => s.n >= 4);
  const best = [...skills].sort((a, b) => b.acc - a.acc)[0] || null;
  const worst = [...skills].sort((a, b) => a.acc - b.acc)[0] || null;
  const lines = [];
  if (!week.n && !week.x && !week.active) {
    lines.push('الأسبوع ده مفيش مهام متسجلة. ابدأ بمهمة واحدة النهارده وخلاص.');
  } else if (!week.n) {
    /* days that came from the old app carry points and no task counts: say that, do not
       pretend the week was empty */
    lines.push(`الأسبوع ده كنت بتتعلم ${week.active} ${week.active === 1 ? 'يوم' : 'أيام'} وجمعت ${week.x} نقطة. تفاصيل المهام بتتسجل من دلوقتي ورايح.`);
  } else {
    lines.push(`الأسبوع ده خلصت ${week.n} مهمة في ${Math.round(week.t)} دقيقة، وراجعت ${week.v} كلمة.`);
    if (best && best.acc >= 0.7) lines.push(`أحسن مهارة عندك دلوقتي: ${skillName(best.skill)} (${Math.round(best.acc * 100)}% صح).`);
    if (worst && best && worst.skill !== best.skill) lines.push(`أضعف مهارة: ${skillName(worst.skill)} (${Math.round(worst.acc * 100)}% صح)، دي أولوية الأسبوع الجاي.`);
    if (week.x > prev.x && prev.x > 0) lines.push(`ده أفضل من الأسبوع اللي فات (${week.x} نقطة مقابل ${prev.x}).`);
  }
  return { week, prev, best, worst, lines };
}

export function lastDaysRange(state, from, to) {
  const out = { active: 0, v: 0, x: 0, n: 0, t: 0, l: 0, s: 0, m: 0 };
  const log = state.log || {};
  for (let i = from; i <= to; i += 1) {
    const key = dateKeyOf(Date.now() - i * 86400000);
    const row = log[key];
    if (!row) continue;
    out.active += 1;
    Object.keys(out).forEach((k) => { if (k !== 'active') out[k] += Number(row[k]) || 0; });
  }
  return out;
}

function dateKeyOf(now) {
  const d = new Date(now);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/* XP level: one level every 200 points, and the progress toward the next */
export function appLevel(state) {
  const xp = Number(state.xp) || 0;
  const size = 200;
  return { level: Math.floor(xp / size) + 1, into: xp % size, size };
}

export function totalMinutes(state) {
  return Object.values(state.log || {}).reduce((sum, row) => sum + (Number(row && row.t) || 0), 0);
}

/* the 28-day grid, newest last */
export function grid28(state) {
  const out = [];
  const log = state.log || {};
  for (let i = 27; i >= 0; i -= 1) {
    const key = dateKeyOf(Date.now() - i * 86400000);
    const row = log[key];
    out.push({ key, on: !!row, xp: row ? Number(row.x) || 0 : 0 });
  }
  return out;
}
