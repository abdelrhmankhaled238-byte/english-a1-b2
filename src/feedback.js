/* One place that decides what kind of mistake a learner made, and what to say about it.
   The unit engine, the daily sessions and the weekly tests all use this, so a wrong answer is
   explained the same way everywhere instead of "صح / مش صح". */
const CONTRACTIONS = [
  ["i'm", 'i am'], ["it's", 'it is'], ["that's", 'that is'], ["what's", 'what is'],
  ["she's", 'she is'], ["he's", 'he is'], ["they're", 'they are'], ["we're", 'we are'],
  ["these're", 'these are'], ["those're", 'those are'], ["you're", 'you are'],
  ["don't", 'do not'], ["doesn't", 'does not'], ["isn't", 'is not'], ["aren't", 'are not'],
  ["can't", 'can not'], ["i've", 'i have'], ["we've", 'we have'], ["colour", 'color']
];

export function normAnswer(value) {
  let text = String(value || '').toLowerCase().trim();
  CONTRACTIONS.forEach(([from, to]) => { text = text.split(from).join(to); });
  text = text.replace(/[.,!?;:"“”«»]/g, ' ').replace(/\s+/g, ' ').trim();
  return text;
}

function lev(a, b) {
  const m = a.length; const n = b.length;
  if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i += 1) {
    const cur = [i];
    for (let j = 1; j <= n; j += 1) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[n];
}

/* Returns { ok, category }. The category is the most specific thing that is true about the
   difference, because that is what the feedback sentence is built from. */
export function classify(input, answers, categories = []) {
  const typed = normAnswer(input);
  const list = [].concat(answers || []).map(normAnswer).filter(Boolean);
  if (!typed) return { ok: false, category: 'meaning' };
  if (list.includes(typed)) return { ok: true, category: null };
  const target = list[0] || '';
  const typedWords = typed.split(' ').filter(Boolean);
  const targetWords = target.split(' ').filter(Boolean);
  const sortedTyped = [...typedWords].sort().join(' ');
  const sortedTarget = [...targetWords].sort().join(' ');
  if (sortedTyped === sortedTarget) return { ok: false, category: 'word-order' };
  if (lev(typed, target) <= Math.max(1, Math.floor(target.length / 6))) {
    return { ok: false, category: categories.includes('spelling') ? 'spelling' : 'vocabulary' };
  }
  if (/\b(is|are|am)\b/.test(typed) !== /\b(is|are|am)\b/.test(target)) return { ok: false, category: 'agreement' };
  const pluralish = (w) => /(s|es|ren)$/.test(w);
  if (typedWords.length === targetWords.length) {
    const diff = targetWords.filter((w, i) => w !== typedWords[i]);
    if (diff.length === 1 && (pluralish(diff[0]) || pluralish(typedWords[targetWords.indexOf(diff[0])] || ''))) {
      return { ok: false, category: categories.includes('plural') ? 'plural' : 'vocabulary' };
    }
    if (diff.length === 1 && ['a', 'an', 'the'].includes(diff[0])) return { ok: false, category: 'article' };
  }
  if (/\b(a|an)\b/.test(target) && !/\b(a|an|the)\b/.test(typed)) return { ok: false, category: 'article' };
  return { ok: false, category: 'meaning' };
}

/* The sentence he reads. Short, specific, and it names the rule rather than the score. */
const NOTES = {
  spelling: (answer) => `إملاء قريب. اكتبها كده: ${answer}`,
  'word-order': (answer) => 'الكلمات صح بس الترتيب مختلف. الترتيب: الفاعل، بعدين الفعل، بعدين الباقي.',
  agreement: (answer) => `الفعل مش متطابق مع الفاعل. الصح: ${answer}`,
  plural: (answer) => `الجمع هنا مختلف. الصح: ${answer}`,
  article: (answer) => `الأداة (a / an / the) هي اللي ناقصة أو غلط. الصح: ${answer}`,
  'verb-form': (answer) => `صيغة الفعل مش مظبوطة. الصح: ${answer}`,
  preposition: (answer) => `حرف الجر هو اللي مختلف. الصح: ${answer}`,
  pronoun: (answer) => `الضمير هو اللي مختلف. الصح: ${answer}`,
  vocabulary: (answer) => `الكلمة نفسها مختلفة. الصح: ${answer}`,
  register: (answer) => `التعبير مفهوم بس مش مناسب للموقف. الصح: ${answer}`,
  meaning: (answer) => `المعنى مش هو المطلوب. الصح: ${answer}`
};

export function explainError(category, answer) {
  const fn = NOTES[category] || NOTES.meaning;
  return fn(String(answer || ''));
}

/* Arabic labels for the mistake bank and any screen that lists error types. */
export const CATEGORY_LABELS = {
  spelling: 'إملاء',
  'word-order': 'ترتيب الكلمات',
  agreement: 'تطابق الفعل',
  plural: 'الجمع',
  article: 'الأداة',
  'verb-form': 'صيغة الفعل',
  preposition: 'حرف الجر',
  pronoun: 'الضمير',
  vocabulary: 'اختيار الكلمة',
  register: 'المستوى',
  meaning: 'المعنى'
};
