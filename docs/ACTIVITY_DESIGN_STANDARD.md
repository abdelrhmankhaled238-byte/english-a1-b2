# ACTIVITY DESIGN STANDARD

An activity is the smallest assessable thing a learner does. This file defines the schema, the allowed
types, and the acceptance rules an activity must pass before it ships.

## 1. Schema

```json
{
  "activityId": "w1u4.s5.a2",
  "activityType": "build",
  "skill": "grammar",
  "objectiveId": "obj.w1.plural",
  "difficulty": 1,
  "prompt": "ركّب جملة الجمع",
  "stimulus": { "text": "one box, two ___", "audio": null, "tiles": ["boxes", "boxs", "boxen"] },
  "correctAnswers": ["boxes"],
  "acceptedVariants": [],
  "distractors": ["boxs", "boxen"],
  "hints": ["لو الكلمة بتنتهي بـ x بنزود es"],
  "feedback": {
    "correct": "صح: box + es.",
    "wrongCategory": { "plural": "بنزود es بعد x، مش s." }
  },
  "errorCategories": ["plural", "spelling"],
  "masteryTargets": ["obj.w1.plural"],
  "scoringRules": { "kind": "exact", "firstTryBonus": 0 },
  "mediaReferences": [],
  "reviewStatus": "needs-human-review"
}
```

Field rules:
- `acceptedVariants` is mandatory for every typed type; comparison is case-insensitive, whitespace
  collapsed, apostrophes normalized, contractions expanded before comparison.
- `distractors` must be *plausible but unambiguously wrong* in this context. Distractors are generated
  by the unit author, not by a random word from another level.
- `errorCategories` uses the fixed taxonomy in `PEDAGOGICAL_FOUNDATION.md` section 4.
- `masteryTargets` is the only thing that moves a mastery record. A score with no target is engagement,
  not learning.

## 2. Allowed activity types (implemented in `src/screens/unit.js`)

| Type | Skill | Production? | Notes |
|---|---|---|---|
| `note` | — | no | teaching card, tap-to-reveal, not scored |
| `dialogue` | listening / reading | no | lines with audio + gloss toggle |
| `listen_pick` | listening | no (recognition) | hear a sentence, pick what was said; audio only, text hidden |
| `type_word` | vocab | yes | Arabic gloss + audio -> type the English; hint = first letter |
| `type_sentence` | listening / grammar | yes | dictation or transformation; tolerance by word alignment |
| `build` | grammar | yes | arrange tiles into a sentence, 2 distractors |
| `transform` | grammar | yes | one form -> another (singular -> plural, this -> these) |
| `write_free` | writing | yes | 2-3 sentences; mechanical checks + checklist; never marked wrong for wording |
| `say` | speaking | yes | read/say aloud, self-check rubric; mic optional, never scored offline |

Deliberately **not** supported: timed items, items scored by speed, items that accept only one wording,
items whose "correct" answer cannot be justified by a rule in the unit.

## 3. Balance rules per unit

- At most 40% of scored items may be recognition (`listen_pick`, or a 3-option pick).
- At least 3 different skills are touched by the mastery check.
- At least one item must be a transfer item: a situation that did not appear in the input.
- No two scored items may share the same sentence frame.
- A unit has one new structure at most; a second structure may appear only as retrieval of a
  prerequisite.

## 4. Feedback template

Every wrong answer produces, in this order:

1. the learner's answer, echoed back,
2. one sentence about the *type* of error (from `feedback.wrongCategory`),
3. a second chance (the item stays open, the answer is not revealed),
4. on the second failure: the model answer, the rule, and a scheduled review with a shorter interval.

Every correct answer produces the confirmation plus the rule when the item was rule-based.

## 5. Acceptance checks (run before shipping an activity)

- [ ] Unique id; referenced objective exists in the unit.
- [ ] Correct answer present in `correctAnswers`; every variant is genuinely acceptable.
- [ ] Every distractor is wrong in this exact sentence (read it in context, not as a word).
- [ ] Hint helps without giving the answer away.
- [ ] Audio reference resolves to a shipped clip, or the item declares that it uses the device voice.
- [ ] No Arabic letters in an English stimulus; no Latin letters in an Arabic gloss.
- [ ] Reads naturally aloud; no sentence written only to demonstrate a form.
- [ ] Fits one phone screen at 390x844 without scrolling to reach the answer.
- [ ] `reviewStatus` honest (`needs-human-review` unless a teacher has seen it).
