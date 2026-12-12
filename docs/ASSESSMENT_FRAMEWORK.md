# Assessment framework

What the app measures, how it decides pass or fail, and what it deliberately does not claim.
Every statement here was checked against the code named next to it. Nothing in this file is a
research finding; where a choice is an engineering judgement rather than evidence, it says so.

## 1. What is measured, and at what level

| Level | Unit of measure | Where it lives | What it decides |
| --- | --- | --- | --- |
| Word | one vocabulary item | `state.srs[id]` (`src/srs.js`) | when the word comes back for review |
| Activity | one answer in a lesson | `results[]` inside a unit run | immediate right/wrong feedback, mistakes log |
| Objective | one thing the unit teaches (`obj.w4.g1`) | `state.mastery[id]` and `state.objectives[id]` | whether the objective is scheduled for review |
| Unit | one lesson | `state.unitRuns[id]` | points, day completion, pass/fail of the mastery check |
| Week | seven days | `state.weekTests[wN]` | whether the next week unlocks |

The objective is the load-bearing level. A unit can be finished with a weak item, but an objective
that was not produced does not get scheduled, so the app does not treat "finished" as "learned".

## 2. Per-activity feedback

Two answer routes, both deterministic and offline (`src/screens/unit.js`):

- **Typed answers** go through `classify(input, answers, categories)`. It normalises case, spacing
  and punctuation, expands or contracts the common contractions listed in the file, and then
  compares against the activity's `correctAnswers` plus its `acceptedVariants`. A near miss that
  differs only in a known category (word order, tense, agreement, spelling of a listed word) is
  named as that category instead of a bare "wrong".
- **Picks and builds** compare by value, never by position: options are shuffled at render and the
  chosen value is compared with the answer, because the content files always store the correct
  answer first.

Feedback rules the engine enforces, read from `drawActivity`: a first wrong answer shows a hint and
sets `record.assisted`, then he tries again; a second wrong answer reveals the answer and records the
item as wrong with its category. An accepted variant is never marked wrong. An item he gets right on
the second attempt still counts as correct for the mastery score, but `assisted` follows it: when the
unit's review is scheduled, a word whose items were not all clean is graded `again` instead of
`good`, so it comes back sooner.

## 3. Mastery check

Every unit ends with a mastery stage across the unit's objectives (`content/units/*.json`, stage
`mastery`). The pass mark is the unit's own `passMark` field, and it was set as one miss allowed:
4 of 5 items in 62 units, 5 of 6 in three units, 6 of 7 in one. The engine falls back to 5 when the
field is missing.

- Passing the check schedules the unit's words into the spaced-repetition deck and each objective
  into `state.objectives` at the offsets declared in `unit.review.objectiveOffsets` (typically
  +1, +3, +7 days).
- Failing the check does not block the day. It shows what was missed and offers a second attempt.
  Since the second question bank landed, that attempt draws **different items for the same
  objectives**, taken from the unit's own practice. Coverage measured across all 66 units: 331 of
  335 mastery items have a different item available for their objective.
- The objective record separates `recognition` (he picked it) from `production` (he produced it).
  A correct item that carries `masteryTargets` records production, and a correct pick also records
  recognition; the unit's review card shows the two differently (`بتنتجه بنفسك` versus
  `بتعرفه لما تشوفه`), so a unit finished only on picks reads as recognition, not production.

## 4. Writing assessment

`assessRubric(text, rubric)` in `src/screens/unit.js` scores four things it can actually check
without a model:

1. **Task**: word count inside the rubric's range, plus every required move present.
2. **Organisation**: paragraph breaks and the number of listed linkers used.
3. **Range**: whether the target structure actually appears (regex per structure).
4. **Mechanics**: sentence count and a small set of mechanical checks.

It returns a per-criterion pass with a note, never a single score out of ten, and it states what it
cannot judge. For short A1 units the thresholds relax (`minWords` under 30 needs two sentences and
one linker instead of the full paragraph requirement), because applying B2 expectations to a
25-word task would fail a learner who did the task correctly.

What this rubric cannot do: judge meaning, naturalness, register or originality. A paragraph can
pass every criterion and still be odd English. The app does not pretend otherwise, and no score
here is presented as a level or a grade.

## 5. Weekly test

`src/screens/weektests.js` builds the weekly test from the week's own material and always includes
four items that must be **produced**, not picked, so a test cannot be passed by recognition alone.
The best score per week is stored in `state.weekTests[wN].best`. A week unlocks when the previous
week has three completed days or an 80% best score.

## 6. Spaced repetition

`src/srs.js` keeps the old app's field names so migration is lossless (`e` ease x100, `i` interval,
`r` reps, `l` lapses, `d` due day number). Grades are `again`, `hard`, `good`, `easy`; a lapse
resets the interval to one day. A card is reported as mastered at 4+ reps with ease at or above 230,
and weak when due with two or more lapses.

Grammar objectives are scheduled separately from words, at the offsets in the unit file, because a
word and a structure do not decay the same way. This is an engineering choice, not a measured
finding.

## 7. What the app does not claim

- No CEFR certification, no level award, no proficiency estimate. The level on a unit
  (A1, A2, B1, B2) describes the material, not the learner.
- No score is derived from speech. Speaking practice is self-assessment by design, and the mic
  route needs a network recogniser; offline it never shows a fabricated score.
- No claim that completing units produces a measured gain. There is no learner data behind any
  number in this file beyond the counts stated, which come from the content files.

## 8. Known gaps

- Objectives whose unit holds fewer practice items than mastery items still repeat one item on the
  retry (four mastery items of 335). Closing it needs a third authored item per objective.
- The rubric's mechanics criterion is shallow by design; it cannot stand in for a teacher.
- Weekly tests are generated from a fixed pool per week, so a learner who repeats a week sees
  overlapping items.
