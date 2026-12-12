# PEDAGOGICAL FOUNDATION

How curriculum decisions in this app are justified, and where the justification stops. Three labels
are used throughout the docs and the code comments:

- **[E] Established** — a principle that is standard in the applied-linguistics literature named by the
  brief (Nation's Four Strands, retrieval practice, spaced repetition, focus on form, corrective
  feedback, mastery learning, cognitive load / multimedia principles, UDL, CEFR descriptors). We apply
  the principle; we do not claim a measured effect size.
- **[A] Assumption** — an engineering or design decision that follows from the app's constraints. It is
  reasonable, it is not evidence, and it must be revisited with learner data.
- **[R] Needs review** — a decision that requires a qualified teacher or assessment specialist before
  it can be called sound.

No references, statistics or study findings are invented anywhere in this repository. Where the brief
names a source (CEFR Companion Volume 2020; Ellis 2005; Nation 2007; Bryfonski & McKay 2019; Kim &
Webb 2022; Lyster & Saito 2010; CAST UDL 3.0), the principle is cited as a design reference, and the
claim made is only that the principle exists in that literature, not that this app has reproduced a
measured result.

## 1. Principles the app now follows

| Principle | How it shows up in the app | Label |
|---|---|---|
| Comprehensible input at the learner's level | every word carries a 4-10 token example; readings scale 59 -> 143 tokens | [E] |
| Meaning-focused output, not just recognition | the pilot unit requires typed words, built sentences and free writing before the mastery check | [E] |
| Language-focused instruction | one grammar note per lesson, in Egyptian Arabic, with a contrast to the Arabic habit ("في العربي بنقول أنا طالب من غير فعل") | [E] |
| Fluency development on familiar language | repeated listening at normal and slow rate, repeated dictation, weekly review day | [E] |
| Retrieval practice | every unit opens with retrieval of prerequisites before new material | [E] |
| Spaced repetition | words are scheduled by an SM-2 style ease/interval record; the pilot adds objective scheduling at +1/+3/+7 days | [E] |
| Interleaving | weekly tests mix that week's words and grammar, in a shuffled order | [E] |
| Focus on form | each unit names one structure, contrasts it with a common error, and then requires production of it | [E] |
| Corrective feedback | hint before the answer, one specific note about the error type, then the model, then a follow-up item | [E] |
| Cognitive load | one idea per card, one question per screen, 15-minute sessions | [E] |
| Multimedia | audio always paired with text, never audio-only for a new item | [E] |
| Mastery learning | a unit ends with an independent check (5 of 6) that can send the learner back to the note, not just forward | [E] |
| UDL / accessibility | 44px touch targets, drawn SVG icons (no emoji glyph dependence), reduced-motion support, contrast in both themes, no timed activity that can fail a learner | [E] |
| Learner agency | the learner can skip the plan questions, pick a voice, pick a theme, and open any week that is unlocked | [E] |

## 2. The Four Strands, applied honestly

The brief asks for roughly 25% meaning-focused input, 25% output, 25% language focus and 25% fluency.
Measured against the *current* app (audit C2), the balance is far off: recognition items outnumber
production items about 12:1. The pilot unit rebalances one unit to roughly:

- input (dialogue + 6 recorded sentences with meaning checks): ~25%
- output (typed recall, sentence building, free writing, speaking self-check): ~35%
- language focus (three notes + guided transformation items): ~25%
- fluency (fast re-listen, repeated dictation of one sentence, quick retrieval round): ~15%

This is a per-unit target, not a per-app guarantee, and it is an **[A]** design target: the 25/25/25/25
split is a curriculum-level heuristic from Nation's framework, not a validated optimum for a
mobile app. The tracker carries the remaining work to bring the whole course into balance.

## 3. What the app deliberately does NOT do

- **No learning-style classification.** No visual/auditory/kinesthetic labels anywhere. [E]
- **No invented pronunciation scores.** Offline, the speaking task asks the learner to compare himself;
  with network and a Chromium recogniser it reports which words were missed, never a phoneme score. [E]
- **No CEFR certification claim.** The level tags describe the material's design target. [E]
- **No engagement mechanics presented as learning.** XP and streaks exist because they already existed
  and he uses them; they are never shown as evidence of proficiency. [A]
- **No AI-generated content published unreviewed.** Content authored for the rebuild is checked by
  script (answer keys, duplicates, audio presence) and marked `reviewStatus: needs-human-review` where
  a teacher's judgement is required. [R]

## 4. Feedback model (the one rule that matters most)

The audit found feedback that stopped at right/wrong. The new standard, applied in the pilot:

1. **First wrong attempt** -> a hint about the *type* of error, and a second try. The answer is not shown.
2. **Second wrong attempt** -> the model answer, the rule in one sentence, and the item is scheduled for
   review at a shorter interval.
3. **Correct answer** -> confirmation plus the rule when it was a rule-based item, so a lucky guess
   still teaches something.
4. **Error categories** (fixed list, used in data and in the mistake bank): `spelling`, `word-order`,
   `verb-form`, `agreement`, `article`, `plural`, `preposition`, `pronoun`, `vocabulary`, `meaning`,
   `register`, `pronunciation`.
5. **Accepted variants.** Production items store `acceptedVariants`; a correct alternative is never
   marked wrong. `I'm` and `I am` are both accepted, `colour`/`color` both accepted, contractions
   expanded before comparison.

## 5. Retention model

- Words: ease + interval record (existing `src/srs.js`), graded from *performance* in the pilot unit,
  not from self-rating.
- Objectives (grammar/functions): scheduled at +1, +3, +7 days after a passed mastery check, and
  re-opened if the mastery check fails. **[A]** These intervals are engineering defaults, not
  researched optima, and the tracker records that they need validation.
- Delayed retention: the pilot records a `retention` flag per objective that can only be set by a
  later review, never by the first session. Nothing in the app claims "mastered" on first success.

## 6. What needs human review before this is called sound

- The can-do statements in `CEFR_CURRICULUM_MAP.md` (my derivation from the tasks).
- The level assignment of weeks 10-12 once they are rebuilt.
- The naturalness of the pilot unit's authored dialogue and model answers.
- Whether the objective intervals (+1/+3/+7) fit this learner's actual forgetting curve.
- Any claim about pronunciation intelligibility from TTS audio.
