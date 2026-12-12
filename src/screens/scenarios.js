/* The scripted conversations and the real-world missions, from content/extra.json. A scenario
   is written dialogue with three replies per turn and the reason each one is right or wrong;
   a mission is a thing he does outside the app and scores himself on. Both are marked done in
   the old app's own b2real shape, which migration already carries. */
import { el, clear, toast, fmt, icon } from '../ui.js';
import * as audio from '../audio.js';

const voice = (ctx) => ctx.state.voice || 'f';

let cache = null;
async function load(ctx) {
  if (ctx.extra && ctx.extra.SCENARIOS) return ctx.extra;
  if (cache) return cache;
  const res = await fetch('content/extra.json');
  cache = await res.json();
  return cache;
}

const doneOf = (ctx, id) => !!(ctx.state.real && ctx.state.real[id]);

function markReal(ctx, id) {
  ctx.state.real = ctx.state.real || {};
  const fresh = !ctx.state.real[id];
  ctx.state.real[id] = true;
  ctx.save();
  if (fresh) toast('اتسجلت إنك عملتها');
}

/* ---------------- hub lists ---------------- */
export function extraHub(ctx, kind) {
  const host = el('div', { class: 'stack' });
  host.appendChild(el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start', onclick: () => ctx.go('#/learn') }, ['→ اتعلم']));
  const body = el('div', { class: 'stack' });
  host.appendChild(body);
  body.appendChild(el('div', { class: 'card' }, [el('p', { class: 'card-sub', text: 'بحمّل…' })]));

  load(ctx).then((data) => {
    clear(body);
    const isScenario = kind === 'scenarios';
    const list = (isScenario ? data.SCENARIOS : data.MISSIONS) || [];
    body.appendChild(el('div', { class: 'stack' }, [
      el('p', { class: 'screen-title', text: isScenario ? 'محادثات مكتوبة' : 'مهام واقعية' }),
      el('p', { class: 'screen-sub', text: isScenario
        ? 'محادثة كاملة بالرد اللي المفروض تقوله، مش ذكاء اصطناعي: كل رد مكتوب ومعاه تفسيره.'
        : 'حاجات تعملها بره التطبيق، وتقيّم نفسك عليها بصراحة.' })
    ]));
    if (!list.length) {
      body.appendChild(el('div', { class: 'card' }, [el('p', { class: 'card-sub', text: 'المحتوى ده مش محمّل.' })]));
      return;
    }
    list.forEach((item) => {
      body.appendChild(el('button', {
        class: 'card card-tight',
        style: 'text-align:right; width:100%',
        onclick: () => ctx.go(`#/${isScenario ? 'scenario' : 'mission'}/${item.id}`)
      }, [
        el('div', { class: 'row-between' }, [
          el('div', { class: 'stack' }, [
            el('p', { class: 'card-title', text: item.ar || item.goal || item.id }),
            el('p', { class: 'card-sub', text: isScenario ? `${item.place || ''} · ${fmt.n((item.steps || []).length)} ردود` : item.goal || '' })
          ]),
          el('span', { class: doneOf(ctx, item.id) ? 'pill good' : 'pill', text: doneOf(ctx, item.id) ? 'عملتها' : (item.level || item.cefr || '') })
        ])
      ]));
    });
  }).catch(() => {
    clear(body);
    body.appendChild(el('div', { class: 'card' }, [el('p', { class: 'card-sub', text: 'المحتوى ده مش محمّل.' })]));
  });
  return host;
}

/* ---------------- the scenario player ---------------- */
export function scenarioScreen(ctx, params) {
  const id = params && params[0];
  const host = el('div', { class: 'stack' });
  host.appendChild(el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start', onclick: () => ctx.go('#/scenarios') }, ['→ المحادثات']));
  const body = el('div', { class: 'stack' });
  host.appendChild(body);
  body.appendChild(el('div', { class: 'card' }, [el('p', { class: 'card-sub', text: 'بحمّل…' })]));

  load(ctx).then((data) => {
    const s = ((data.SCENARIOS) || []).find((x) => x.id === id);
    clear(body);
    if (!s) {
      body.appendChild(el('div', { class: 'card' }, [el('p', { class: 'card-sub', text: 'المحادثة دي مش موجودة.' })]));
      return;
    }
    const steps = (s.steps || []).filter((st) => st && st.them);
    let i = 0;
    let picked = null;
    const said = [];

    const draw = () => {
      clear(body);
      if (i >= steps.length) {
        body.appendChild(el('div', { class: 'card stack' }, [
          el('p', { class: 'card-title', text: 'خلصت المحادثة' }),
          el('p', { class: 'card-sub', text: 'دي محادثة مكتوبة بسكربت جاهز، مش مدرّب ذكاء اصطناعي. التصحيح هنا مبني على الردود المكتوبة في السكربت.' }),
          el('p', { class: 'card-sub', text: 'التعبيرات اللي استخدمتها:' }),
          ...said.map((t) => el('p', { dir: 'ltr', style: 'font-weight:600', text: t })),
          el('button', { class: 'btn btn-primary btn-block', onclick: () => { markReal(ctx, s.id); ctx.go('#/scenarios'); } }, ['تمام']),
          el('button', { class: 'btn btn-block', onclick: () => { i = 0; picked = null; said.length = 0; draw(); } }, ['جرّبها تاني'])
        ]));
        return;
      }
      const step = steps[i];
      body.appendChild(el('p', { class: 'screen-sub', text: `${s.ar || ''} · ${fmt.n(i + 1)} من ${fmt.n(steps.length)}` }));
      body.appendChild(el('div', { class: 'card stack' }, [
        el('p', { dir: 'ltr', style: 'font-size: var(--fs-body); font-weight: 600', text: step.them.en || '' }),
        el('p', { class: 'card-sub', text: step.them.ar || '' }),
        el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start', onclick: () => audio.play(step.them.en, { voice: voice(ctx) }) }, [icon('speaker'), ' اسمع الجملة'])
      ]));
      body.appendChild(el('p', { class: 'card-title', text: 'ردك إيه؟' }));
      const opts = (step.opts || []).filter((o) => o && o.en);
      const wrap = el('div', { class: 'stack', style: 'gap: var(--s2)' });
      opts.forEach((o, n) => {
        const on = picked === n;
        wrap.appendChild(el('button', {
          class: 'answer' + (on ? (o.ok ? ' ok' : ' no') : ''),
          dir: 'ltr',
          onclick: () => {
            if (picked !== null) return;
            picked = n;
            if (o.ok) said.push(o.en);
            draw();
          }
        }, [o.en]));
      });
      body.appendChild(wrap);
      if (picked !== null) {
        const o = opts[picked];
        body.appendChild(el('div', { class: 'card stack', style: 'gap: var(--s2)' }, [
          el('p', { dir: 'ltr', style: 'font-weight: 600', text: o.en }),
          el('p', { class: 'card-sub', text: o.ar || '' }),
          el('p', { class: 'card-sub', text: o.why || '' }),
          el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start', onclick: () => audio.play(o.en, { voice: voice(ctx) }) }, [icon('speaker'), ' اسمع ردك'])
        ]));
        const actions = el('div', { class: 'row', style: 'gap: var(--s2)' });
        if (!o.ok) actions.appendChild(el('button', { class: 'btn', onclick: () => { picked = null; draw(); } }, ['جرّب رد تاني']));
        actions.appendChild(el('button', { class: 'btn btn-primary', onclick: () => { picked = null; i += 1; draw(); } }, ['التالي']));
        body.appendChild(actions);
      }
    };
    draw();
  }).catch(() => {
    clear(body);
    body.appendChild(el('div', { class: 'card' }, [el('p', { class: 'card-sub', text: 'المحادثة مش محمّلة.' })]));
  });
  return host;
}

/* ---------------- the mission runner ---------------- */
export function missionScreen(ctx, params) {
  const id = params && params[0];
  const host = el('div', { class: 'stack' });
  host.appendChild(el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start', onclick: () => ctx.go('#/missions') }, ['→ المهام']));
  const body = el('div', { class: 'stack' });
  host.appendChild(body);
  body.appendChild(el('div', { class: 'card' }, [el('p', { class: 'card-sub', text: 'بحمّل…' })]));

  load(ctx).then((data) => {
    const m = ((data.MISSIONS) || []).find((x) => x.id === id);
    clear(body);
    if (!m) {
      body.appendChild(el('div', { class: 'card' }, [el('p', { class: 'card-sub', text: 'المهمة دي مش موجودة.' })]));
      return;
    }
    const rubric = m.rubric || [];
    const checks = rubric.map(() => false);
    const draw = () => {
      clear(body);
      body.appendChild(el('div', { class: 'stack' }, [
        el('p', { class: 'screen-title', text: m.ar || 'مهمة' }),
        el('p', { class: 'screen-sub', text: m.goal || '' })
      ]));
      body.appendChild(el('div', { class: 'card stack' }, [
        el('p', { class: 'card-title', text: 'الخطوات' }),
        ...(m.steps || []).map((t, k) => el('p', { class: 'card-sub', text: `${fmt.n(k + 1)}. ${t}` }))
      ]));
      const box = el('div', { class: 'card stack' });
      box.appendChild(el('p', { class: 'card-title', text: 'قيّم نفسك بصراحة' }));
      rubric.forEach((t, k) => {
        /* a div, not a label: a label forwards the click to its input, so the checkbox
           toggled twice and never looked ticked */
        box.appendChild(el('div', { class: 'row', style: 'gap: var(--s2); align-items: flex-start' }, [
          el('input', {
            type: 'checkbox',
            checked: checks[k] ? 'checked' : null,
            onchange: () => { checks[k] = !checks[k]; draw(); }
          }),
          el('span', { class: 'card-sub', text: t })
        ]));
      });
      body.appendChild(box);
      body.appendChild(el('p', { class: 'card-sub', text: 'المهمة دي بتقييمك لنفسك، مش بدرجة من التطبيق. لما تعملها فعلاً، اضغط «عملتها».' }));
      body.appendChild(el('button', {
        class: 'btn btn-primary btn-block',
        disabled: !checks.every(Boolean),
        onclick: () => { markReal(ctx, m.id); ctx.go('#/missions'); }
      }, [checks.every(Boolean) ? 'عملتها فعلاً' : 'علّم على اللي عملته الأول']));
      if (doneOf(ctx, m.id)) body.appendChild(el('p', { class: 'pill good', text: 'عملتها قبل كده' }));
    };
    draw();
  }).catch(() => {
    clear(body);
    body.appendChild(el('div', { class: 'card' }, [el('p', { class: 'card-sub', text: 'المهمة مش محمّلة.' })]));
  });
  return host;
}
