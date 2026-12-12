# Content quality standard

The rules every unit, word and exercise in this app has to meet, and how each one is checked.
`tools/check-content.mjs` enforces the mechanical ones; the rest are editorial rules with the reason
written next to them, because a rule nobody understands gets broken on the next batch.

## 1. How a unit is built

Every unit is one JSON file, `content/units/w<week>u<day>.json`, and every unit carries the same ten
stages in the same order:

| Stage | Purpose | What it must contain |
| --- | --- | --- |
| 1 retrieval | bring back what is already known | two typed items from earlier material |
| 2 situation | a scene he recognises | a short dialogue with a recorded line per turn, plus one pick |
| 3 input / reading | the model | recorded sentences, or a reading with a glossary at B1 and above |
| 4 noticing | the rule, in Egyptian Arabic | two notes, each with an English example |
| 5 guided | controlled practice | transform and build items on the new structure |
| 6 retrieval2 | active recall | three typed items, one per target word |
| 7 independent / discuss | his own sentence | a writing task with a model answer and a rubric, or discussion prompts with sentence starters |
| 8 feedback | what went wrong | categories, not just "wrong" |
| 9 mastery | the check | five or more items covering every objective, with a pass mark |
| 10 review | what gets scheduled | the word list and the objective offsets |

A unit that skips a stage is not a unit, it is a fragment. The checker requires the mastery and
independent stages; the rest is enforced by review.

## 2. Mechanical rules, checked by the script

Run `node tools/check-content.mjs` before any push that touches content. It fails on:

- a file whose `unitId` does not match its filename, or a unit with no title, week or day;
- an activity id used twice, inside a unit or across units (794 activities checked);
- a pick item with fewer than two options, duplicate options, or an answer that is not among them;
- a build item whose answer cannot be assembled from its own tiles (this is the check that caught
  two unbuildable items in weeks 6 and 8);
- a typed item with no accepted variants;
- an activity pointing at an objective its unit does not declare (this caught `w11u1`);
- a unit with a mastery stage under five items, or no independent writing stage;
- a unit file on disk that `sw.js` does not precache, or a precache entry with no file.

## 3. Editorial rules

**One answer, spelled several ways.** A typed item carries the answer plus the variants a learner
would reasonably write: with and without the final full stop, contracted and full form, with the
article the prompt already implies. An item that marks a correct sentence wrong teaches a false
correction, which costs more than a missed correction.

**The answer is never guessable from the options.** Options are shuffled at render, and a pick item
must have at least one distractor that is plausible for the same objective. Four options that
differ only in spelling are a reading test, not a language test.

**Distractors come from the same day.** Every option, tile and example belongs to the week's own
vocabulary or the unit's own structure. Importing a word he has not met makes the item a guessing
game.

**Arabic is Egyptian, and instructions are Arabic.** The instructions and the notes are written the
way he speaks; the English being taught stays English. No machine-translated Modern Standard Arabic
in a prompt where a sentence of Egyptian Arabic would do.

**English body text is LTR.** Every English sentence, example, answer field and writing box renders
left to right inside the right-to-left page. This is a hard rule because a reversed English sentence
looks like a defect and reads as one.

**No emoji anywhere.** Every icon is an inline SVG from `icon()` in `src/ui.js`. Emoji render as
empty boxes on his device.

**One numeral system.** Western digits for counts and scores, everywhere, including inside
Arabic sentences.

**No fabricated praise and no fabricated score.** The rubric says which criteria passed and which
did not. Speaking practice is self-assessment and shows no score. Nothing claims a level or a
proficiency gain.

**Audio is generated, and it is never called recorded.** Every word and every example sentence has
a shipped clip in both voices; a line without a clip falls back to the device voice, and the UI says
so at that moment. No licensed audio ships.

## 4. What each level is allowed to contain

| Level | Sentence length | Structures | Task size |
| --- | --- | --- | --- |
| A1 (weeks 1-3) | short, one clause | present, past simple, present continuous, there is/are, can | 2-3 sentences of writing |
| A2 (weeks 4-6) | one clause plus one subordinate | comparatives, going to, present perfect, modals of obligation | 4-6 sentences |
| B1 (weeks 7-9) | two clauses | conditionals, passive, reported speech, relative clauses, phrasal verbs | a paragraph with two linkers |
| B2 (weeks 10-12) | mixed, with nominalisation | perfect aspect, speculation with modals, gerund/infinitive, have something done | a 90-140 word argument with a rubric |

A unit may not use a structure from a higher level as a teaching target. It may use it incidentally
inside a reading, which is how a learner meets what comes next.

## 5. Review checklist for a new batch

1. `node tools/check-content.mjs` passes.
2. One unit from the batch is driven end to end in the browser: every typed answer accepted, the
   build items assemblable, the rubric shown, the end card reached.
3. A mastery check failed on purpose: the retry offers different items.
4. The unit's words and structures appear in `content/weeks.json` for that week, not invented for
   the unit.
5. No English sentence renders right to left, no emoji, no second numeral system.
6. The unit file is listed in `sw.js`, and the cache version was bumped.

## 6. What differs between units, and one gap that is real

The stage list above is the shape of the app's best units, not a template every file matches.
Counted across the 66 units: `noticing`, `guided`, `retrieval2`, `independent` and `mastery` are in
all 66; `discuss` is in 65; `input` in 63; `retrieval` in 52; a scripted `situation` with a dialogue
in 15; a `reading` stage in the three B2 units. Week 1's seven units and the first day of each later
week carry the scripted scene.

That last number is a gap, and it is written here rather than papered over: days 2-7 of weeks 2-9
open on the day's recorded input instead of a scene. The unit still works, and the day's words are
the same, but it does not have the "here is a situation you have been in" opening that day 1 has.
Authoring 51 real dialogues is the fix. Building them automatically from the day's word list was
rejected on purpose: it produces unrelated sentences wearing the label of a conversation, which is
the kind of plausible-but-wrong content this project is meant to avoid.

## 7. Known content gaps

- Four mastery items of 335 still repeat on a retry because their objective has only one spare item.
- Weekly tests draw from a fixed per-week pool, so repeating a week overlaps items.
- Human educational review has not happened for any of this content. The rules above describe what
  was built, not what has been validated with a teacher or with learners.
