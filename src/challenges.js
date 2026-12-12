/* التحديات and the three "ليه النهارده كده" lines, ported from the old engine to the counters
   this app writes: today's log row, the last seven and thirty days, the scheduler counts and
   the weeks he has actually finished. Each one is a number he can see, not a badge. */
import { status } from './srs.js';
import { skillStats, lastDays, dateKey } from './stats.js';
import { tasksFor, dayDone } from './plan.js';
import { skillName } from './milestones.js';

function srsCounts(state) {
  const rows = Object.values(state.srs || {});
  return {
    due: rows.filter((r) => (Number(r.d) || 0) <= Math.floor(Date.now() / 86400000)).length,
    mastered: rows.filter((r) => status(r) === 'mastered').length,
    weak: rows.filter((r) => status(r) === 'weak').length,
    total: rows.length
  };
}

function lastDaysRange(state, from, to) {
  const out = { active: 0, v: 0, x: 0, n: 0, t: 0, l: 0, s: 0, m: 0 };
  const log = state.log || {};
  for (let i = from; i <= to; i += 1) {
    const row = log[dateKey(Date.now() - i * 86400000)];
    if (!row) continue;
    out.active += 1;
    Object.keys(out).forEach((k) => { if (k !== 'active') out[k] += Number(row[k]) || 0; });
  }
  return out;
}

function weeksFinished(state, course) {
  return course.weeks.filter((week) => week.days.every((day) => {
    const { done, total } = dayDone(state, day, course);
    return total > 0 && done === total;
  })).length;
}

export function challenges(state, course) {
  const today = (state.log || {})[dateKey()] || {};
  const week = lastDays(state, 7);
  const month = lastDays(state, 30);
  const counts = srsCounts(state);
  const conv = Object.keys(state.real || {}).filter((id) => id.startsWith('sc-') && state.real[id]).length;
    /* the labels carry Arabic-Indic digits while the ratios are Western; one system everywhere */
  const toWestern = (text) => String(text).replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660));
  const C = (id, ar, have, need, period) => ({ id, ar: toWestern(ar), have: Math.min(have, need), need, done: have >= need, period });
  return [
    C('d1', 'راجع ١٠ كلمات النهارده', today.v || 0, 10, 'day'),
    C('d2', 'صحّح ٣ غلطات من بنك الغلطات', today.m || 0, 3, 'day'),
    C('d3', 'خلّص مهمة استماع واحدة', today.l || 0, 1, 'day'),
    C('w1', 'خلّص ٥ مهام النهارده', today.n || 0, 5, 'day'),
    C('w2', 'اتكلم بصوت عالي النهارده', today.s || 0, 1, 'day'),
    C('k1', 'اتعلم ٥ أيام في الأسبوع ده', week.active, 5, 'week'),
    C('k2', 'راجع ٢٠ كلمة ضعيفة الأسبوع ده', week.v, 20, 'week'),
    C('k3', 'خلّص أسبوع كامل من الخطة', weeksFinished(state, course), 1, 'week'),
    C('m1', 'إتقان ٥٠ كلمة', counts.mastered, 50, 'month'),
    C('m2', 'خلّص ٣ محادثات', conv, 3, 'month'),
    C('m3', 'اتعلم ١٥ يوم في الشهر', month.active, 15, 'month')
  ];
}

/* three lines at most, each backed by a counter, in the old app's own wording */
export function recommendations(state, course) {
  const out = [];
  const counts = srsCounts(state);
  if (counts.due > 0) out.push(`عندك ${counts.due} كلمة مستحقة مراجعة النهارده، والمراجعة قبل الجديد بتحافظ على اللي اتعلمته.`);
  const skills = skillStats(state).filter((s) => s.n >= 6);
  const worst = [...skills].sort((a, b) => a.acc - b.acc)[0];
  if (worst && worst.acc < 0.75) out.push(`${skillName(worst.skill)} أضعف مهارة عندك (${Math.round(worst.acc * 100)}% صح من ${worst.n} إجابة)، فابدأ بيها النهارده.`);
  const mistakes = (state.mistakes || []).filter((m) => m && typeof m === 'object');
  if (mistakes.length >= 2) out.push(`عندك ${mistakes.length} غلطة في بنك الغلطات، ومراجعتها بتاخد دقيقتين.`);
  if (counts.mastered >= 20) out.push(`${counts.mastered} كلمة وصلت لمرحلة الإتقان، يعني بتفتكرها بعد تلات أسابيع على الأقل.`);
  if (!out.length) out.push('لسه مفيش بيانات كفاية. خلّص أول يومين وأنا أقولك بالظبط إيه اللي محتاج تركيز.');
  return out.slice(0, 3);
}
