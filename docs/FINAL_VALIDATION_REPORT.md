# Final validation report

What was actually tested, how, and what remains untested. Written at the end of the curriculum
rebuild, on 12 December 2026. Nothing here is a claim about learning outcomes; it is a record of
engineering checks.

## 1. Content checks, automated

`node tools/check-content.mjs` runs over the whole content set and exits non-zero on failure.

| Check | Result |
| --- | --- |
| Unit files parsed | 66 of 66 |
| Activities checked | 794 (74 pick, 122 build, the rest typed) |
| Unit id matches filename, week/day/title present | pass |
| Activity ids unique across all units | pass |
| Pick items with at least two options, answer among them, no duplicates | pass |
| Build items assemblable from their own tiles | pass, after fixing two |
| Typed items carry accepted variants | pass |
| Every activity points at an objective its unit declares | pass, after fixing one |
| Mastery stage of five or more items, plus an independent writing stage | pass |
| `sw.js` precache matches the unit files on disk | pass |

Two real defects were found by this check and fixed: `w6u6.s8.a5` and `w8u7.s4.a2` asked for a
sentence containing a year that was not among their tiles, and `w11u1.s1.a1` used an objective the
unit never declared.

## 2. Lessons driven end to end

Each unit below was opened in a browser at 390x844 and answered from its own answer key until the
end card: every typed answer accepted, every build assembled from its tiles, the writing rubric
shown, the mastery check passed.

Week 1: w1u6, w1u7. Week 2: w2u1, w2u4, w2u7. Week 3: w3u2, w3u5. Week 4: w4u1, w4u2, w4u6.
Week 5: w5u2, w5u7. Week 6: w6u2, w6u4, w6u6. Week 7: w7u3, w7u7. Week 8: w8u3, w8u6, w8u7.
Week 9: w9u2, w9u5, w9u7. B2: w10u1, w11u1, w12u1.

That is 25 of 66 units, at least two per week, every one of them reaching the end with no answer
marked wrong. The other 41 were validated by the content checker only, not driven.

## 3. Failure paths

- **Wrong answer:** the first wrong attempt shows a hint, the second reveals the answer with its
  category. Verified by scripted wrong answers.
- **Failed mastery check:** verified on w2u1 with deliberately wrong answers. The retry offered
  different items for the same objectives (four of the five changed), the button read
  `راجع وأعد الاختبار بأسئلة تانية`, and the notice appeared.
- **Missing unit file:** the screen shows "الوحدة مش موجودة" with a way back, not a blank page.

## 4. Offline

Measured with the network cut in the browser: the app reloaded from its service worker with zero
failed resource requests, and `#/unit/w7u4` opened with its scene. The cache held 115 entries. Audio
that has been played before is cached; audio that has not falls back to the device voice with a
notice. Details in `PERFORMANCE_REPORT.md`.

## 5. Visual checks

Screenshots inspected, not just generated: the week 2 and week 9 unit lists (seven cards each), the
day card reading `وحدة يوم 29 · الصحة والأكل والمقارنة · يوم 1`, the LTR reading screen, the B2 rubric
screens, the retry card, and scenes from weeks 2, 4 and 7. English body text renders left to right
with left alignment inside the right-to-left page; Arabic instructions stay right to left; icons are
inline SVG with no emoji.

## 6. What was not validated

- **No real device.** Every test ran in a desktop-class browser emulating a 390x844 viewport. No
  iPhone, no Android phone, no iOS Safari, no mobile network.
- **No human review.** No teacher has read the scenes, the grammar notes or the rubrics. They are my
  writing, checked for internal consistency and against the day's words, and nothing more.
- **No learner data.** No claim about learning gains, retention or level. None was measured.
- **No full regression sweep yet.** The routes exercised are the ones the work touched: اليوم,
  اتعلم, a unit, the review card, the retry. Every remaining screen and button on a phone viewport
  is the outstanding sweep, tracked in `CURRICULUM_IMPLEMENTATION_TRACKER.md`.
- **No schema file.** The content checker validates the rules that matter by hand-written assertion;
  a formal JSON Schema for unit files is still open.
- **Migration of his old data** was verified in the earlier phase of this rebuild and is recorded in
  the tracker. It was not re-run in this pass, and no measurement of a device that already holds old
  data was taken.

## 7. Standing risks

- The scene I authored for a day can be slightly off in tone even when it is correct English. A
  teacher's pass would find those; mine would not.
- Four mastery items of 335 still repeat their question on a retry, because their objective has only
  one spare item in the unit.
- The rubric cannot judge meaning. A fluent but odd paragraph can pass it.

## 8. Verdict

The curriculum is complete and consistent: 66 units, 12 weeks, every A1-B1 unit opening on an
authored scene, every unit with a mastery check, a rubric and scheduled review, and the whole thing
works offline. It has been driven on a phone viewport, not on a phone, and read by one person, not
by a teacher. Those two gaps are the honest boundary of this report.
