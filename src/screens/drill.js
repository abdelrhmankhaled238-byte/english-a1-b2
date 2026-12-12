import { el, fmt } from '../ui.js';
import { dueCards, status } from '../srs.js';
import { currentDay } from '../plan.js';

export function drillScreen(ctx) {
  const { state, course } = ctx;
  const due = dueCards(state, course).length;
  const day = currentDay(state, course) && currentDay(state, course).words.length
    ? currentDay(state, course)
    : (course.days.find((d) => d.words.length) || course.days[0]);
  /* the old app kept his own weak-word list in b2prog.v1.wk; those words are weak here too */
  const legacyWeak = new Set(Array.isArray(state.weeks) ? state.weeks : []);
  const weak = Object.entries(state.srs)
    .filter(([id, r]) => status(r) === 'weak' || legacyWeak.has(id))
    .map(([id]) => course.words[id])
    .filter(Boolean)
    .slice(0, 6);

  const host = el('div', { class: 'stack' });
  host.appendChild(el('div', { class: 'stack' }, [
    el('p', { class: 'screen-title', text: 'اتمرن' }),
    el('p', { class: 'screen-sub', text: 'المراجعة والتمارين اللي مش مربوطة بيوم معيّن.' })
  ]));

  host.appendChild(el('button', {
    class: 'card stack',
    style: 'text-align:right; width:100%',
    onclick: () => ctx.go('#/session/review')
  }, [
    el('div', { class: 'row-between' }, [
      el('div', { class: 'stack' }, [
        el('p', { class: 'card-title', text: 'مراجعة الكلمات' }),
        el('p', { class: 'card-sub', text: due ? `${fmt.n(due)} كلمة وصل معادها` : 'مفيش كلمة مستنية دلوقتي — تقدر تراجع كلمات النهارده' })
      ]),
      el('span', { class: 'pill' + (due ? ' good' : ''), text: fmt.n(due) })
    ]),
    el('span', { class: 'btn btn-primary btn-block', text: due ? 'ابدأ المراجعة' : 'افتح المراجعة' })
  ]));

  host.appendChild(el('div', { class: 'card stack' }, [
    el('p', { class: 'card-title', text: 'تمارين سريعة' }),
    el('div', { class: 'stack' }, [
      el('button', { class: 'btn btn-block', onclick: () => ctx.go(`#/session/exercise/w${day.week}d${day.n}`) }, ['تمرين كلمات اليوم']),
      el('button', { class: 'btn btn-block', onclick: () => ctx.go(`#/session/listen/w${day.week}d${day.n}`) }, ['استماع وإملاء']),
      el('button', { class: 'btn btn-block', onclick: () => ctx.go(`#/session/speak/w${day.week}d${day.n}`) }, ['نطق: اسمع وكرر']),
      el('button', { class: 'btn btn-block', onclick: () => ctx.go('#/cloze') }, ['كمّل الجملة']),
      el('button', { class: 'btn btn-block', onclick: () => ctx.go('#/match') }, ['لعب الذاكرة']),
      el('button', { class: 'btn btn-block', onclick: () => ctx.go('#/builder') }, ['كوّن الكلمة'])
    ])
  ]));

  host.appendChild(el('div', { class: 'card stack' }, [
    el('p', { class: 'card-title', text: 'قراءة وكتابة' }),
    el('p', { class: 'card-sub', text: 'نص الأسبوع وأسئلته، مهمة كتابة بنموذج، وترتيب جمل من كلماتك.' }),
    el('button', { class: 'btn btn-block', onclick: () => ctx.go(`#/reading/w${day.week}`) }, ['قراءة النص']),
    el('button', { class: 'btn btn-block', onclick: () => ctx.go(`#/writing/w${day.week}`) }, ['مهمة كتابة']),
    el('button', { class: 'btn btn-block', onclick: () => ctx.go(`#/order/w${day.week}`) }, ['رتّب الجملة'])
  ]));

  /* everything that is material rather than practice, in one place instead of eleven rows
     mixed into the drills */
  host.appendChild(el('div', { class: 'card stack' }, [
    el('p', { class: 'card-title', text: 'مكتبة' }),
    el('p', { class: 'card-sub', text: 'كلمات المنهج، القصص والمشاهد والأغاني، والأصوات الصعبة.' }),
    el('button', { class: 'btn btn-block', onclick: () => ctx.go('#/words') }, ['كل الكلمات (480)']),
    el('button', { class: 'btn btn-block', onclick: () => ctx.go('#/stories') }, ['قصص (A1 لـ B2)']),
    el('button', { class: 'btn btn-block', onclick: () => ctx.go('#/scenes') }, ['مشاهد قصيرة']),
    el('button', { class: 'btn btn-block', onclick: () => ctx.go('#/songs') }, ['أغاني المنهج']),
    el('button', { class: 'btn btn-block', onclick: () => ctx.go('#/lessons') }, ['كل الدروس']),
    el('button', { class: 'btn btn-block', onclick: () => ctx.go('#/sounds') }, ['أصوات صعبة: p/b · v/f · th · ship/sheep']),
    el('button', { class: 'btn btn-block', onclick: () => ctx.go('#/real') }, ['إنجليزي حقيقي: الكتاب مقابل الواقع']),
    el('button', { class: 'btn btn-block', onclick: () => ctx.go('#/immersion') }, ['إنجليزي حقيقي: ٦ مهام النهارده'])
  ]));

  host.appendChild(el('div', { class: 'card stack' }, [
    el('p', { class: 'card-title', text: 'اختبار' }),
    el('p', { class: 'card-sub', text: 'تقدير مستواك، وبيقولك تبدأ من فين.' }),
    el('button', { class: 'btn btn-block', onclick: () => ctx.go('#/level') }, ['اختبار المستوى'])
  ]));

  host.appendChild(el('div', { class: 'card stack' }, [
    el('p', { class: 'card-title', text: 'ترنيمة الأسبوع' }),
    el('p', { class: 'card-sub', text: 'كلمات الأسبوع على إيقاع، تقولها معاها وتثبت من غير مجهود.' }),
    el('button', { class: 'btn btn-block', onclick: () => ctx.go(`#/chant/w${day.week}`) }, ['افتح الترنيمة'])
  ]));

  if (weak.length) {
    host.appendChild(el('div', { class: 'card stack' }, [
      el('p', { class: 'card-title', text: 'كلمات ضعيفة عندك' }),
      el('div', { class: 'rows' }, weak.map((w) => el('div', { class: 'rowitem' }, [
        el('span', { class: 'rowitem-main' }, [el('b', { dir: 'ltr', text: w.en }), el('small', { text: w.ar })]),
        el('span', { class: 'pill', text: 'راجعها' })
      ])))
    ]));
  }

  const voiceWeak = Object.entries(state.voiceWeak || {})
    .map(([id, info]) => ({ word: course.words[id], score: info.score }))
    .filter((x) => x.word)
    .sort((a, b) => a.score - b.score)
    .slice(0, 6);
  if (voiceWeak.length) {
    host.appendChild(el('div', { class: 'card stack' }, [
      el('p', { class: 'card-title', text: 'نطقك محتاج شغل في' }),
      el('p', { class: 'card-sub', text: 'الكلمات دي المايك سمعها غلط. افتح مهمة النطق وقولها تاني.' }),
      el('div', { class: 'rows' }, voiceWeak.map((x) => el('div', { class: 'rowitem' }, [
        el('span', { class: 'rowitem-main' }, [el('b', { dir: 'ltr', text: x.word.en }), el('small', { text: x.word.ar })]),
        el('span', { class: 'pill', text: `${fmt.n(x.score)} / 100` })
      ]))),
      el('button', { class: 'btn btn-primary btn-block', onclick: () => ctx.go(`#/session/speak/w${day.week}d${day.n}`) }, ['عيد النطق'])
    ]));
  }

  const mistakes = (state.mistakes || [])
    .map((m) => {
      if (!m || typeof m !== 'object') return null;
      const en = typeof m.en === 'string' ? m.en : typeof m.q === 'string' ? m.q : typeof m.w === 'string' ? m.w : '';
      const ar = typeof m.ar === 'string' ? m.ar : '';
      return en ? { en, ar } : null;
    })
    .filter(Boolean)
    .slice(0, 6);
  if (mistakes.length) {
    host.appendChild(el('button', {
      class: 'card stack',
      style: 'text-align:right; width:100%',
      onclick: () => ctx.go('#/session/mistakes')
    }, [
      el('div', { class: 'row-between' }, [
        el('div', { class: 'stack' }, [
          el('p', { class: 'card-title', text: 'بنك غلطاتك' }),
          el('p', { class: 'card-sub', text: `${fmt.n((state.mistakes || []).length)} غلطة مستنية. جاوبها صح وتخرج من البنك.` })
        ]),
        el('span', { class: 'pill', text: 'صلّحها' })
      ]),
      el('div', { class: 'rows' }, mistakes.slice(0, 4).map((m) => el('div', { class: 'rowitem' }, [
        el('span', { class: 'rowitem-main' }, [el('b', { dir: 'ltr', text: m.en }), el('small', { text: m.ar || 'جملة ناقصة' })])
      ])))
    ]));
  }
  return host;
}
