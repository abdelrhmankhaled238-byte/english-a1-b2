# CURRICULUM IMPLEMENTATION TRACKER

Living document. Any agent resuming this work reads this file first. Update it at the end of every
stretch; never mark an item done that was not executed and verified.

Repo: `abdelrhmankhaled238-byte/english-a1-b2`, branch `main` is the deployed app.
Live: https://abdelrhmankhaled238-byte.github.io/english-a1-b2/
Owner: Abdo Khaled (A1 now, targeting B2, 15 min/day, phone, often offline, Egyptian Arabic).
Hard constraints: static PWA on GitHub Pages, no backend, no runtime AI, no API keys, offline must
work, drawn SVG icons only, one numeral system, existing learner data must never be lost.

Status legend: `[x]` done and verified · `[~]` partial · `[ ]` not started · `[!]` blocked on a
decision or on content that does not exist.

---

## Phase 1 — Audit  `[x]`

- [x] Read the whole codebase (main, store, plan, srs, stats, challenges, session, drills, tasks,
      weektests, checkpoints, speech, audio, all screens).
- [x] Counted the shipped curriculum with a script (words, audio coverage, lessons, exercises,
      readings, writing, tests, stories, placement).
- [x] Judged English naturalness: 30 random examples read by eye + a 16-pattern error regex over 480
      examples (0 hits).
- [x] Measured a performance baseline (FCP 156 ms local, 41 requests, 390 KB, 185 DOM nodes).
- [x] `docs/CURRICULUM_AUDIT.md` written with Critical/High/Medium/Low findings and an evidence line
      for each.

## Phase 2 — Blueprint  `[x]`

- [x] `docs/CEFR_CURRICULUM_MAP.md`: the hierarchy that exists, per-level inventory, derived can-do
      statements, the honest Pre-A1..C2 verdict (C1/C2 out of scope), target architecture and the
      first prerequisite chain.
- [x] `docs/PEDAGOGICAL_FOUNDATION.md`: principles applied, split into established evidence,
      engineering assumptions, and items that need human review.
- [x] `docs/LESSON_DESIGN_STANDARD.md`: the 10-stage cycle adapted to a 15-minute offline session.
- [x] `docs/ACTIVITY_DESIGN_STANDARD.md`: activity schema, allowed types, and the acceptance rules
      (no MCQ dominance, accepted variants, error categories, feedback template).

## Phase 3 — Pilot unit  `[~]`

Unit chosen: **w1u4 — «اعرف نفسك وعرّف غيرك»** (week 1, day 4; a/an, plural, this/that/these/those;
day-4 words: hundred, today, tomorrow, morning, night, time).

- [x] `content/units/w1u4.json` — unit file with objectives, prerequisites, stages, activities,
      accepted variants, error categories, hints, feedback text.
- [x] `src/screens/unit.js` — the stage engine (10 stages, deterministic, offline).
- [x] Route `#/unit/w1u4`; entry from اتعلم (week 1) and a direct link.
- [x] Additive learner state: `state.mastery` (per objective: recognition / production / retention),
      `state.objectives` (review schedule), `state.unitRuns` (per-run log). No migration needed.
- [x] Typed production with accepted variants, hint-then-retry, and error-category feedback.
- [x] Mastery check with a pass rule (5 of 6) and a re-teach branch on failure.
- [x] SRS scheduling from the unit: day-4 words graded from actual performance; objectives scheduled
      at +1/+3/+7 days.
- [x] Verified on a phone viewport, offline-capable (all assets precached), pushed live.
- [x] Verified twice end to end with a scripted walk-through on a 390x844 viewport:
      **correct path** 21 answers, 21 correct, 5 objectives recorded, 4 objective reviews scheduled
      (+1/+3/+7), 6 words written to the SRS, the writing saved to the notebook, XP 130 -> 140;
      **wrong path** with empty and misspelled answers: hint shown on the first attempt, the model
      and the rule on the second, 15 rows written to the mistake bank with their error category,
      and the mastery check failed instead of passing. Both runs were checked in `state`.

Known limitation of the pilot (recorded here so it is not mistaken for done): on a failed mastery
check the engine re-shows the missed notes and re-asks the **same** items, because there is only one
item per objective in the unit file. The standard requires a new form on retry. That needs a second
item bank per objective (content work) and is tracked in Phase 4 below.

## Phase 4 — Core mechanisms to upgrade next  `[ ]`

Ordered by the audit's severity, not by ease:

- [ ] Second item bank per objective so a failed mastery check re-asks a **new** form (see the pilot's
      known limitation above).

- [ ] **C2** Replace recognition weight in the weekly test and checkpoints: at least 40% of items
      typed production (fill from a word bank, transform, build, dictation) while keeping MCQ for
      fast retrieval checks.
- [ ] **C3** Extend `state.mastery` to every existing unit: on finishing a day, record which
      objectives the day's lesson covered and at what level (recognised / produced).
- [ ] **H3** Schedule grammar objectives in the same review queue as words, with a different
      retrieval format each time (transform -> build -> free sentence).
- [ ] **H4** Make review productive: due items are retrieved by typing or building, with recognition
      only as a fallback when the typed answer is wrong twice.
- [ ] **H2** Adopt the error taxonomy and feedback template from `ACTIVITY_DESIGN_STANDARD.md` in the
      existing session engine (not only in the new unit screen).
- [ ] **H9** Extend placement: add a 10-item listening section and a 5-item written production task;
      report per-skill strengths instead of one level string.
- [ ] **H1** Author 12 short dialogues (one per week) with gist + specific-information tasks. Audio is
      TTS, so each dialogue must ship as text + per-line clips; label it as generated audio.
- [ ] **H5** Build a graded reading library: 3 texts per week (one easy, one at level, one stretch),
      with tap-for-meaning and "save to review".
- [ ] **H6** Pronunciation strand: minimal pairs per level, word-stress marking, weak forms; mic use
      stays optional and never scored offline.
- [ ] **H7** Writing rubrics per level that check the target structure (e.g. B1 passive: does the
      paragraph contain one passive? does it use the past participle correctly?).

## Phase 5 — Curriculum expansion  `[~]`

- [x] Rebuild weeks 10-12 as real B2 (commit aaaaeb0 and 41573c4): one full B2 unit per week, each with
      a 200-300 word reading carrying gist, detail and inference questions, a discussion task with
      sentence starters, a writing task assessed against a rubric (task / organisation / range /
      accuracy), and a mastery check with a transfer item. Units: `w10u1` (career decision), `w11u1`
      (evidence and speculation), `w12u1` (interview and self-presentation).
      Verified by scripted walk-through on 390x844: reading 4/4, every typed answer accepted, the
      rubric correctly failed a short paragraph while passing organisation and range, mastery passed,
      objectives scheduled.
- [x] English body text renders LTR everywhere (41573c4): reading paragraphs, unit text, discussion
      prompts, typed answers, writing boxes, lesson examples, story text. Measured with computed style,
      not by eye.
- [x] **Week 1 is fully rebuilt at the new standard** (commits 81f0bb7, 79b0936 and the next batch):
      seven units, one per day, each with a situation, recorded input, two or three teaching notes,
      guided production, active retrieval by typing, a discussion task, writing assessed against a
      rubric, and a mastery check. Files: `content/units/w1u1..w1u7.json`. The day screen offers the
      day's own unit by name (`وحدة يوم N`), so it sits in his flow instead of behind the plan tab.
- [x] **Weeks 2-9 are rebuilt at the same standard** (commit 471c8e1): 56 units, `content/units/w2u1` …
      `w9u7`, seven per week, one per day, built from that day's own words and recorded example
      sentences plus one authored grammar point, discussion prompts and a writing task each. 82
      activities per week across the ten stages. `src/units.js` now holds one list of every unit, so
      the plan screen (`UNITS_BY_WEEK`) and the day screen (`UNITS_BY_DAY`) both read it instead of
      keeping a hard-coded map, and `sw.js` precaches all 66 unit files.
      Content defect found and fixed in the same pass: two generated build items (`w6u6.s8.a5`,
      `w8u7.s4.a2`) asked for a sentence containing a year that was not among their tiles, so they
      could not be completed. Every build item in all 66 units is now checked so its answer can be
      assembled from its own tiles.
      Verified by scripted walk-through: w2u1, w4u1, w6u4, w8u3, w8u7, w9u7 each reached the end
      card with every answer accepted and the rubric shown; week 2 and week 5 list seven unit cards;
      the day card reads `وحدة يوم 29 · الصحة والأكل والمقارنة · يوم 1` on week 5 day 1.
- [x] **Second question bank per objective, first pass** (commit 0409935): a failed mastery check no
      longer re-asks the identical item. On retry the engine swaps in a different item for the same
      objective, drawn from the practice already in that unit (`swapMasteryItems` in
      `src/screens/unit.js`), the button says `راجع وأعد الاختبار بأسئلة تانية`, and a short notice says
      the second attempt uses different questions on the same points. Coverage measured: 331 of 335
      mastery items have a different item available for their objective. Verified on `w2u1`: the retry
      replaced four of the five items (`s5.a1`, `s5.a2`, `s4.a1`, `s4.a2` in place of `s8.a1`-`s8.a4`).
- [x] Second question bank, second pass: the three objectives that had no spare item now have one
      (`w1u3` plural → `w1u3.s5.a4`, `w1u5` time phrase → `w1u5.s5.a4`, `w12u1` interview experience →
      `w12u1.s7.a1`). Measured after the change: 335 mastery items, 0 without a spare item.
- [ ] Pre-A1 survival module (see map section 5).
- [ ] Add the missing grammar spine items listed in the map (used to, purpose, so/such, too/enough,
      as...as, participle clauses, question tags, phrasal verbs).

## Phase 6 — QA  `[ ]`

- [x] Content checks shipped as `tools/check-content.mjs` (commit next): parses every unit, checks
      unit id matches the file name, unique activity ids across all 66 files, pick items have at least
      two options with the answer among them and no duplicates, build items can be assembled from
      their own tiles, typed items carry accepted variants, every activity points at an objective the
      unit declares, every unit has a mastery stage of at least five items and an independent writing
      stage, and `sw.js` precaches exactly the unit files on disk. It exits non-zero on failure, so a
      push can be gated on it. First run found one real defect and it is fixed: `w11u1.s1.a1` used
      `obj.b2.past-perfect`, which the unit never declared, so that answer was never recorded against
      an objective; the objective is now declared.
- [ ] The rest of the original QA item:
      (ids unique, answer keys present, options >= 2, accepted variants non-empty, audio hash present
      for every word and example, no duplicate sentences, no Latin letters in Arabic fields).
- [x] Schema validation shipped: `tools/unit.schema.json` plus a dependency-free validator inside
      `tools/check-content.mjs`. It checks unit id, week, day, title, level enum, at least one learning
      objective with a skill from the app's own skill list (`src/stats.js`), and every stage and
      activity shape (stage name enum, activity id, type enum, prompt, answers, options, tiles).
      Its first run caught that the schema had to use the app's `vocab`, not `vocabulary`.
- [x] Regression sweep shipped: `tools/sweep.py` opens 43 routes on a 390x844 viewport with a seeded
      state and fails on an empty screen or a console error. Last run: 43 routes, 0 problems, no
      console errors. Routes cover اليوم، اتعلم (all weeks), day screens in weeks 1/4/9, units in
      weeks 1/4/9/10/12, the four session kinds plus review and mistakes, drill, progress, account,
      notebook, words, level, real, stories/scenes/songs, reading, writing, order, sounds, week tests
      1 and 12, the three checkpoints, scenarios, missions and onboarding.
- [x] Migrated-state run shipped as `tools/check-migration.py`: it seeds the old app's keys
      (`b2prog.v1` with points, day points, finished-task masks, position and week list; `b2srs.v1`-`v4`
      with four word records; `b2mis.v1` with one mistake row), reloads, and checks the result. Last
      run: 130 points kept, 2 day entries, 7 finished-task marks, position day 2, all 4 word records
      merged newest-due-wins, the mistake row normalized to `{kind,q,answer,options,chosen,n,at}`,
      the old keys left in place, and اليوم / تقدمي / اتمرن / اتعلم / a unit / حسابي all drew.

## Phase 7 — Evaluation  `[ ]`

- [x] `docs/PERFORMANCE_REPORT.md` written with measured numbers: first contentful paint 236 ms cold
      and 180 ms warm at 390x844 against the deployed site, DOMContentLoaded 165/132 ms, 45 resources
      on a first visit, 115 precache entries about 1.5 MB, 12 MB of audio cached only as it is played,
      and an offline reload that served the app with zero failed requests. It states what was not
      measured: no real phone, no iOS Safari, no slow-connection profile, no Lighthouse score, and
      transfer size unreadable cross-origin.
- [x] `docs/FINAL_VALIDATION_REPORT.md` written from real evidence only: the automated content
      checks, 25 units driven end to end (at least two per week), the wrong-answer and failed-mastery
      paths, the offline reload, and the screenshots inspected. It lists what was not validated (no
      real device, no teacher review, no learner data, no full route sweep yet, no JSON Schema) and
      makes no proficiency claim.
- [x] `docs/ASSESSMENT_FRAMEWORK.md` written and checked against the code: what is measured at word,
      activity, objective, unit and week level; how typed answers are classified; the mastery pass
      mark as it actually stands (4 of 5 in 62 units, 5 of 6 in three, 6 of 7 in one); how assisted
      answers behave; the four rubric criteria and what they cannot judge; the weekly test's four
      produced items and the 80% unlock; the spaced-repetition rules; and an explicit list of what
      the app does not claim (no level, no proficiency estimate, no score from speech).
- [x] `docs/ADAPTIVE_LEARNING_DESIGN.md` written and checked against the code: what adapts (review
      history, per-skill accuracy, mistake bank, objective outcomes, onboarding minutes and weak
      skill), how the day's plan is cut by priority and reordered, the hint ladder and the second
      question bank, and an explicit list of what does not adapt on purpose (syllabus order,
      difficulty inside a unit, nothing decided by a model at runtime).
- [x] `docs/CONTENT_QUALITY_STANDARD.md` written: the ten stages, the mechanical rules the checker
      enforces, the editorial rules with their reasons, what each CEFR level may contain, the review
      checklist for a new batch, and a counted list of what differs between units. It records one
      real gap honestly: only 15 of the 66 units open on a scripted scene (week 1 and the first day
      of each later week); days 2-7 of weeks 2-9 open on the recorded input instead. Authoring the 51
      missing dialogues is open work, and generating them from the day's word list was rejected
      because it produces unrelated sentences labelled as a conversation.

---

## Decisions taken (with the reason)

1. **Units are additive files, not a rewrite of `weeks.json`.** The existing day flow keeps working
   for all 84 days while units are introduced one at a time. A missing unit file is not an error.
2. **No new storage key.** Mastery, objective schedules and unit runs live inside `b2state.v1`, so
   there is no second migration path and the backup/restore in حسابي keeps working untouched.
3. **C1/C2 are out of scope** and must be said in-app rather than faked.
4. **Audio stays generated.** No licensed audio may be shipped; every new line either has a shipped
   clip or falls back to the device voice, and the UI must not call generated audio "recorded".
5. **No UI redesigns.** A unit may add the components it needs (tiles, chat lines, stage bar) using
   the existing tokens; it may not restyle the app.

## Known limitations to keep in mind

- All audio is TTS (2 en-US voices). Listening variety is a content problem, not a code problem.
- The mic needs network + a Chromium recogniser; offline speaking practice is self-assessment only,
  by design, and must never show a fabricated score.
- No frequency list is bundled, so vocabulary prioritisation cannot be validated offline.
- Human educational review has not happened for any of this; the docs say so where it matters.

## Scene authoring progress (restart here)

Every unit is meant to open on an authored scene: six to eight lines, the day's own words, the
week's target structure, Egyptian Arabic glosses, and one listening pick answered from the dialogue.

| Week | Scenes done | Commits | Verified |
| --- | --- | --- | --- |
| 1 | all 7 days (original build) | 81f0bb7, 79b0936, fe4f25e | yes |
| 2 | days 2-7 | abf505a | w2u4, w2u7 driven end to end |
| 3 | days 2-7 | e7d7aa3 | w3u2, w3u5 driven end to end |
| 4 | days 2-7 | 8e689a2 | w4u2, w4u6 driven end to end |
| 5 | days 2-7 | 9cd7cff | w5u2, w5u7 driven end to end |
| 6 | days 2-7 | 9cd7cff+ | w6u2, w6u6 driven end to end |
| 7 | days 2-7 | 9cd7cff+ | w7u3, w7u7 driven end to end |
| 8 | days 2-7 | next commit | w8u3, w8u6 driven end to end |
| 9 | days 2-7 | next commit | w9u2, w9u5 driven end to end |

All 63 non-B2 units now open on an authored scene. Weeks 10-12 open on their reading stage by
 design. Next jobs are the docs, the schema validation and regression sweep, then the third item
 for the four objectives whose retry still repeats. Weeks 10-12 open on their reading stage by design, not on a scene.

---

## Video layer (added 14 December 2026)

A separate strand, so it is not confused with the unit rebuild above.

- `docs/VIDEO_LEARNING_FOUNDATION.md` — what the evidence supports, cited; where the brief asks for more
  than it gives; the caption decision and what would change it.
- `docs/VIDEO_CURRICULUM_AUDIT.md` — the app counted for this purpose. The two numbers that matter:
  **96.9%** of the units' input items have a shipped recorded clip, **12.3%** of their authored dialogue
  lines do. The video layer is built on the first number and is honest about the second.
- `docs/VIDEO_PRODUCTION_STANDARD.md` — the eight stages on a phone, the timeline format, seven producible
  formats, the 100-point rubric (90 to ship, nine critical errors), and the steps that would need an
  external video service.
- `docs/VIDEO_PRODUCTION_MANIFEST.md` — the resumable record: what is built, its score, its open items.

Rule the video layer keeps: a lesson replaces at most the situation and input stages of a unit, adds one
transfer beat, and never replaces retrieval, guided practice, the mastery check or the review schedule.

State: Batch 1 (four lessons, one per level: `v-w1u4`, `v-w4u1`, `v-w7u1`, `v-w10u1`) is built, checked with
`node tools/check-videos.mjs`, driven on a 390x844 viewport and live. Batch 2 (the rest of week 1) waits on
his verdict on Batch 1.
