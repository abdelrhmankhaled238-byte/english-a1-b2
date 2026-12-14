/* Career English: the section hub, a track, the work scenes, the shift, the track's own
   diagnostic and final assessment, the report and the certificate.

   Every screen here reuses an existing engine: lessons are content/units/<id>.json played by
   screens/unit.js, scenes are the same branching format the conversation player uses
   (src/scene-view.js), scores land in the same state the rest of the app reads, and the
   report reads the mastery rows the unit engine already writes. */
import { el, clear, toast, fmt, icon } from '../ui.js';
import { sceneView, sceneStepLabel } from '../scene-view.js';
import {
  loadCareer, trackById, sceneById, examById, gateFor, levelOf,
  trackProgress, scoreExam, verdictOf, certCode, certRead, certificateOf, lessonDone, nextStep
} from '../career.js';


function withCareer(ctx, host, paint) {
  host.appendChild(el('div', { class: 'card' }, [el('p', { class: 'card-sub', text: 'بحمّل القسم…' })]));
  loadCareer().then((career) => {
    clear(host);
    rememberNext(ctx, career);
    paint(career);
  }).catch(() => {
    clear(host);
    host.appendChild(el('div', { class: 'card stack' }, [
      el('p', { class: 'card-title', text: 'القسم مش محمّل' }),
      el('p', { class: 'card-sub', text: 'محتاج نت مرة واحدة عشان يجيب المحتوى. بعد كده بيشتغل أوفلاين.' }),
      el('button', { class: 'btn btn-block', onclick: () => ctx.render() }, ['جرّب تاني'])
    ]));
  });
}

/* The daily mission carries one optional career step, and it is whatever comes next in the track
   he is already working in. Saved on the state so the mission can show it without loading content. */
function rememberNext(ctx, career) {
  const step = nextStep(career, ctx.state);
  let next = null;
  if (step) {
    const track = trackById(career, step.trackId);
    const label = step.kind === 'unit'
      ? `درس: ${titlesOf(track)[step.unitId] || step.unitId}`
      : (step.label || 'الاختبار');
    next = { label, trackAr: step.trackAr, route: step.route };
  }
  const same = (!next && !ctx.state.careerNext)
    || (next && ctx.state.careerNext && ctx.state.careerNext.route === next.route && ctx.state.careerNext.label === next.label);
  if (same) return;
  if (next) ctx.state.careerNext = next;
  else delete ctx.state.careerNext;
  ctx.save();
}

function meter(pct) {
  return el('div', { class: 'meter' }, [el('i', { style: `width:${Math.max(0, Math.min(100, pct))}%` })]);
}

/* The clock is the only moving part on these screens. It stops itself when it runs out or when
   the screen it belongs to is gone, so a countdown can never outlive the card it drew. */
function startClock(seconds) {
  const value = el('b', { dir: 'ltr', text: mmss(seconds) });
  const node = el('div', { class: 'row-between' }, [
    el('p', { class: 'card-sub', text: 'الساعة' }),
    value
  ]);
  let left = seconds;
  const tick = setInterval(() => {
    if (!node.isConnected) { clearInterval(tick); return; }
    left -= 1;
    value.textContent = left > 0 ? mmss(left) : 'خلص الوقت';
    if (left <= 0) clearInterval(tick);
  }, 1000);
  return { node, stop: () => clearInterval(tick) };
}

function mmss(total) {
  const s = Math.max(0, Math.round(total));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

/* ---------------- the section hub ---------------- */

export function careerHub(ctx) {
  const host = el('div', { class: 'stack' });
  const body = el('div', { class: 'stack' });
  host.appendChild(el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start', onclick: () => ctx.go('#/learn') }, ['→ اتعلم']));
  host.appendChild(body);

  withCareer(ctx, body, (career) => {
    const level = levelOf(ctx.state);
    const diag = (ctx.state.careerDiag && ctx.state.careerDiag.interviews) || null;
    const shown = diag && diag.level ? `${level} · اختبار المسار قال ${diag.level}` : level;

    body.appendChild(el('div', { class: 'stack' }, [
      el('p', { class: 'screen-title', text: career.ar }),
      el('p', { class: 'screen-sub', text: career.oneLine })
    ]));

    body.appendChild(el('div', { class: 'card stack' }, [
      el('div', { class: 'row-between' }, [
        el('p', { class: 'card-title', text: 'مستواك' }),
        el('span', { class: 'pill', text: shown })
      ]),
      el('p', { class: 'card-sub', text: 'كل المسارات مفتوحة لأي مستوى. المستوى على كل مسار اقتراح، مش قفل: الدروس مكتوبة لمستوى معين، واختبار البداية جوه المسار هو اللي يظبط مكانك.' }),
      el('button', { class: 'btn btn-block', onclick: () => ctx.go('#/level') }, ['اختبار المستوى (لو مستواك مش مسجل)'])
    ]));

    (career.tracks || []).forEach((track) => {
      const gate = gateFor(track, level);
      const prog = track.ready ? trackProgress(ctx.state, track) : null;
      const card = el('div', { class: 'card stack' }, [
        el('div', { class: 'row-between' }, [
          el('p', { class: 'card-title', text: track.ar }),
          el('span', { class: 'pill', text: track.ready ? `مستوى مقترح ${track.entry}` : 'بعد كده' })
        ]),
        el('p', { class: 'card-sub', text: track.target }),
        el('p', { class: 'card-sub', text: track.hint || track.why || '' })
      ]);
      if (prog) {
        card.appendChild(el('div', { class: 'row-between' }, [
          el('p', { class: 'card-sub', text: `دروس خلّصتها: ${fmt.n(prog.unitsDone)} من ${fmt.n(prog.units.length)}` }),
          el('span', { class: 'pill', text: `${fmt.n(prog.readiness)}٪ جاهزية` })
        ]));
        card.appendChild(meter(prog.readiness));
      }
      if (!track.ready) {
        card.appendChild(el('p', { class: 'card-sub', text: 'المسار ده لسه مش مبني. اللي جاهز دلوقتي: المقابلات. مش هنحط حاجة نصّ نصّ.' }));
      } else {
        if (gate.below) {
          card.appendChild(el('p', { class: 'card-sub', text: `الدروس دي مستوى ${track.entry}، وانت ${level} دلوقتي، فممكن تحس إنها تقيلة. مفيش قفل: افتح، وخد اختبار البداية عشان يظبطلك البداية الصح.` }));
        }
        card.appendChild(el('button', {
          class: 'btn btn-primary btn-block',
          onclick: () => ctx.go(`#/career/${track.id}`)
        }, ['افتح المسار']));
      }
      body.appendChild(card);
    });

    if (career.core) {
      const core = career.core;
      const coreGate = gateFor(core, level);
      const coreProg = trackProgress(ctx.state, core);
      body.appendChild(el('div', { class: 'card stack' }, [
        el('div', { class: 'row-between' }, [
          el('p', { class: 'card-title', text: core.ar }),
          el('span', { class: 'pill', text: `مستوى مقترح ${core.entry}` })
        ]),
        el('p', { class: 'card-sub', text: core.target }),
        el('p', { class: 'card-sub', text: core.hint || '' }),
        el('div', { class: 'row-between' }, [
          el('p', { class: 'card-sub', text: `دروس خلّصتها: ${fmt.n(coreProg.unitsDone)} من ${fmt.n(coreProg.units.length)}` }),
          el('span', { class: 'pill', text: `${fmt.n(coreProg.readiness)}٪` })
        ]),
        meter(coreProg.readiness),
        el('button', {
          class: 'btn btn-block',
          onclick: () => ctx.go('#/career/core')
        }, ['افتح الأساس المشترك'])
      ]));
    }

    const honesty = el('div', { class: 'card stack' }, [
      el('p', { class: 'card-title', text: 'بصراحة' }),
      ...(career.honesty || []).map((line) => el('p', { class: 'card-sub', text: line })),
      el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start', onclick: () => ctx.go('#/career/verify') }, ['التحقق من شهادة'])
    ]);
    body.appendChild(honesty);
  });
  return host;
}

/* ---------------- one track ---------------- */

export function careerTrack(ctx, trackId) {
  const host = el('div', { class: 'stack' });
  const body = el('div', { class: 'stack' });
  host.appendChild(el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start', onclick: () => ctx.go('#/career') }, ['→ إنجليزي الشغل']));
  host.appendChild(body);

  withCareer(ctx, body, (career) => {
    const track = trackById(career, trackId);
    if (!track) {
      body.appendChild(el('div', { class: 'card' }, [el('p', { class: 'card-sub', text: 'المسار ده مش موجود.' })]));
      return;
    }
    const level = levelOf(ctx.state);
    const gate = gateFor(track, level);
    const prog = trackProgress(ctx.state, track);
    const titles = titlesOf(track);

    body.appendChild(el('div', { class: 'stack' }, [
      el('p', { class: 'screen-title', text: track.ar }),
      el('p', { class: 'card-sub', text: track.target }),
      el('p', { class: 'screen-sub', text: `${fmt.n(track.weeks)} أسابيع · ${fmt.n(prog.units.length)} درس · من ${track.entry}` })
    ]));

    body.appendChild(el('div', { class: 'card stack' }, [
      el('div', { class: 'row-between' }, [
        el('p', { class: 'card-title', text: 'جاهزيتك للمسار' }),
        el('span', { class: 'pill' + (prog.readiness >= 70 ? ' good' : ''), text: `${fmt.n(prog.readiness)}٪` })
      ]),
      meter(prog.readiness),
      el('p', { class: 'card-sub', text: [
        `دروس ${fmt.n(prog.unitsDone)}/${fmt.n(prog.units.length)}`,
        prog.scenes.length ? `مشاهد ${fmt.n(prog.scenesDone)}/${fmt.n(prog.scenes.length)}` : '',
        track.exam ? `${shortOf(career, track.exam)} ${prog.exam && Number.isFinite(prog.exam.best) ? `${fmt.n(prog.exam.best)}٪` : 'لسه'}` : ''
      ].filter(Boolean).join(' · ') }),
      el('p', { class: 'card-sub', text: track.exam
        ? `الرقم ده عن شغل المسار نفسه: دروسك، مشاهدك، وآخر ${shortOf(career, track.exam)}. مش تقييم من جهة توظيف.`
        : 'الرقم ده عن الدروس اللي خلّصتها في الأساس المشترك. مش تقييم من جهة توظيف.' })
    ]));

    /* diagnostic: only the tracks that have one */
    const diag = (ctx.state.careerDiag && ctx.state.careerDiag[track.id]) || null;
    const diagExam = examById(career, `diag-${track.id}`);
    if (diagExam) body.appendChild(el('div', { class: 'card stack' }, [
      el('div', { class: 'row-between' }, [
        el('p', { class: 'card-title', text: 'اختبار البداية' }),
        el('span', { class: 'pill' + (diag ? ' good' : ''), text: diag ? `قال ${diag.level}` : `${fmt.n(diagExam.minutes || 20)} دقيقة` })
      ]),
      el('p', { class: 'card-sub', text: diag
        ? `آخر مرة: ${fmt.n(diag.pct)}٪ · ناقص عندك: ${(diag.missing || []).length ? diag.missing.join('، ') : 'مفيش، الستة موجودين'}`
        : (diagExam.intro || 'اختبار قصير بيقولنا انت جاهز لإيه.') }),
      el('button', { class: 'btn btn-block', onclick: () => ctx.go(`#/career/diag/${track.id}`) }, [diag ? 'اعمله تاني' : 'ابدأ الاختبار'])
    ]));

    /* the weeks and their lessons */
    (track.weeksList || []).forEach((week) => {
      const rows = el('div', { class: 'rows' });
      (week.units || []).forEach((entry, n) => {
        const unitId = typeof entry === 'string' ? entry : entry.id;
        const done = lessonDone(ctx.state, unitId);
        rows.appendChild(el('button', {
          class: 'rowitem',
          onclick: () => ctx.go(`#/unit/${unitId}/career/${track.id}`)
        }, [
          el('span', { class: 'rowitem-n' + (done ? ' done' : ''), text: done ? '✓' : String(n + 1) }),
          el('span', { class: 'rowitem-main' }, [
            el('b', { text: titles[unitId] || unitId }),
            el('small', { text: done ? 'خلصتها' : 'لسه' })
          ])
        ]));
      });
      body.appendChild(el('div', { class: 'card stack' }, [
        el('div', { class: 'row-between' }, [
          el('p', { class: 'card-title', text: `أسبوع ${fmt.n(week.n)} · ${week.ar}` }),
          el('span', { class: 'pill', text: week.en || '' })
        ]),
        rows
      ]));
    });

    /* the work scenes */
    const sceneRows = el('div', { class: 'rows' });
    (track.scenes || []).forEach((sceneId) => {
      const scene = sceneById(career, sceneId);
      if (!scene) return;
      const done = !!(ctx.state.real && ctx.state.real[sceneId]);
      sceneRows.appendChild(el('button', {
        class: 'rowitem',
        onclick: () => ctx.go(`#/career/scene/${sceneId}`)
      }, [
        el('span', { class: 'rowitem-n' + (done ? ' done' : ''), text: done ? '✓' : '▶' }),
        el('span', { class: 'rowitem-main' }, [
          el('b', { text: scene.ar }),
          el('small', { text: `${scene.place || ''} · ${fmt.n((scene.steps || []).length)} ردود` })
        ])
      ]));
    });
    if ((track.scenes || []).length) body.appendChild(el('div', { class: 'card stack' }, [
      el('p', { class: 'card-title', text: 'مشاهد شغل' }),
      el('p', { class: 'card-sub', text: 'مشاهدة مقابلة حقيقية باختيارات، وكل اختيار وسببه. مكتوبة عشان تتقطع كليب بعدين من غير تصوير تاني.' }),
      sceneRows,
      track.shift ? el('button', { class: 'btn btn-block', onclick: () => ctx.go(`#/career/shift/${track.shift}`) }, ['الشيفت: المشاهد ورا بعض بساعة']) : null
    ]));

    /* the final assessment */
    const exam = track.exam ? examById(career, track.exam) : null;
    const best = prog.exam && Number.isFinite(prog.exam.best) ? prog.exam.best : null;
    if (exam) body.appendChild(el('div', { class: 'card stack' }, [
      el('div', { class: 'row-between' }, [
        el('p', { class: 'card-title', text: (exam && exam.title) || 'المقابلة التجريبية' }),
        el('span', { class: 'pill' + (best !== null && best >= (exam ? exam.passMark : 70) ? ' good' : ''), text: best !== null ? `${fmt.n(best)}٪` : `${fmt.n(exam ? exam.minutes : 25)} دقيقة` })
      ]),
      el('p', { class: 'card-sub', text: exam ? exam.intro : '' }),
      el('button', { class: 'btn btn-primary btn-block', onclick: () => ctx.go(`#/career/exam/${track.id}`) }, [best !== null ? 'اعملها تاني' : ((exam && exam.cta) || 'ابدأ المقابلة')])
    ]));

    body.appendChild(el('div', { class: 'card stack' }, [
      el('p', { class: 'card-title', text: 'التقرير' }),
      el('p', { class: 'card-sub', text: 'إيه اللي بقى تقدر تعمله، وإيه اللي مسؤول التوظيف هيلاحظه، وخطة أسبوعين.' }),
      el('button', { class: 'btn btn-block', onclick: () => ctx.go(`#/career/report/${track.id}`) }, ['افتح التقرير'])
    ]));

    const cert = certificateOf(ctx.state, track.id);
    if (track.exam) body.appendChild(el('div', { class: 'card stack' }, [
      el('div', { class: 'row-between' }, [
        el('p', { class: 'card-title', text: 'الشهادة' }),
        el('span', { class: 'pill' + (cert ? ' good' : ''), text: cert ? 'صادرة' : 'بعد الاختبار' })
      ]),
      el('p', { class: 'card-sub', text: 'سجل إنك خلّصت المسار والاختبار في التطبيق ده، بكود يتأكد إنه متعدلش. مش مؤهل معتمد ومش شهادة CEFR.' }),
      el('button', { class: 'btn btn-block', onclick: () => ctx.go(`#/career/cert/${track.id}`) }, [cert ? 'شوف الشهادة' : 'الشهادة والتحقق'])
    ]));
  });
  return host;
}

/* Career lessons are content/units/<id>.json like every other lesson, but they are not in the
   general course's registry: src/units.js drives the 12-week plan, and a career unit must never
   appear there as a day's lesson. Their titles come from the career index instead. */
function titlesOf(track) {
  const out = {};
  (track.weeksList || []).forEach((w) => (w.units || []).forEach((u) => {
    if (typeof u === 'string') out[u] = u;
    else out[u.id] = u.title || u.id;
  }));
  return out;
}

/* ---------------- a single work scene ---------------- */

export function careerScene(ctx, sceneId) {
  const host = el('div', { class: 'stack' });
  const body = el('div', { class: 'stack' });
  host.appendChild(el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start', onclick: () => ctx.go('#/career/interviews') }, ['→ المسار']));
  host.appendChild(body);

  withCareer(ctx, body, (career) => {
    const scene = sceneById(career, sceneId);
    if (!scene) {
      body.appendChild(el('div', { class: 'card' }, [el('p', { class: 'card-sub', text: 'المشهد ده مش موجود.' })]));
      return;
    }
    const steps = (scene.steps || []).filter((s) => s && s.them);
    let i = 0;
    let picked = null;
    let ok = 0;
    const voice = ctx.state.voice || 'f';

    const draw = () => {
      clear(body);
      if (i >= steps.length) {
        ctx.state.real = ctx.state.real || {};
        ctx.state.real[scene.id] = true;
        ctx.state.careerLog = ctx.state.careerLog || {};
        ctx.state.careerLog[scene.id] = { ok, total: steps.length, at: Date.now() };
        ctx.save();
        body.appendChild(el('div', { class: 'card stack' }, [
          el('p', { class: 'card-title', text: `${fmt.n(ok)} من ${fmt.n(steps.length)} ردود صح` }),
          el('p', { class: 'card-sub', text: ok === steps.length
            ? 'المشهد كله صح. جرّبه في الشيفت مع الساعة عشان تحس بالضغط.'
            : 'الردود الغلط هنا مش أخطاء إنجليزي: كل واحد منهم بيكلّف حاجة في المقابلة. اقرا السبب وجرّب تاني.' }),
          el('button', { class: 'btn btn-primary btn-block', onclick: () => { i = 0; picked = null; ok = 0; draw(); } }, ['جرّبه تاني']),
          el('button', { class: 'btn btn-block', onclick: () => ctx.go('#/career/interviews') }, ['→ المسار'])
        ]));
        return;
      }
      body.appendChild(el('p', { class: 'screen-sub', text: sceneStepLabel(scene, i, steps.length) }));
      body.appendChild(sceneView(ctx, {
        step: steps[i],
        picked,
        voice,
        onPick: (n, o) => { picked = n; if (o.ok) ok += 1; draw(); },
        onRetry: () => { picked = null; draw(); },
        onNext: () => { picked = null; i += 1; draw(); }
      }));
    };
    draw();
  });
  return host;
}

/* ---------------- the shift: scenes back to back, with a clock ---------------- */

export function careerShift(ctx, shiftId) {
  const host = el('div', { class: 'stack' });
  const body = el('div', { class: 'stack' });
  host.appendChild(el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start', onclick: () => ctx.go('#/career/interviews') }, ['→ المسار']));
  host.appendChild(body);

  withCareer(ctx, body, (career) => {
    const shift = (career.shifts || []).find((s) => s.id === shiftId);
    if (!shift) {
      body.appendChild(el('div', { class: 'card' }, [el('p', { class: 'card-sub', text: 'الشيفت ده مش موجود.' })]));
      return;
    }
    const queue = (shift.scenes || []).map((id) => sceneById(career, id)).filter(Boolean);
    const voice = ctx.state.voice || 'f';
    let qi = 0;
    let si = 0;
    let picked = null;
    let ok = 0;
    let total = 0;
    let counted = false;
    const clock = startClock((shift.minutes || 12) * 60);

    const draw = () => {
      clear(body);
      body.appendChild(clock.node);
      if (qi >= queue.length) {
        clock.stop();
        ctx.state.real = ctx.state.real || {};
        queue.forEach((s) => { ctx.state.real[s.id] = true; });
        ctx.state.careerLog = ctx.state.careerLog || {};
        ctx.state.careerLog[shift.id] = { ok, total, at: Date.now() };
        ctx.save();
        const pct = total ? Math.round((ok / total) * 100) : 0;
        body.appendChild(el('div', { class: 'card stack' }, [
          el('p', { class: 'card-title', text: `خلص الشيفت: ${fmt.n(ok)} من ${fmt.n(total)}` }),
          el('div', { class: 'row-between' }, [
            el('p', { class: 'card-sub', text: 'جودة الردود' }),
            el('span', { class: 'pill' + (pct >= 70 ? ' good' : ''), text: `${fmt.n(pct)}٪` })
          ]),
          meter(pct),
          el('p', { class: 'card-sub', text: shift.note || '' }),
          el('button', { class: 'btn btn-primary btn-block', onclick: () => { qi = 0; si = 0; ok = 0; total = 0; picked = null; ctx.render(); } }, ['شيفت تاني']),
          el('button', { class: 'btn btn-block', onclick: () => ctx.go(`#/career/report/${shift.track}`) }, ['شوف التقرير'])
        ]));
        return;
      }
      const scene = queue[qi];
      const steps = (scene.steps || []).filter((s) => s && s.them);
      if (si >= steps.length) { qi += 1; si = 0; picked = null; counted = false; draw(); return; }
      body.appendChild(el('p', { class: 'screen-sub', text: `مشهد ${fmt.n(qi + 1)} من ${fmt.n(queue.length)} · ${scene.ar}` }));
      body.appendChild(sceneView(ctx, {
        step: steps[si],
        picked,
        voice,
        /* the first answer on a beat is the one that counts: a retry is how the scene teaches,
           not a second chance at the score */
        onPick: (n, o) => {
          picked = n;
          if (!counted) { counted = true; total += 1; if (o.ok) ok += 1; }
          draw();
        },
        onRetry: () => { picked = null; draw(); },
        onNext: () => { picked = null; counted = false; si += 1; draw(); },
        nextLabel: si + 1 >= steps.length && qi + 1 >= queue.length ? 'شوف النتيجة' : 'التالي'
      }));
    };
    draw();
  });
  return host;
}

/* ---------------- the diagnostic and the final assessment ----------------
   One runner for both: the diagnostic is the same six families with shorter asks, so the code
   path, the scoring and the saved record are identical. */

export function careerExam(ctx, trackId, opts = {}) {
  const diag = !!opts.diag;
  const host = el('div', { class: 'stack' });
  const body = el('div', { class: 'stack' });
  host.appendChild(el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start', onclick: () => ctx.go(`#/career/${trackId}`) }, ['→ المسار']));
  host.appendChild(body);

  withCareer(ctx, body, (career) => {
    const track = trackById(career, trackId);
    const exam = examById(career, diag ? `diag-${trackId}` : (track && track.exam));
    if (!exam) {
      body.appendChild(el('div', { class: 'card' }, [el('p', { class: 'card-sub', text: 'الاختبار ده مش موجود.' })]));
      return;
    }
    const blocks = exam.blocks || [];
    const answers = {};
    let index = 0;
    const clock = startClock((exam.minutes || 25) * 60);

    const finish = () => {
      clock.stop();
      const result = scoreExam(exam, answers);
      const verdict = verdictOf(result.pct, exam);
      if (diag) {
        ctx.state.careerDiag = ctx.state.careerDiag || {};
        const missing = result.blocks.filter((b) => b.hit < b.total).map((b) => blockFamily(exam, b.id));
        ctx.state.careerDiag[trackId] = {
          level: diagLevel(result.pct),
          pct: result.pct,
          missing: [...new Set(missing)],
          at: Date.now()
        };
      } else {
        ctx.state.careerExams = ctx.state.careerExams || {};
        const prev = ctx.state.careerExams[exam.id];
        ctx.state.careerExams[exam.id] = {
          best: Math.max(result.pct, prev && Number.isFinite(prev.best) ? prev.best : 0),
          last: result.pct,
          verdict: verdict.id,
          dims: result.dims,
          blocks: result.blocks.map((b) => ({ id: b.id, ar: b.ar, hit: b.hit, total: b.total, words: b.words, inRange: b.inRange })),
          at: Date.now()
        };
      }
      ctx.save();
      clear(body);
      body.appendChild(el('div', { class: 'card stack' }, [
        el('div', { class: 'row-between' }, [
          el('p', { class: 'card-title', text: `${fmt.n(result.pct)}٪` }),
          el('span', { class: 'pill' + (verdict.id === 'advance' ? ' good' : ''), text: verdict.ar })
        ]),
        meter(result.pct),
        el('p', { class: 'card-sub', text: verdict.note }),
        diag
          ? el('p', { class: 'card-sub', text: `التقدير من الاختبار: ${diagLevel(result.pct)}. القسم بيتفتح على أعلى تقدير بين ده وبين اختبار المستوى العام.` })
          : null
      ]));
      const dims = el('div', { class: 'card stack' }, [
        el('p', { class: 'card-title', text: 'الأجزاء' }),
        ...result.dims.map((d) => el('div', { class: 'stack', style: 'gap:4px' }, [
          el('div', { class: 'row-between' }, [
            el('p', { class: 'card-sub', text: d.ar }),
            el('span', { class: 'pill' + (d.score >= 70 ? ' good' : ''), text: `${fmt.n(d.score)}٪` })
          ]),
          meter(d.score)
        ]))
      ]);
      body.appendChild(dims);

      const weak = result.blocks.filter((b) => b.hit < b.total || !b.inRange);
      if (weak.length) {
        body.appendChild(el('div', { class: 'card stack' }, [
          el('p', { class: 'card-title', text: 'الأجزاء اللي ناقصة' }),
          ...weak.map((b) => el('div', { class: 'stack', style: 'gap:2px' }, [
            el('p', { class: 'card-sub', text: `${b.ar} · ${fmt.n(b.words)} كلمة${b.inRange ? '' : ' (طول مش مظبوط)'}` }),
            ...b.checks.filter((c) => !c.ok).map((c) => el('p', { class: 'card-sub', text: `ناقص: ${c.ar}` }))
          ]))
        ]));
      }

      body.appendChild(el('div', { class: 'card stack' }, [
        el('p', { class: 'card-title', text: 'اللي الاختبار مش بيقيسه' }),
        el('p', { class: 'card-sub', text: 'ده تصحيح على نص مكتوب: الشكل، والدليل، والطول، والتراكيب. مش بيقيس النطق ولا الأداء تحت ضغط الوقت ولا نبرة الصوت. الحاجات دي بتتدرّب في الدروس (كتل التسجيل) وبتتحس في الشيفت.' })
      ]));

      body.appendChild(el('button', { class: 'btn btn-primary btn-block', onclick: () => ctx.go(`#/career/report/${trackId}`) }, ['افتح التقرير']));
      body.appendChild(el('button', { class: 'btn btn-block', onclick: () => ctx.render() }, ['جرّبه تاني']));
    };

    const draw = () => {
      clear(body);
      body.appendChild(clock.node);
      if (index >= blocks.length) { finish(); return; }
      const block = blocks[index];
      body.appendChild(el('p', { class: 'screen-sub', text: `${exam.ar} · ${fmt.n(index + 1)} من ${fmt.n(blocks.length)}` }));
      const input = el('textarea', {
        class: 'nb-textarea',
        dir: 'ltr',
        rows: '6',
        placeholder: 'اكتب إجابتك زي ما هتقولها'
      });
      input.value = answers[block.id] || '';
      input.addEventListener('input', () => { answers[block.id] = input.value; });
      body.appendChild(el('div', { class: 'card stack' }, [
        el('p', { dir: 'ltr', style: 'font-weight: 600', text: block.them.en }),
        el('p', { class: 'card-sub', text: block.them.ar }),
        el('p', { class: 'card-sub', text: block.ask })
      ]));
      body.appendChild(input);
      body.appendChild(el('button', {
        class: 'btn btn-primary btn-block',
        onclick: () => {
          answers[block.id] = input.value;
          index += 1;
          draw();
        }
      }, [index + 1 >= blocks.length ? 'شوف نتيجتك' : 'التالي']));
      if (index > 0) {
        body.appendChild(el('button', {
          class: 'btn btn-block',
          onclick: () => { answers[block.id] = input.value; index -= 1; draw(); }
        }, ['→ اللي فات']));
      }
    };
    draw();
  });
  return host;
}

/* what a track's final assessment is called, in one or two words: an interview, a ticket queue */
function shortOf(career, examId) {
  const exam = examById(career, examId);
  return (exam && exam.short) || 'مقابلة تجريبية';
}

/* which of the six families a block belongs to, for the diagnostic's "what you do not have yet" */
function blockFamily(exam, blockId) {
  const order = ['عرّف نفسك', 'سطر من الـ CV', 'حكاية STAR', 'الشغل نفسه', 'الراتب والإقفال', 'تصليح إجابة'];
  const n = (exam.blocks || []).findIndex((b) => b.id === blockId);
  return order[n] || blockId;
}

function diagLevel(pct) {
  if (pct >= 85) return 'B2';
  if (pct >= 70) return 'B1+';
  if (pct >= 40) return 'B1';
  return 'A2';
}

/* ---------------- the report ---------------- */

export function careerReport(ctx, trackId) {
  const host = el('div', { class: 'stack' });
  const body = el('div', { class: 'stack' });
  host.appendChild(el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start', onclick: () => ctx.go(`#/career/${trackId}`) }, ['→ المسار']));
  host.appendChild(body);

  withCareer(ctx, body, (career) => {
    const track = trackById(career, trackId);
    if (!track) { body.appendChild(el('div', { class: 'card' }, [el('p', { class: 'card-sub', text: 'المسار ده مش موجود.' })])); return; }
    const prog = trackProgress(ctx.state, track);
    const titles = titlesOf(track);
    const mastery = ctx.state.mastery || {};
    const exam = prog.exam;

    body.appendChild(el('div', { class: 'stack' }, [
      el('p', { class: 'screen-title', text: `تقرير ${track.ar}` }),
      el('p', { class: 'screen-sub', text: 'اللي بقى تقدر تعمله، واللي مسؤول التوظيف هيلاحظه، وخطة أسبوعين.' })
    ]));

    body.appendChild(el('div', { class: 'card stack' }, [
      el('div', { class: 'row-between' }, [
        el('p', { class: 'card-title', text: 'جاهزيتك' }),
        el('span', { class: 'pill' + (prog.readiness >= 70 ? ' good' : ''), text: `${fmt.n(prog.readiness)}٪` })
      ]),
      meter(prog.readiness),
      el('p', { class: 'card-sub', text: `دروس ${fmt.n(prog.unitsDone)}/${fmt.n(prog.units.length)} · مشاهد ${fmt.n(prog.scenesDone)}/${fmt.n(prog.scenes.length)} · مقابلة ${exam && Number.isFinite(exam.best) ? `${fmt.n(exam.best)}٪` : 'لسه'}` })
    ]));

    /* can-do per family, straight from the mastery rows the unit engine writes */
    const rows = el('div', { class: 'stack' });
    (track.families || []).forEach((family) => {
      const states = (family.objectives || []).map((id) => {
        const row = mastery[id];
        if (!row) return 'لسه';
        if (row.retention) return 'متقن';
        if (row.production) return 'بيعمله';
        if (row.recognition) return 'بيعرفه';
        return 'لسه';
      });
      const best = states.includes('متقن') ? 'متقن' : states.includes('بيعمله') ? 'بيعمله' : states.includes('بيعرفه') ? 'بيعرفه' : 'لسه';
      rows.appendChild(el('div', { class: 'row-between' }, [
        el('p', { class: 'card-sub', text: family.ar }),
        el('span', { class: 'pill' + (best === 'متقن' || best === 'بيعمله' ? ' good' : ''), text: best })
      ]));
    });
    body.appendChild(el('div', { class: 'card stack' }, [
      el('p', { class: 'card-title', text: 'تقدر تعمل إيه' }),
      el('p', { class: 'card-sub', text: 'ده من إتقانك في الدروس نفسها: عرف ← عمل ← ثبت في المراجعة.' }),
      rows
    ]));

    /* what a screener notices: the lowest dimensions of the last mock, named plainly */
    if (exam && Array.isArray(exam.dims)) {
      const low = exam.dims.slice().sort((a, b) => a.score - b.score).slice(0, 3);
      body.appendChild(el('div', { class: 'card stack' }, [
        el('p', { class: 'card-title', text: 'اللي مسؤول التوظيف هيلاحظه' }),
        el('p', { class: 'card-sub', text: 'أول دقيقة في أي مقابلة بتتقرأ بالحاجات دي. دي أضعف تلاتة عندك في آخر مقابلة تجريبية:' }),
        ...low.map((d) => el('div', { class: 'row-between' }, [
          el('p', { class: 'card-sub', text: d.ar }),
          el('span', { class: 'pill', text: `${fmt.n(d.score)}٪` })
        ]))
      ]));
    } else {
      body.appendChild(el('div', { class: 'card stack' }, [
        el('p', { class: 'card-title', text: 'اللي مسؤول التوظيف هيلاحظه' }),
        el('p', { class: 'card-sub', text: 'لسه معمولتش المقابلة التجريبية. بعد ما تعملها، الجزء ده يقولك أول حاجة بيشوفها فيك.' })
      ]));
    }

    /* the two-week plan: the next concrete things, each one a tap away */
    const plan = [];
    (track.weeksList || []).forEach((week) => (week.units || []).forEach((entry) => {
      const id = typeof entry === 'string' ? entry : entry.id;
      if (!lessonDone(ctx.state, id) && plan.length < 6) plan.push({ id, label: titles[id] || id, route: `#/unit/${id}/career/${track.id}` });
    }));
    (track.scenes || []).forEach((id) => {
      const scene = sceneById(career, id);
      if (scene && !(ctx.state.real && ctx.state.real[id]) && plan.length < 8) plan.push({ id, label: scene.ar, route: `#/career/scene/${id}` });
    });
    if (!exam && plan.length < 9) plan.push({ id: 'exam', label: 'المقابلة التجريبية الأولى', route: `#/career/exam/${track.id}` });

    body.appendChild(el('div', { class: 'card stack' }, [
      el('p', { class: 'card-title', text: 'خطة أسبوعين' }),
      el('p', { class: 'card-sub', text: 'الترتيب اللي بعده: الدرس اللي بعده، والمشهد اللي بعده، وبعدهم المقابلة. كل واحدة دوسة.' }),
      ...(plan.length
        ? plan.map((item, n) => el('button', {
          class: 'rowitem',
          onclick: () => ctx.go(item.route)
        }, [
          el('span', { class: 'rowitem-n', text: String(n + 1) }),
          el('span', { class: 'rowitem-main' }, [el('b', { text: item.label }), el('small', { text: 'افتح' })])
        ]))
        : [el('p', { class: 'card-sub', text: 'خلّصت الدروس والمشاهد كلها. الباقي: المقابلة التجريبية، وبعدها الشهادة.' })])
    ]));

    body.appendChild(el('button', { class: 'btn btn-block', onclick: () => ctx.go(`#/career/cert/${track.id}`) }, ['الشهادة']));
  });
  return host;
}

/* ---------------- the certificate ---------------- */

export function careerCert(ctx, trackId) {
  const host = el('div', { class: 'stack' });
  const body = el('div', { class: 'stack' });
  host.appendChild(el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start', onclick: () => ctx.go(`#/career/${trackId}`) }, ['→ المسار']));
  host.appendChild(body);

  withCareer(ctx, body, (career) => {
    const track = trackById(career, trackId);
    const exam = track && examById(career, track.exam);
    const prog = track ? trackProgress(ctx.state, track) : null;
    const record = certificateOf(ctx.state, trackId);
    const best = prog && prog.exam && Number.isFinite(prog.exam.best) ? prog.exam.best : null;
    const pass = exam ? exam.passMark : 70;

    body.appendChild(el('div', { class: 'stack' }, [
      el('p', { class: 'screen-title', text: 'الشهادة' }),
      el('p', { class: 'screen-sub', text: 'سجل إنك خلّصت المسار والاختبار في التطبيق ده. مش مؤهل معتمد، ومش شهادة CEFR، ومفيش جهة توظيف بتعترف بيها.' })
    ]));

    if (record) {
      body.appendChild(el('div', { class: 'card stack' }, [
        el('p', { class: 'card-title', text: record.name }),
        el('p', { class: 'card-sub', text: `${track.ar} · ${record.date} · ${fmt.n(record.score)}٪ في المقابلة التجريبية` }),
        el('p', { class: 'card-sub', text: 'الكود:' }),
        el('p', { dir: 'ltr', style: 'font-family: ui-monospace, monospace; font-size: var(--fs-small); word-break: break-all', text: record.code }),
        el('button', {
          class: 'btn btn-block',
          onclick: async () => {
            try {
              await navigator.clipboard.writeText(record.code);
              toast('الكود اتنسخ');
            } catch { toast('النسخ مش متاح هنا. الكود مكتوب فوق، اقدر تنسخه بإيدك.'); }
          }
        }, ['انسخ الكود']),
        el('button', { class: 'btn btn-block', onclick: () => ctx.go('#/career/verify') }, ['صفحة التحقق'])
      ]));
      body.appendChild(el('div', { class: 'card stack' }, [
        el('p', { class: 'card-title', text: 'التحقق محتاج نت' }),
        el('p', { class: 'card-sub', text: 'صفحة التحقق بتفتح من التطبيق نفسه، وبتحتاج تحميل الصفحة مرة واحدة. الشهادة والكود محفوظين على الجهاز وبيشتغلوا أوفلاين.' })
      ]));
      return;
    }

    if (best === null || best < pass) {
      body.appendChild(el('div', { class: 'card stack' }, [
        el('p', { class: 'card-title', text: 'لسه' }),
        el('p', { class: 'card-sub', text: best === null
          ? 'الشهادة بتطلع بعد المقابلة التجريبية. ابدأها من المسار.'
          : `آخر نتيجة ${fmt.n(best)}٪ والنجاح من ${fmt.n(pass)}٪. جرّب تاني: الأجزاء اللي ناقصة مكتوبة في التقرير.` }),
        el('button', { class: 'btn btn-primary btn-block', onclick: () => ctx.go(`#/career/exam/${trackId}`) }, ['المقابلة التجريبية']),
        el('button', { class: 'btn btn-block', onclick: () => ctx.go(`#/career/report/${trackId}`) }, ['التقرير'])
      ]));
      return;
    }

    const name = el('input', { class: 'nb-textarea unit-input', dir: 'auto', placeholder: 'الاسم زي ما تحب يظهر على الشهادة', autocomplete: 'off' });
    body.appendChild(el('div', { class: 'card stack' }, [
      el('p', { class: 'card-title', text: 'طلّع الشهادة' }),
      el('p', { class: 'card-sub', text: `عدّيت المقابلة بـ ${fmt.n(best)}٪. اكتب الاسم اللي يظهر على الشهادة.` }),
      name,
      el('button', {
        class: 'btn btn-primary btn-block',
        onclick: () => {
          const value = String(name.value || '').trim();
          if (value.length < 3) { toast('اكتب الاسم الأول'); return; }
          const date = new Date().toLocaleDateString('en-GB');
          const id = `CE-${trackId.toUpperCase()}-${String(Date.now()).slice(-6)}`;
          const code = certCode({ name: value, track: track.ar, date, score: best, id });
          ctx.state.certificates = ctx.state.certificates || {};
          ctx.state.certificates[trackId] = { name: value, date, score: best, id, code, at: Date.now() };
          ctx.save();
          toast('الشهادة طلعت');
          ctx.render();
        }
      }, ['طلّع الشهادة'])
    ]));
  });
  return host;
}

export function careerVerify(ctx) {
  const host = el('div', { class: 'stack' });
  host.appendChild(el('button', { class: 'btn btn-ghost', style: 'justify-content:flex-start', onclick: () => ctx.go('#/career') }, ['→ إنجليزي الشغل']));
  host.appendChild(el('div', { class: 'stack' }, [
    el('p', { class: 'screen-title', text: 'التحقق من شهادة' }),
    el('p', { class: 'screen-sub', text: 'الصق كود الشهادة. التحقق بيحصل على الجهاز نفسه: الكود فيه السجل وتوقيعه، والصفحة بتتأكد إن الاتنين متطابقين.' })
  ]));
  const input = el('textarea', { class: 'nb-textarea', dir: 'ltr', rows: '3', placeholder: 'الصق الكود هنا' });
  const out = el('div', { class: 'stack' });
  host.appendChild(input);
  host.appendChild(el('button', {
    class: 'btn btn-primary btn-block',
    onclick: () => {
      clear(out);
      const result = certRead(input.value);
      if (!result.ok) {
        out.appendChild(el('div', { class: 'card stack' }, [
          el('p', { class: 'card-title', text: 'الكود مش صح' }),
          el('p', { class: 'card-sub', text: result.why })
        ]));
        return;
      }
      const d = result.data;
      out.appendChild(el('div', { class: 'card stack' }, [
        el('p', { class: 'card-title', text: 'الكود سليم ومتعدلش' }),
        el('p', { class: 'card-sub', text: `الاسم: ${d.n}` }),
        el('p', { class: 'card-sub', text: `المسار: ${d.t}` }),
        el('p', { class: 'card-sub', text: `التاريخ: ${d.d} · النتيجة: ${fmt.n(d.s)}٪` }),
        el('p', { class: 'card-sub', text: `الرقم: ${d.i}` }),
        el('p', { class: 'card-sub', text: 'ده بيتأكد إن السجل ده طلع من التطبيق ده ومحدش عدّل فيه. مش بيثبت مين الشخص اللي عمله، ومش مؤهل معتمد.' })
      ]));
    }
  }, ['اتأكد']));
  host.appendChild(out);
  return host;
}

/* the route table: main.js sends every #/career/... here */
export function careerRoute(ctx, rest) {
  const head = (rest && rest[0]) || '';
  const tail = (rest || []).slice(1);
  if (!head) return careerHub(ctx);
  if (head === 'verify') return careerVerify(ctx);
  if (head === 'scene') return careerScene(ctx, tail[0]);
  if (head === 'shift') return careerShift(ctx, tail[0]);
  if (head === 'diag') return careerExam(ctx, tail[0] || 'interviews', { diag: true });
  if (head === 'exam') return careerExam(ctx, tail[0] || 'interviews', { diag: false });
  if (head === 'report') return careerReport(ctx, tail[0] || 'interviews');
  if (head === 'cert') return careerCert(ctx, tail[0] || 'interviews');
  return careerTrack(ctx, head);
}
