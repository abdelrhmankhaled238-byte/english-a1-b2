/* ظبط خطتك: the five questions the old app asked, in the same shape. What it stores is not
   decoration: the minutes decide how much of the day's plan is shown, and the weak skills
   pull their own exercise to the front. */
import { el, clear, toast, fmt } from '../ui.js';

const SKILLS = [
  { id: 'vocab', ar: 'المفردات' },
  { id: 'grammar', ar: 'القواعد' },
  { id: 'listening', ar: 'الاستماع' },
  { id: 'speaking', ar: 'الكلام' },
  { id: 'reading', ar: 'القراءة' },
  { id: 'writing', ar: 'الكتابة' }
];
const MINS = [5, 10, 15, 20, 30];
const WHEN = [
  { id: 'morning', ar: 'الصبح' },
  { id: 'noon', ar: 'وسط اليوم' },
  { id: 'night', ar: 'بالليل' }
];

const list = (ctx, key, fallback) => (ctx.extra && Array.isArray(ctx.extra[key]) && ctx.extra[key].length ? ctx.extra[key] : fallback);

export function onboardScreen(ctx) {
  const onb = ctx.state.onb && typeof ctx.state.onb === 'object' ? ctx.state.onb : (ctx.state.onb = {});
  const picks = {
    goal: onb.goal || '',
    mins: Number(onb.mins) || 15,
    weak: Array.isArray(onb.weak) ? onb.weak.slice() : [],
    when: onb.when || '',
    interests: Array.isArray(onb.interests) ? onb.interests.slice() : []
  };
  let step = 0;

  const host = el('div', { class: 'stack' });
  host.appendChild(el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start; text-align:right; width:100%; padding: 0', onclick: () => ctx.go('#/today') }, ['← رجوع']));
  const head = el('div', { class: 'stack' });
  const body = el('div', { class: 'stack' });
  host.appendChild(head);
  host.appendChild(body);

  const save = () => {
    Object.assign(onb, {
      goal: picks.goal, mins: picks.mins, weak: picks.weak, when: picks.when, interests: picks.interests, done: true
    });
    ctx.save();
    toast('خطتك اتظبطت. خطة النهارده بقت على وقتك.');
    ctx.go('#/today');
  };

  const chips = (items, isOn, pick) => {
    const wrap = el('div', { class: 'row', style: 'flex-wrap: wrap; gap: var(--s2)' });
    items.forEach((item) => {
      const on = isOn(item.id);
      wrap.appendChild(el('button', {
        class: 'pill' + (on ? ' good' : ''),
        style: 'padding: 10px 14px; font-size: var(--fs-small)',
        'aria-pressed': on ? 'true' : 'false',
        onclick: () => { pick(item.id); draw(); }
      }, [item.ar]));
    });
    return wrap;
  };

  const steps = () => {
    const goals = list(ctx, 'GOALS', [{ id: 'daily', ar: 'الكلام اليومي' }]);
    const interests = list(ctx, 'INTERESTS', [{ id: 'tech', ar: 'موبايلات وتكنولوجيا' }]);
    return [
      { t: 'إنت عايز الإنجليزي ليه؟', s: 'اختار هدف واحد أساسي. ده اللي بيحدد ترتيب الأولويات.', body: chips(goals, (id) => picks.goal === id, (id) => { picks.goal = id; }) },
      { t: 'عندك كام دقيقة في اليوم؟', s: 'المهمة بتتظبط على وقتك، والباقي يفضل متاح لو حبيت.', body: chips(MINS.map((m) => ({ id: m, ar: `${fmt.n(m)} دقيقة` })), (id) => picks.mins === id, (id) => { picks.mins = id; }) },
      { t: 'إيه أصعب حاجة عندك؟', s: 'تقدر تختار أكتر من واحدة. التمارين هتترتب على أساسها.', body: chips(SKILLS, (id) => picks.weak.includes(id), (id) => { picks.weak = picks.weak.includes(id) ? picks.weak.filter((x) => x !== id) : [...picks.weak, id]; }) },
      { t: 'بتحب تتعلم إمتى؟', s: 'ده بس عشان تعرف تنظم وقتك، ومش بيتحكم في حاجة تانية.', body: chips(WHEN, (id) => picks.when === id, (id) => { picks.when = id; }) },
      { t: 'إيه اللي بتحبه؟', s: 'اختياري، بيساعدني أرشحلك قصص ومشاهد على مزاجك.', body: chips(interests, (id) => picks.interests.includes(id), (id) => { picks.interests = picks.interests.includes(id) ? picks.interests.filter((x) => x !== id) : [...picks.interests, id]; }) }
    ];
  };

  const draw = () => {
    const all = steps();
    const s = all[step];
    clear(head);
    clear(body);
    head.appendChild(el('p', { class: 'screen-title', text: 'ظبط خطتك' }));
    head.appendChild(el('p', { class: 'screen-sub', text: `${fmt.n(step + 1)} من ${fmt.n(all.length)}` }));
    const actions = el('div', { class: 'row', style: 'gap: var(--s2); margin-top: var(--s3)' });
    if (step > 0) actions.appendChild(el('button', { class: 'btn', onclick: () => { step -= 1; draw(); } }, ['اللي قبله']));
    actions.appendChild(step < all.length - 1
      ? el('button', { class: 'btn btn-primary', onclick: () => { step += 1; draw(); } }, ['التالي'])
      : el('button', { class: 'btn btn-primary', onclick: save }, ['خلاص، ابدأ']));
    body.appendChild(el('div', { class: 'card stack' }, [
      el('p', { class: 'card-title', text: s.t }),
      el('p', { class: 'card-sub', text: s.s }),
      s.body,
      actions,
      el('button', { class: 'btn btn-ghost btn-block', onclick: save }, ['عدّي الأسئلة وابدأ زي ما أنا'])
    ]));
  };
  draw();
  return host;
}
