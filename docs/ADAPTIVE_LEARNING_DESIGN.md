# Adaptive learning design

What the app changes about itself for this learner, and what it deliberately leaves alone.
Every mechanism below was read from the code named beside it. Nothing here is a research claim;
the pedagogical grounding lives in `PEDAGOGICAL_FOUNDATION.md`.

## 1. What adapts today

| Signal | Stored as | What it changes |
| --- | --- | --- |
| A word's review history | `state.srs[id]` (`src/srs.js`) | when the word returns, whether it counts as mastered or weak |
| Answers per skill | `state.stats` via `recordAnswer` (`src/stats.js`) | which skill the day's plan starts with, which one the recommendations name |
| Mistakes | `state.mistakes` (max 200) | the mistake bank, and a line on النهارده once there are two or more |
| Objective outcomes | `state.mastery`, `state.objectives` | whether a grammar point is scheduled for +1/+3/+7 review |
| Minutes available | `onb.mins` from onboarding | how much of the day's task list is shown |
| Weak skills chosen at onboarding | `onb.weak` | which task is moved to the front of the day |
| Finished days | `state.days`, `state.log` | streaks, the report, the weekly summary |

## 2. How the day's plan adapts (`tasksFor`, `src/plan.js`)

The plan for a day is built from the day's own words and lesson, then adjusted twice:

1. **Minutes.** If the learner said 15 minutes at onboarding and the full list costs more, the list
   is cut down in a fixed priority order (`TASK_PRIORITY`) until it fits. The tasks kept are the
   ones that carry the day: words, exercise, listening, then the lesson pair, then speaking. The
   cut is by whole tasks, never by shortening a task, so nothing in the plan is a stub.
2. **Weak skill.** If onboarding recorded a weak skill, the matching task is moved to the front.
   This is a one-time preference, not a live estimate; the live estimate is in the stats.

The plan never drops a day's unit card or the day's words, so the adaptive cut can change the order
and the length of a day but not what the day is about.

## 3. How practice adapts inside a lesson (`src/screens/unit.js`)

- **Hint ladder.** First wrong answer: the activity's own hint. Second wrong answer: the answer with
  the named error category. The mistake is written to the bank with its category.
- **Accepted variants.** A correct answer written differently (contraction, punctuation, article)
  is accepted, so the engine does not teach a false correction.
- **Second attempt with different items.** A failed mastery check offers a retry that draws
  different items for the same objectives from the unit's own practice. This is the second question
  bank; 331 of 335 mastery items have a different item available.
- **Assisted answers.** An item answered right only after a hint still counts for the score but
  marks the word review as not clean, so it returns sooner.

## 4. What does not adapt, on purpose

- **The syllabus order.** Weeks follow the fixed curriculum spine. Words are not skipped or
  reordered by a model, so two learners on the same day see the same material and any bug in the
  content is visible rather than hidden behind personalisation.
- **Difficulty inside a unit.** Every unit has the same stage structure at its level. Adaptation
  happens in how much of the day is shown and which items come back, not in silently lowering the
  bar of a lesson.
- **Anything requiring a model at runtime.** No network call decides what he sees. The app works
  offline, and an offline app that pretends to adapt from a server it cannot reach would be lying.

## 5. Recommendations, and their limits

`recommendations()` in `src/challenges.js` produces at most three lines, each backed by a counter:
due reviews, the weakest skill once it has at least six answers and is under 75%, the mistake bank
size, and mastered-word count. If there is not enough data it says so instead of inventing advice.

`challenges()` keeps eleven counters across day, week and month (reviews, mistakes corrected,
listening task, tasks done, speaking, active days, weak words reviewed, a finished week, mastered
words, conversations, active days per month). They are counts, not scores out of ten, and the
labels use one numeral system.

## 6. Spaced repetition parameters

Words use the old app's schedule so migration is lossless: ease starts at 250, the first interval is
one day, the second three, then the interval multiplies by ease. A lapse resets to one day. Grammar
objectives are scheduled at the offsets the unit file declares, typically +1, +3 and +7 days,
because a structure needs a different spacing from a word. Both are engineering choices, not
measured findings.

## 7. Where the app could go next, if it earns it

- A per-objective third item so no retry repeats a question (the remaining four mastery items).
- Using the mistake bank's categories to choose the next day's grammar drill, instead of only
  counting mistakes.
- A live weak-skill estimate that replaces the onboarding answer once there is enough data.

Each of these needs learner data to justify it. None is promised here.

## 8. Known limits

- The weak-skill signal is thin: it needs six answers per skill before it says anything, so the
  first two days are effectively unadapted.
- Difficulty is fixed per unit; a learner who finds A2 easy is not moved ahead by the engine, only
  by choosing a later week once it unlocks.
- No forgetting curve is fitted per word. The intervals are the standard ones, not his own.
