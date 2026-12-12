# LESSON DESIGN STANDARD

The rule every rebuilt unit follows. A unit is one day of work (about 15 minutes) that replaces the
old "words + exercise + lesson + grammar + listen + speak" list for that day, without deleting it.

## 1. The ten stages, adapted to this app

The brief's cycle is the backbone. Each stage states what it must contain and what the engine does
with it. Stages may be merged only when the unit's objective does not need them, and the reason is
written in the unit file.

| # | Stage | What it must contain | Engine behaviour |
|---|---|---|---|
| 1 | Activate / retrieve | 2-4 items on prerequisite material, production-first (type or build), no options | wrong answers re-teach the prerequisite note; they do not block progress |
| 2 | Situation | one realistic scene, 4-6 short lines, bilingual, every line playable | lines are text + audio; a line without a shipped clip plays the device voice and says so |
| 3 | Comprehensible input | the target items inside meaning-bearing sentences, each with audio and a one-line gloss | optional translation toggle, never auto-revealed |
| 4 | Noticing | one note per target structure: rule, an example pair, the Arabic contrast, the common error | tap-to-reveal; not scored, but the mastery check can send him back here |
| 5 | Guided practice | 4-6 items with decreasing support: first with the model visible, then a partial, then none | built sentences use tiles with 2 distractors; the model disappears after the first item |
| 6 | Active retrieval | 3-5 items, typed, no options, hint = first letter (counts as assisted) | assisted success is recorded separately from independent success |
| 7 | Independent use | one unfamiliar situation, not a repeat of the input: write 2-3 sentences / say them | saved to the notebook; mechanical checks only, and they are labelled as such |
| 8 | Corrective feedback | per-item, by error category, hint then answer, plus the rule in one sentence | see `PEDAGOGICAL_FOUNDATION.md` section 4 |
| 9 | Mastery check | 6-7 items across at least 3 skills, at most 2 recognition items, 1 transfer item | pass = 6/7 (or 5/6); on fail, the missed note is shown again and the missed items are re-asked |
| 10 | Schedule review | the target words and objectives written into the scheduler with their next dates | words: SRS grade from performance; objectives: +1/+3/+7 days |

## 2. Non-negotiable rules for a unit

1. **Every item has an id** (`w1u4.s5.a3`) and every objective an id (`obj.w1.a-an`).
2. **Production before recognition** wherever the objective allows it. A unit may not pass its
   mastery check on recognition alone.
3. **Accepted variants are mandatory** for any typed item; a correct alternative is never marked wrong.
4. **No item is asked twice in the same form.** A retry uses a new sentence, a new blank or a new
   frame.
5. **Nothing is timed.** No countdown, no score based on speed.
6. **Offline is the default case.** No network call, no API, no model. The device voice is a fallback,
   and the UI must say when it is being used.
7. **No fake precision.** No percentage of "mastery" that was not measured; mastery is one of
   recognised / produced / retained, per objective.
8. **Arabic is used for explanation, English for the language.** Grammar notes in Egyptian Arabic, all
   practice items in English, glosses in Arabic.
9. **The unit never blocks the rest of the app.** A learner can leave at any stage; the run is saved
   and can be resumed or abandoned.
10. **Existing progress is untouched.** A unit writes only new keys inside `b2state.v1`.

## 3. Session shape and length

- Target 12-15 minutes: 6-8 stages of 1-2 minutes, one mastery check of about 2 minutes.
- One screen per item. The stage bar shows where he is ("٣ من ١٠ · لاحظ") so the session has a shape
  without a wall of counters.
- A unit may be completed in one sitting; it does not require a second visit, but the review it
  schedules does.

## 4. What a unit file looks like

`content/units/<unitId>.json`:

```json
{
  "unitId": "w1u4",
  "level": "A1",
  "week": 1,
  "day": 4,
  "title": "…",
  "communicativeObjective": "…",
  "objectives": [{ "id": "obj.w1.a-an", "ar": "…", "canDo": "…", "skill": "grammar" }],
  "prerequisiteIds": ["obj.w1.be"],
  "targetVocabularyIds": ["hundred", "today"],
  "targetGrammarIds": ["obj.w1.a-an"],
  "estimatedMinutes": 14,
  "reviewStatus": "needs-human-review",
  "contentVersion": 1,
  "stages": [
    { "stage": "retrieval", "activities": [{ "activityId": "w1u4.s1.a1", "activityType": "type_word", "skill": "vocab", "prompt": "…", "correctAnswers": ["…"], "acceptedVariants": ["…"], "hints": ["…"], "errorCategories": ["spelling", "meaning"] }] }
  ]
}
```

The engine (`src/screens/unit.js`) reads that file and nothing else, so adding a unit is a content
task, not a code task.

## 5. Definition of done for a unit

- Runs offline from a cold cache.
- Every activity has an id, an answer, and accepted variants where typed.
- The mastery check fails when it should (tested by deliberately failing it) and re-teaches the note.
- Progress writes are visible in `state.mastery` / `state.objectives` / `state.unitRuns`, and an
  existing migrated state is unchanged except for those keys.
- Screenshots of the stages on a 390x844 viewport.
- `reviewStatus` set honestly; nothing marked validated that a teacher has not seen.
