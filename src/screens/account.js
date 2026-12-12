import { el, toast, fmt } from '../ui.js';
import { voiceIds, loadIndex } from '../audio.js';

export function accountScreen(ctx) {
  const { state } = ctx;
  const host = el('div', { class: 'stack' });
  host.appendChild(el('div', { class: 'stack' }, [
    el('p', { class: 'screen-title', text: 'حسابي' }),
    el('p', { class: 'screen-sub', text: 'إعداداتك ونسختك الاحتياطية. مفيش حساب ولا نت مطلوب.' })
  ]));

  host.appendChild(el('div', { class: 'card stack' }, [
    el('p', { class: 'card-title', text: 'الشكل' }),
    el('div', { class: 'row', style: 'gap: var(--s2)' }, [
      el('button', {
        class: 'btn' + (state.theme !== 'dark' ? ' btn-primary' : ''),
        onclick: () => { state.theme = 'light'; ctx.save(); ctx.applyTheme(); ctx.render(); }
      }, ['نهاري']),
      el('button', {
        class: 'btn' + (state.theme === 'dark' ? ' btn-primary' : ''),
        onclick: () => { state.theme = 'dark'; ctx.save(); ctx.applyTheme(); ctx.render(); }
      }, ['ليلي'])
    ])
  ]));

  host.appendChild(el('div', { class: 'card stack' }, [
    el('p', { class: 'card-title', text: 'هدفك اليومي' }),
    el('p', { class: 'card-sub', text: 'قد إيه نقطة في اليوم عايز توصلها؟' }),
    el('div', { class: 'row', style: 'gap: var(--s2)' }, [10, 15, 20, 30].map((goal) => el('button', {
      class: 'btn' + (state.goal === goal ? ' btn-primary' : ''),
      onclick: () => { state.goal = goal; ctx.save(); ctx.render(); }
    }, [fmt.n(goal)])))
  ]));

  const voiceRow = el('div', { class: 'row', style: 'gap: var(--s2)' }, [
    el('button', {
      class: 'btn' + ((state.voice || 'f') === 'f' ? ' btn-primary' : ''),
      onclick: () => { state.voice = 'f'; ctx.save(); ctx.render(); }
    }, ['صوت بنت']),
    el('button', {
      class: 'btn' + (state.voice === 'm' ? ' btn-primary' : ''),
      onclick: () => { state.voice = 'm'; ctx.save(); ctx.render(); }
    }, ['صوت ولد'])
  ]);
  loadIndex().then((idx) => {
    if (!idx) voiceRow.appendChild(el('p', { class: 'card-sub', text: 'الصوت المسجّل مش محمّل، هنستخدم صوت الموبايل.' }));
  });
  host.appendChild(el('div', { class: 'card stack' }, [el('p', { class: 'card-title', text: 'الصوت' }), voiceRow]));

  host.appendChild(el('div', { class: 'card stack' }, [
    el('p', { class: 'card-title', text: 'نسخة احتياطية' }),
    el('p', { class: 'card-sub', text: 'تقدّمك محفوظ على الموبايل ده. النسخة بتخليك تنقله لموبايل تاني.' }),
    el('div', { class: 'stack' }, [
      el('button', {
        class: 'btn btn-block',
        onclick: async () => {
          const data = JSON.stringify({ at: Date.now(), state });
          try {
            await navigator.clipboard.writeText(data);
            toast('النسخة اتنسخت. الصقها في أي مكان آمن.');
          } catch { toast('مش قادر أنسخ. جرّب من متصفح تاني.'); }
        }
      }, ['انسخ نسخة احتياطية']),
      el('button', {
        class: 'btn btn-block',
        onclick: async () => {
          try {
            const text = await navigator.clipboard.readText();
            const parsed = JSON.parse(text);
            if (!parsed || !parsed.state) throw new Error('bad');
            Object.assign(state, parsed.state);
            ctx.save();
            toast('رجعت النسخة');
            ctx.render();
          } catch { toast('النص اللي في الكليبورد مش نسخة صالحة'); }
        }
      }, ['استرجع من الكليبورد'])
    ])
  ]));

  host.appendChild(el('div', { class: 'card stack' }, [
    el('p', { class: 'card-title', text: 'عن التطبيق' }),
    el('p', { class: 'card-sub', text: 'منهج 12 أسبوع، 480 كلمة، 24 درس، وكل الأصوات شغالة من غير نت.' }),
    el('p', { class: 'card-sub', text: `التقدم محفوظ على الجهاز ده. آخر نسخة من التطبيق: ${new Date().toLocaleDateString('en-GB')}` })
  ]));

  return host;
}
