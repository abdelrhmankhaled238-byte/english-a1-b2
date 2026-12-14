/* One beat of a branching scene, rendered once and used by both the general conversation
   player (screens/scenarios.js) and the career work scenes. The content format is the same in
   both places: `them` is the other side's line, `opts` are the replies with the reason each one
   is right or wrong. Keeping the render here means a scene written for one is playable in the
   other, and a fix to the card lands in both. */
import { el, fmt, icon } from './ui.js';
import * as audio from './audio.js';

export function sceneView(ctx, opts) {
  const { step, picked, onPick, onNext, onRetry, nextLabel, voice, counter } = opts;
  const box = el('div', { class: 'stack' });
  if (counter) box.appendChild(el('p', { class: 'screen-sub', text: counter }));

  box.appendChild(el('div', { class: 'card stack' }, [
    el('p', { dir: 'ltr', style: 'font-size: var(--fs-body); font-weight: 600', text: step.them.en || '' }),
    el('p', { class: 'card-sub', text: step.them.ar || '' }),
    el('button', {
      class: 'btn btn-ghost',
      style: 'justify-content:flex-start',
      onclick: () => audio.play(step.them.en, { voice: voice || 'f' })
    }, [icon('speaker'), ' اسمع الجملة'])
  ]));

  box.appendChild(el('p', { class: 'card-title', text: 'ردك إيه؟' }));
  const choices = (step.opts || []).filter((o) => o && o.en);
  const wrap = el('div', { class: 'stack', style: 'gap: var(--s2)' });
  choices.forEach((o, n) => {
    const on = picked === n;
    wrap.appendChild(el('button', {
      class: 'answer' + (on ? (o.ok ? ' ok' : ' no') : ''),
      dir: 'ltr',
      onclick: () => { if (picked !== null && picked !== undefined) return; onPick(n, o); }
    }, [o.en]));
  });
  box.appendChild(wrap);

  if (picked !== null && picked !== undefined) {
    const o = choices[picked];
    box.appendChild(el('div', { class: 'card stack', style: 'gap: var(--s2)' }, [
      el('p', { dir: 'ltr', style: 'font-weight: 600', text: o.en }),
      el('p', { class: 'card-sub', text: o.ar || '' }),
      el('p', { class: 'card-sub', text: o.why || '' }),
      el('button', {
        class: 'btn btn-ghost',
        style: 'justify-content:flex-start',
        onclick: () => audio.play(o.en, { voice: voice || 'f' })
      }, [icon('speaker'), ' اسمع ردك'])
    ]));
    const actions = el('div', { class: 'row', style: 'gap: var(--s2)' });
    if (!o.ok && onRetry) actions.appendChild(el('button', { class: 'btn', onclick: onRetry }, ['جرّب رد تاني']));
    if (onNext) actions.appendChild(el('button', { class: 'btn btn-primary', onclick: onNext }, [nextLabel || 'التالي']));
    box.appendChild(actions);
  }
  return box;
}

export function sceneStepLabel(scene, i, total) {
  return `${scene.ar || ''} · ${fmt.n(i + 1)} من ${fmt.n(total)}`;
}
