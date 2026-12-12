/* يومياتي: he writes a sentence in Arabic, gets it translated (the WhatsApp button opens a
   chat with the request already typed), pastes the translation, then rewrites it himself in
   English. Entries are kept with a delete and a real size limit. */
import { el, clear, toast, fmt, icon } from '../ui.js';
import * as audio from '../audio.js';

const LIMIT = 120;           /* entries */
const MAX_LEN = 300;         /* characters per field */

export function diaryScreen(ctx) {
  const state = ctx.state;
  const host = el('div', { class: 'stack' });
  host.appendChild(el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start', onclick: () => ctx.go('#/drill') }, ['→ اتمرن']));
  host.appendChild(el('div', { class: 'stack' }, [
    el('p', { class: 'screen-title', text: 'يومياتي' }),
    el('p', { class: 'card-sub', text: 'اكتب جملة بالعربي، خد ترجمتها، وبعدين اكتبها إنت بالإنجليزي. الكتابة بإيدك هي اللي بتثبت.' })
  ]));

  const entries = () => (state.diary || (state.diary = []));
  const body = el('div', { class: 'stack' });
  host.appendChild(body);

  const ar = el('textarea', { class: 'nb-textarea', placeholder: 'اكتب جملة بالعربي…', maxlength: String(MAX_LEN) });
  const en = el('textarea', { class: 'nb-textarea', dir: 'ltr', placeholder: 'Write it in English yourself…', maxlength: String(MAX_LEN) });
  const paste = el('textarea', { class: 'nb-textarea', dir: 'ltr', placeholder: 'الصق الترجمة هنا…', maxlength: String(MAX_LEN) });

  const card = el('div', { class: 'card stack' }, [
    el('p', { class: 'card-title', text: 'جملة جديدة' }),
    ar,
    el('button', {
      class: 'btn btn-primary btn-block',
      onclick: () => {
        const text = String(ar.value || '').trim();
        if (text.length < 2) { toast('اكتب الجملة بالعربي الأول'); return; }
        const request = `ترجم الجملة دي للإنجليزي من غير شرح: ${text}`;
        const url = `https://wa.me/?text=${encodeURIComponent(request)}`;
        window.open(url, '_blank');
        toast('لو واتساب مفتحش، انسخ الجملة وسأل حد أو أداة ترجمة.', 5000);
      }
    }, ['اطلب الترجمة على واتساب']),
    el('p', { class: 'card-sub', text: 'الترجمة اللي جت:' }),
    paste,
    el('p', { class: 'card-sub', text: 'دلوقتي اكتبها إنت بالإنجليزي:' }),
    en,
    el('button', {
      class: 'btn btn-primary btn-block',
      onclick: () => {
        const arabic = String(ar.value || '').trim();
        const english = String(en.value || '').trim();
        if (english.length < 3) { toast('اكتب الجملة بالإنجليزي قبل الحفظ'); return; }
        if (entries().length >= LIMIT) { toast(`الحد ${fmt.n(LIMIT)} جملة. امسح واحدة قديمة الأول.`, 5000); return; }
        entries().unshift({ id: 'd' + Date.now(), ar: arabic, en: english, at: Date.now() });
        ctx.save();
        ar.value = '';
        en.value = '';
        paste.value = '';
        toast('اتحفظت في يومياتك');
        drawList();
      }
    }, ['احفظ في يومياتي'])
  ]);
  body.appendChild(card);

  const listCard = el('div', { class: 'card stack' });
  body.appendChild(listCard);

  function drawList() {
    clear(listCard);
    const list = entries();
    listCard.appendChild(el('div', { class: 'row-between' }, [
      el('p', { class: 'card-title', text: 'جملّي' }),
      el('span', { class: 'pill', text: `${fmt.n(list.length)} من ${fmt.n(LIMIT)}` })
    ]));
    if (!list.length) {
      listCard.appendChild(el('p', { class: 'empty', text: 'لسه مفيش جمل. ابدأ بجملة واحدة النهارده.' }));
      return;
    }
    list.forEach((row) => {
      listCard.appendChild(el('div', { class: 'stack', style: 'gap: 2px; padding: var(--s2) 0; border-bottom: 1px solid var(--line)' }, [
        el('p', { dir: 'ltr', style: 'font-weight: 600', text: row.en }),
        row.ar ? el('small', { class: 'card-sub', text: row.ar }) : null,
        el('div', { class: 'row', style: 'gap: var(--s2)' }, [
          el('button', { class: 'btn btn-ghost', onclick: () => audio.play(row.en, { voice: state.voice || 'f' }) }, [icon('speaker'), ' اسمع']),
          el('button', {
            class: 'btn btn-ghost',
            onclick: () => {
              state.diary = entries().filter((x) => x.id !== row.id);
              ctx.save();
              toast('اتمسحت');
              drawList();
            }
          }, ['امسح'])
        ])
      ]));
    });
  }
  drawList();
  return host;
}
