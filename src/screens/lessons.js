/* كل الدروس: the lesson library with a search box. Searching filters the 24 lessons by their
   title and their week; an empty result stays inside its own card with a way to clear it. */
import { el, clear, fmt } from '../ui.js';

export function lessonsScreen(ctx) {
  const host = el('div', { class: 'stack' });
  host.appendChild(el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start', onclick: () => ctx.go('#/learn') }, ['→ الخطة']));

  const lessons = Object.values(ctx.course.lessons || {});
  host.appendChild(el('div', { class: 'stack' }, [
    el('p', { class: 'screen-title', text: 'كل الدروس' }),
    el('p', { class: 'screen-sub', text: `${fmt.n(lessons.length)} درس في المنهج، اثنان كل أسبوع.` })
  ]));

  const input = el('input', {
    class: 'nb-textarea',
    style: 'min-height:0; height:48px',
    placeholder: 'دوّر على درس… (مثال: الماضي، السؤال، الوقت)',
    oninput: () => draw()
  });
  host.appendChild(el('div', { class: 'card' }, [input]));

  const list = el('div', { class: 'stack' });
  host.appendChild(list);

  function draw() {
    clear(list);
    const query = String(input.value || '').trim().toLowerCase();
    const found = lessons.filter((lesson) => {
      if (!query) return true;
      const week = ctx.course.weeks[lesson.week - 1];
      const haystack = `${lesson.title} ${week ? week.title : ''} ${week ? week.theme || '' : ''}`.toLowerCase();
      return haystack.includes(query);
    });
    if (!found.length) {
      list.appendChild(el('div', { class: 'card stack' }, [
        el('p', { class: 'card-title', text: 'مفيش درس بالاسم ده' }),
        el('p', { class: 'card-sub', text: 'جرّب كلمة أبسط، زي «الماضي» أو «السؤال»، أو امسح البحث وشوف الدروس كلها.' }),
        el('button', { class: 'btn btn-primary btn-block', onclick: () => { input.value = ''; draw(); } }, ['امسح البحث'])
      ]));
      return;
    }
    found.forEach((lesson) => {
      const week = ctx.course.weeks[lesson.week - 1];
      list.appendChild(el('button', {
        class: 'card card-tight',
        style: 'text-align:right; width:100%',
        onclick: () => ctx.go(`#/session/lesson/w${lesson.week}d${week.days.find((d) => d.lesson && d.lesson.id === lesson.id) ? week.days.find((d) => d.lesson && d.lesson.id === lesson.id).n : 1}`)
      }, [
        el('div', { class: 'row-between' }, [
          el('div', { class: 'stack' }, [
            el('p', { class: 'card-title', text: lesson.title }),
            el('p', { class: 'card-sub', text: `الأسبوع ${fmt.n(lesson.week)} · ${week ? week.title : ''}` })
          ]),
          el('span', { class: 'pill', text: `${fmt.n((lesson.exercises || []).length)} تمرين` })
        ])
      ]));
    });
  }
  draw();
  return host;
}
