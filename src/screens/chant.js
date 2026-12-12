/* ترنيمة الأسبوع: the week's own words over an original beat, with the animation landing
   on the syllable. Everything here is generated or ours; nothing is licensed. */
import { el, clear, toast, fmt, icon } from '../ui.js';
import { Chant } from '../chant.js';
import { weekNo as parseWeek } from '../data.js';

export function chantScreen(ctx, params) {
  const weekNo = parseWeek(params && params[0]);
  const week = ctx.course.weeks[weekNo - 1] || ctx.course.weeks[0];
  const words = week.words.map((id) => ctx.course.words[id]).filter(Boolean).slice(0, 8);

  const host = el('div', { class: 'stack' });
  host.appendChild(el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start', onclick: () => ctx.go('#/drill') }, ['→ اتمرن']));
  host.appendChild(el('div', { class: 'stack' }, [
    el('p', { class: 'screen-title', text: 'ترنيمة الأسبوع' }),
    el('p', { class: 'screen-sub', text: `الأسبوع ${fmt.n(week.n)} · ${week.title}` })
  ]));

  const stage = el('div', { class: 'card', style: 'overflow:hidden' });
  const row = el('div', { class: 'chant-row' });
  const now = el('p', { class: 'word-ar', style: 'text-align:center; min-height:2.2em; margin-top: var(--s3)' });
  const beatBar = el('div', { class: 'meter', style: 'margin-top: var(--s3)' }, [el('i', { style: 'width: 0%' })]);

  const chips = words.map((w, i) => {
    const chip = el('div', { class: 'chant-chip' }, [
      el('b', { dir: 'ltr', text: w.en }),
      el('small', { text: w.ar })
    ]);
    row.appendChild(chip);
    return { chip, word: w, i };
  });

  stage.appendChild(row);
  stage.appendChild(now);
  stage.appendChild(beatBar);
  host.appendChild(stage);

  const playBtn = el('button', { class: 'btn btn-primary btn-block' }, [icon('play'), ' شغّل الترنيمة']);
  const stopBtn = el('button', { class: 'btn btn-block is-hidden' }, [icon('stop'), ' وقّف']);
  host.appendChild(el('div', { class: 'stack' }, [playBtn, stopBtn]));

  host.appendChild(el('div', { class: 'card' }, [
    el('p', { class: 'card-title', text: 'إزاي تستعملها' }),
    el('p', { class: 'card-sub', text: 'كل كلمة بتتقال على ضربة، وبينها ضربتين مسافة تسمعها وتقولها إنت. سمعها 3 مرات في اليوم وهتثبت. الإيقاع كله متولّد جوه التطبيق، والأصوات أصوات المنهج.' })
  ]));

  let chant = null;
  const reset = () => {
    chips.forEach(({ chip }) => chip.classList.remove('on'));
    now.textContent = '';
    beatBar.firstChild.style.width = '0%';
  };

  playBtn.addEventListener('click', async () => {
    reset();
    chant = new Chant({
      onStep: ({ wordIndex, step }) => {
        chips.forEach(({ chip, i }) => chip.classList.toggle('on', i === wordIndex));
        const item = chips[wordIndex];
        if (item) now.textContent = item.word.ar;
        const total = words.length * 4;
        beatBar.firstChild.style.width = `${fmt.pct(Math.min(step + 1, total), total)}%`;
      },
      onEnd: () => {
        playBtn.classList.remove('is-hidden');
        stopBtn.classList.add('is-hidden');
        reset();
      }
    });
    const missing = await chant.load(words);
    if (missing.length) toast(`مفيش صوت لـ ${missing.length} كلمة، هنستخدم صوت الموبايل`, 3200);
    playBtn.classList.add('is-hidden');
    stopBtn.classList.remove('is-hidden');
    await chant.play(words);
  });

  stopBtn.addEventListener('click', () => {
    if (chant) chant.stop();
    playBtn.classList.remove('is-hidden');
    stopBtn.classList.add('is-hidden');
    reset();
  });

  return host;
}
