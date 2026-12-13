import { el, clear, toast, fmt } from '../ui.js';
import { recoverOldData, blankState } from '../store.js';
import { applyLegacy } from '../plan.js';
import { voiceIds, loadIndex } from '../audio.js';

export function accountScreen(ctx) {
  const { state } = ctx;
  const host = el('div', { class: 'stack' });
  host.appendChild(el('div', { class: 'stack' }, [
    el('p', { class: 'screen-title', text: 'حسابي' }),
    el('p', { class: 'screen-sub', text: 'إعداداتك ونسختك الاحتياطية. مفيش حساب ولا نت مطلوب.' })
  ]));

  const onb = ctx.state.onb || {};
  const goalList = (ctx.extra && ctx.extra.GOALS) || [];
  const skillAr = { vocab: 'المفردات', grammar: 'القواعد', listening: 'الاستماع', speaking: 'الكلام', reading: 'القراءة', writing: 'الكتابة' };
  const whenAr = { morning: 'الصبح', noon: 'وسط اليوم', night: 'بالليل' };
  const goalAr = (goalList.find((g) => g.id === onb.goal) || {}).ar || 'مش محدد';
  const weakAr = (onb.weak || []).map((w) => skillAr[w]).filter(Boolean).join('، ') || 'مش محددة';

  /* the front page lives behind this row: it is how he shows the app to someone new */
  host.appendChild(el('div', { class: 'card stack' }, [
    el('p', { class: 'card-title', text: 'صفحة التطبيق' }),
    el('p', { class: 'card-sub', text: 'الصفحة اللي بتشرح التطبيق لأي حد داخل جديد. افتحها وورّيها.' }),
    el('button', { class: 'btn btn-block', onclick: () => ctx.go('#/welcome') }, ['افتح صفحة التطبيق'])
  ]));

  host.appendChild(el('div', { class: 'card stack' }, [
    el('p', { class: 'card-title', text: 'إعدادات التعلم' }),
    el('div', { class: 'row-between' }, [el('span', { class: 'card-sub', text: 'الهدف' }), el('b', { text: goalAr })]),
    el('div', { class: 'row-between' }, [el('span', { class: 'card-sub', text: 'وقت اليوم' }), el('b', { text: onb.mins ? `${fmt.n(onb.mins)} دقيقة` : 'مش محدد' })]),
    el('div', { class: 'row-between' }, [el('span', { class: 'card-sub', text: 'أضعف مهارة' }), el('b', { text: weakAr })]),
    el('div', { class: 'row-between' }, [el('span', { class: 'card-sub', text: 'وقت الدراسة' }), el('b', { text: whenAr[onb.when] || 'مش محدد' })]),
    el('button', { class: 'btn btn-primary btn-block', onclick: () => ctx.go('#/onb') }, [onb.done ? 'عدّل الخطة' : 'ظبط خطتك (دقيقة)'])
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
    el('p', { class: 'card-title', text: 'بيانات النسخة القديمة' }),
    el('p', { class: 'card-sub', text: 'لو حسّيت إن نقاطك أو ستريكك مش ظاهرين، دوس هنا. التطبيق بيقرا بيانات النسخة القديمة تاني وبيضيف اللي ناقص، من غير ما يمسح حاجة.' }),
    el('button', {
      class: 'btn btn-block',
      onclick: () => {
        const { found, before, after } = recoverOldData(ctx.state);
        const marked = applyLegacy(ctx.state, ctx.course);
        ctx.save();
        ctx.render();
        if (!found) {
          toast('مفيش أي بيانات من النسخة القديمة على الجهاز ده. المتصفح مش حافظها، ومفيش حاجة اقدر أرجّعها من غيرها.', 7000);
        } else {
          toast(`لقيت ${fmt.n(found)} مدخل قديم. بقى عندك ${fmt.n(after.xp)} نقطة، ${fmt.n(after.srs)} كلمة في المراجعة، و${fmt.n(Object.keys(ctx.state.progress.done || {}).length)} مهمة متسجلة.`, 7000);
        }
      }
    }, ['استرجع بيانات النسخة القديمة'])
  ]));

  const paste = el('textarea', { class: 'nb-textarea', dir: 'ltr', placeholder: '{"at":…,"state":{…}}' });
  const restore = (text) => {
    const raw = String(text || '').trim();
    if (!raw) { toast('المربع فاضي. الصق نص النسخة الأول.', 5000); return; }
    let parsed = null;
    try { parsed = JSON.parse(raw); } catch { parsed = null; }
    if (!parsed || typeof parsed !== 'object' || !parsed.state || typeof parsed.state !== 'object') {
      toast('النص ده مش نسخة احتياطية. النسخة بتبدأ بـ { وفيها كلمة state. اتأكد إنك نسخت كل النص.', 7000);
      return;
    }
    Object.assign(state, parsed.state);
    ctx.save();
    ctx.render();
    /* render clears toasts on purpose, so this one is raised after it */
    toast(`اترجعت نسخة ${new Date(parsed.at || Date.now()).toLocaleDateString('en-GB')}: ${fmt.n(state.xp)} نقطة.`, 6000);
  };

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
          let text = '';
          try {
            text = await navigator.clipboard.readText();
          } catch {
            /* the clipboard API often refuses on a phone without a gesture or permission:
               that is a different failure from a bad backup and must say so */
            paste.classList.remove('is-hidden');
            toast('المتصفح مش سامحلي أقرا الكليبورد. الصق النسخة في المربع اللي تحت.', 6000);
            return;
          }
          restore(text);
        }
      }, ['استرجع من الكليبورد']),
      el('div', { class: 'stack is-hidden', style: 'margin-top: var(--s2)' }, [
        el('p', { class: 'card-sub', text: 'الصق نص النسخة هنا:' }),
        paste,
        el('button', { class: 'btn btn-block', onclick: () => restore(paste.value) }, ['استرجع من النص ده'])
      ])
    ])
  ]));

  host.appendChild(el('div', { class: 'card stack' }, [
    el('p', { class: 'card-title', text: 'عن التطبيق' }),
    el('p', { class: 'card-sub', text: 'خطة 12 أسبوع، 15 دقيقة في اليوم، ومواد من A1 لـ B2: 480 كلمة و24 درس، وكل الأصوات شغالة من غير نت.' }),
    el('p', { class: 'card-sub', text: 'التطبيق مش بيدي شهادة ولا مستوى معتمد. اللي بيقيسه هو شغلك في التمارين والاختبارات.' }),
    el('p', { class: 'card-sub', text: 'التقدم محفوظ على الجهاز ده. مفيش حساب ولا سيرفر، ومفيش حاجة بتتبعت.' }),
    el('p', { class: 'card-title', text: 'إيه اللي شغال وإيه اللي لأ' }),
    el('p', { class: 'card-sub', text: 'شغال من غير نت: الكلمات والدروس والتمارين والاستماع والترنيمة والقصص والاختبارات والأصوات المسجلة.' }),
    el('p', { class: 'card-sub', text: 'محتاج نت: تقييم النطق بالمايك، وأي كلمة بتتقال بصوت الجهاز لأن مفيش لها تسجيل.' }),
    el('p', { class: 'card-sub', text: 'مش موجود: تصحيح الكتابة بالقواعد (التصحيح هنا ميكانيكي)، ومفيش مدرّس ولا ذكاء اصطناعي بيرد عليك.' }),
    el('button', { class: 'btn btn-block', onclick: () => ctx.go('#/welcome') }, ['افتح صفحة التطبيق'])
  ]));

  const danger = el('div', { class: 'stack' });
  let confirmStep = 0;
  const drawDanger = () => {
    clear(danger);
    if (confirmStep === 0) {
      danger.appendChild(el('button', { class: 'btn btn-block', onclick: () => { confirmStep = 1; drawDanger(); } }, ['صفّر تقدمي']));
      return;
    }
    danger.appendChild(el('p', { class: 'card-sub', text: 'ده هيمسح كل حاجة على الجهاز: النقط، جدول المراجعة، الدفتر، اليوميات، والمهام اللي خلصتها. مفيش رجوع بعد التأكيد، إلا لو عندك نسخة احتياطية.' }));
    danger.appendChild(el('button', {
      class: 'btn btn-primary btn-block',
      onclick: () => {
        const fresh = blankState();
        Object.keys(ctx.state).forEach((key) => delete ctx.state[key]);
        Object.assign(ctx.state, fresh);
        ctx.save();
        toast('التقدم اتمسح. ابدأ من جديد.');
        ctx.go('#/today');
      }
    }, ['أيوه، امسح كل حاجة']));
    danger.appendChild(el('button', { class: 'btn btn-block', onclick: () => { confirmStep = 0; drawDanger(); } }, ['لأ، رجعني']));
  };
  host.appendChild(el('div', { class: 'card stack' }, [
    el('p', { class: 'card-title', text: 'مسح التقدم' }),
    danger
  ]));
  drawDanger();

  return host;
}
