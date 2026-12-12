/* دفتر جملّي: his own sentence a day, reviewed on its own schedule. */
import { el, clear, toast, fmt, icon } from '../ui.js';
import * as audio from '../audio.js';

const PROMPTS = [
  'اكتب جملة عن حاجة عملتها النهاردة',
  'جملة عن شغلك أو دراستك',
  'جملة عن حد من عيلتك',
  'جملة عن حاجة ناوي تعملها بكرة',
  'جملة عن مكان بتحبه',
  'جملة عن أكل بتحبه',
  'جملة عن حاجة اتعلمتها جديد',
  'جملة عن رسالة أو مكالمة عملتها',
  'جملة عن ميعاد جاي',
  'جملة عن حاجة اشتريتها',
  'جملة عن حاجة نفسك تسافرلها',
  'جملة عن حاجة عجبتك في يومك'
];
const DAY = 86400000;

export function notebookScreen(ctx) {
  const host = el('div', { class: 'stack' });
  const cards = ctx.state.notebook || (ctx.state.notebook = []);
  const due = cards.filter((c) => (c.dueAt || 0) <= Date.now());

  host.appendChild(el('div', { class: 'stack' }, [
    el('p', { class: 'screen-title', text: 'دفتر جملّي' }),
    el('p', { class: 'screen-sub', text: 'كل يوم جملة واحدة بكلامك إنت. التطبيق يرجعها لك بعدين عشان تثبت.' })
  ]));

  const prompt = el('p', { class: 'card-sub', text: PROMPTS[cards.length % PROMPTS.length] });
  const input = el('textarea', { class: 'nb-textarea', dir: 'ltr', placeholder: 'Write one sentence in English…', autocapitalize: 'sentences' });
  const save = el('button', {
    class: 'btn btn-primary btn-block',
    onclick: () => {
      const text = input.value.trim();
      if (text.length < 3) { toast('اكتب الجملة الأول'); return; }
      cards.push({ id: 'c' + Date.now(), en: text, at: Date.now(), dueAt: Date.now() + DAY, interval: 1 });
      ctx.save();
      toast('اتحفظت. هنراجعها معاك بعد يوم.');
      render();
    }
  }, ['احفظ الجملة']);

  host.appendChild(el('div', { class: 'card stack' }, [prompt, input, save]));
  host.appendChild(el('button', { class: 'btn btn-block', onclick: () => ctx.go('#/diary') }, ['اكتب بالعربي الأول (يومياتي)']));

  if (due.length) {
    host.appendChild(el('div', { class: 'card stack' }, [
      el('p', { class: 'card-title', text: `${fmt.n(due.length)} جملة مستنية مراجعة` }),
      el('p', { class: 'card-sub', text: 'اقراها بصوت عالي. فاكرها؟ الفترة هتطول. نسيتها؟ هترجع بكرة.' }),
      el('button', { class: 'btn btn-primary btn-block', onclick: () => review() }, ['راجع'])
    ]));
  }

  const listCard = el('div', { class: 'card' });
  host.appendChild(listCard);

  function render() {
    clear(listCard);
    const all = ctx.state.notebook || [];
    listCard.appendChild(el('div', { class: 'section-h', style: 'margin-bottom: var(--s2)' }, [
      el('h2', { text: 'كل جملّي' }),
      el('span', { class: 'pill', text: `${fmt.n(all.length)} جملة` })
    ]));
    if (!all.length) {
      listCard.appendChild(el('p', { class: 'empty', text: 'لسه مفيش جُمل. اكتب أول جملة فوق.' }));
      return;
    }
    all.slice().reverse().forEach((card) => {
      const item = el('div', { class: 'nb-item' }, [
        el('div', { style: 'flex:1; min-width:0' }, [
          el('p', { text: card.en }),
          el('small', { text: `${new Date(card.at).toLocaleDateString('en-GB')} · ترجع كل ${fmt.n(card.interval || 1)} يوم` })
        ]),
        el('button', { class: 'icon-btn', onclick: () => audio.play(card.en, { voice: ctx.state.voice || 'f' }) }, [icon('speaker')]),
        el('button', {
          class: 'icon-btn',
          onclick: () => {
            ctx.state.notebook = all.filter((c) => c.id !== card.id);
            ctx.save();
            render();
          }
        }, [icon('close')])
      ]);
      listCard.appendChild(item);
    });
  }
  render();

  function review() {
    const queue = (ctx.state.notebook || []).filter((c) => (c.dueAt || 0) <= Date.now());
    let i = 0;
    const view = el('div', { class: 'stack' });
    clear(host);
    host.appendChild(view);
    const step = () => {
      if (i >= queue.length) {
        clear(view);
        view.appendChild(el('div', { class: 'card', style: 'text-align:center' }, [
          el('p', { class: 'card-title', text: 'خلصت المراجعة' }),
          el('p', { class: 'card-sub', text: 'اللي فاكرها هتغيب فترة أطول، واللي نسيتها هرجّعها بكرة.' }),
          el('button', { class: 'btn btn-primary btn-block', style: 'margin-top: var(--s4)', onclick: () => ctx.go('#/notebook') }, ['رجوع للدفتر'])
        ]));
        ctx.save();
        return;
      }
      const card = queue[i];
      clear(view);
      view.appendChild(el('p', { class: 'screen-sub', text: `${fmt.n(i + 1)} من ${fmt.n(queue.length)}` }));
      view.appendChild(el('div', { class: 'word-card' }, [
        el('p', { class: 'word-ex', text: card.en }),
        el('button', { class: 'btn', onclick: () => audio.play(card.en, { voice: ctx.state.voice || 'f' }) }, [icon('speaker'), ' اسمع'])
      ]));
      const grade = (ok) => {
        card.interval = ok ? Math.max(1, Math.round((card.interval || 1) * 2.5)) : 1;
        card.dueAt = Date.now() + card.interval * DAY;
        i += 1;
        step();
      };
      view.appendChild(el('div', { class: 'row', style: 'gap: var(--s2)' }, [
        el('button', { class: 'btn btn-block', onclick: () => grade(false) }, ['نسيتها']),
        el('button', { class: 'btn btn-primary btn-block', onclick: () => grade(true) }, ['فاكرها'])
      ]));
    };
    step();
  }

  return host;
}
