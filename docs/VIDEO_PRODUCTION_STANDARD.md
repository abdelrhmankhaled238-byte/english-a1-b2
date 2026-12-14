# VIDEO PRODUCTION STANDARD

Date: 14 December 2026. The rule every video lesson in this app follows. It adapts the brief's eight-stage
architecture, twelve formats and production standards to what can be built and verified on a phone, offline,
with no backend and no AI video generation. Where the brief asks for something this environment cannot
produce, this document says so and names the step that would need an external service (§7).

Companion documents: `VIDEO_LEARNING_FOUNDATION.md` (why), `VIDEO_CURRICULUM_AUDIT.md` (what exists),
`VIDEO_PRODUCTION_MANIFEST.md` (the resumable record), `LESSON_DESIGN_STANDARD.md` (the unit the video sits
inside).

---

## 1. What a "video lesson" is here

An **in-app animated lesson**: a timeline of scenes drawn in SVG, with a recorded voice per line, captions
synchronised to the line being spoken, and checkpoints that pause playback and grade. It plays offline, it
is a few kilobytes of JSON, and it is part of a unit that already exists.

- File: `content/videos/<videoId>.json`
- Player: `src/screens/video.js`, route `#/video/<videoId>`
- Entry: the situation stage of the unit it belongs to, and a direct link
- Not: an MP4, a slide deck with audio, a voice-over over a static image, or a video that floats beside the
  course instead of inside it.

A lesson must be **skippable**: the unit has to work exactly as it does today if he never opens it.

---

## 2. The eight stages, adapted to a phone

The brief's eight stages are kept. What changes is the beat that delivers each one, because a phone has one
small screen, one thumb, and no pause button on a person.

| # | Stage | What it must contain | Beats in the timeline | Verified by |
|---|---|---|---|---|
| 1 | Meaningful hook | A communication problem the learner would recognise, in the first 10 seconds. No greeting, no logo, no "welcome to this lesson". | `line` (1–2 lines) + `text` (one short overlay in Arabic stating the problem) | Reading the first two beats: is there a reason to care? |
| 2 | Learning objective | One can-do statement, Egyptian Arabic, one line, phrased as what he will be able to do. | `text` | Does it name an action, not a grammar label? |
| 3 | Contextualised exposure | The target structure inside a situation he can follow from the scene alone; every line playable; the target form appears at least twice. | `line` × 3–6, two speakers, one background | Does the scene carry meaning the audio does not repeat? |
| 4 | Guided explanation | The one thing to notice: the form, an example pair, the Arabic contrast, the common error. Signalled while it is spoken, never a paragraph. | `line` + `text` (short, with the form highlighted) + optional `slow` replay | Is the explanation one idea, and is it attached to a line he just heard? |
| 5 | Active participation | He must do something before it continues: predict, choose the reply, say it aloud, spot the mistake. | `checkpoint` (at least one production item) | Is the item answered, not just tapped through? |
| 6 | Real-world application (transfer) | The same function in a **different** situation with one element changed (different person, place, or problem). | `line` × 2–3, new background, at least one new speaker name | Is it a new situation, or the same script with a new noun? |
| 7 | Retrieval and assessment | 2–3 items at the end, at most one of them recognition, at least one production, one of them on the transfer beat. | `checkpoint` × 2–3 | Does it retrieve from memory rather than from the screen? |
| 8 | Corrective feedback | Per item: why the answer works, why the wrong one does not, and the rule in one sentence. Then a second item of the same kind when he missed. | `feedback` inside the checkpoint | Is the feedback about the error category, not "wrong"? |

Stages may be merged only when the objective does not need one, and the reason is written in the lesson
file (`stageNotes`). The common merge: a pronunciation workshop has no separate transfer beat, because the
transfer is the same word in a new sentence.

**Hard rule, from the audit:** a video lesson replaces at most the situation and input stages of a unit, and
adds one transfer beat. It never replaces retrieval, guided practice, the mastery check or the review
schedule (`VIDEO_CURRICULUM_AUDIT.md` §3).

---

## 3. The timeline model

One lesson file, deterministic, no timers against the learner:

```json
{
  "videoId": "v-w1u4",
  "format": "conversation",
  "level": "A1",
  "unitId": "w1u4",
  "title": "…",
  "canDo": "…",
  "objectives": ["obj.w1.a-an"],
  "reviewStatus": "needs-human-review",
  "contentVersion": 1,
  "estimatedSeconds": 95,
  "captions": "on",
  "cast": [{ "id": "sara", "name": "Sara", "look": "…" }],
  "scenes": [
    {
      "sceneId": "s1",
      "stage": 1,
      "background": "classroom",
      "cast": ["sara", "omar"],
      "beats": [
        { "type": "line", "speaker": "sara", "en": "…", "ar": "…", "focus": "a" },
        { "type": "text", "ar": "…", "en": "…", "seconds": 4 },
        { "type": "checkpoint", "checkpointId": "v-w1u4.c1", "…": "…" }
      ]
    }
  ]
}
```

Beat types:

| Type | Behaviour | Rules |
|---|---|---|
| `line` | The speaker's mouth animates, the line plays (shipped clip if the text matches one, otherwise the device voice, labelled), the caption shows while it plays, the speaker is highlighted | Every `line` needs `en`; `ar` is a gloss, not a translation of the whole lesson |
| `text` | A silent overlay beat, used for the objective, the hook problem and the one explanation | ≤ 90 characters of Arabic on screen at once; `seconds` sets its length |
| `slow` | Replays the previous line at 0.75× with the stressed word marked | Only after a `line`; only one per lesson |
| `checkpoint` | Pauses playback and shows a question with feedback | See §5 |

Rules that the player enforces, not the author:

1. A line plays at most once per pass; replay is a control, not a beat.
2. Nothing advances on a timer while a checkpoint is open. Ever.
3. If a clip is missing, the device voice plays and the caption area says **«صوت الجهاز»** for that line.
4. If the device has no voice at all, the line still shows its caption and the lesson continues; the
   lesson never becomes unplayable.
5. Leaving the screen mid-lesson stops the audio and saves the position; returning offers "كمّل من هنا".

---

## 4. The format catalogue

Twelve formats were requested. Seven are producible here; five are not, and one of those is a product
decision rather than a technical limit.

| # | Format | Producible | What it is for | Notes |
|---|---|---|---|---|
| 1 | Real-world conversation | Yes | Turn-taking, adjacency pairs, repair ("sorry, again?") | The default format. Two speakers, one place, one problem. |
| 2 | Animated visual storytelling | Yes, limited | Sequence and time markers (then, after that, suddenly) | No character rigging; the "story" is told in 4–5 still scenes with moving elements |
| 3 | Vocabulary in context | Yes | A word's meaning from a situation, not a gloss | Only where the word's example sentence already has a shipped clip |
| 4 | Pronunciation workshop | Yes, limited | Word stress, thought groups, weak forms, minimal pairs | Teaches noticing only. No score, no acoustic feedback. |
| 5 | Grammar visualisation | Yes | One structure, shown as a shape that changes (e.g. a/an by the following sound) | The visual must carry the rule, not decorate it |
| 6 | Listening challenge | Yes | Gist, then specific detail, audio-first with text hidden | The one format the current app has no equivalent for |
| 7 | Common-mistake correction | Yes | A line with the learner's actual error, then the corrected exchange | Pulls the error from `state.mistakes` when there is one |
| 8 | Interactive speaking simulation | Partly | Scripted branches, "say your reply, then compare" | No AI partner. Branches are authored; the app already does this in `scenarios.js` |
| 9 | Cultural and pragmatic communication | Partly | Politeness, formality, what is rude where | Authoring needs a source per claim; not attempted in the pilots |
| 10 | Problem-solving scenario | Partly | A task with a constraint (change a booking, return an item) | Needs a longer script; B1+ only |
| 11 | Review and retrieval | No, by design | — | Retrieval belongs to the unit's own review stage and the SRS queue, where it is cheaper and better targeted |
| 12 | Progressive immersion | No | — | Would need authentic, licensed media and a much longer timeline |

---

## 5. Checkpoints

A checkpoint is where the lesson stops being something he watches.

```json
{
  "type": "checkpoint",
  "checkpointId": "v-w1u4.c1",
  "kind": "produce",
  "prompt": "…",
  "audioPrompt": "Hi! I'm Sara. What's your name?",
  "correctAnswers": ["My name is Omar"],
  "acceptedVariants": ["I'm Omar", "My name's Omar"],
  "options": [],
  "hints": ["…"],
  "errorCategories": ["word-order", "verb-form", "spelling"],
  "feedback": { "correct": "…", "wrongCategory": { "verb-form": "…" } },
  "masteryTargets": ["obj.w1.be"],
  "kindOfEvidence": "production"
}
```

Rules:

1. **At most one recognition item per lesson**, and never as the only item.
2. **Every typed item has accepted variants.** A correct alternative is never marked wrong.
3. **The classifier is the unit engine's**: `normAnswer()` and `classify()` from `src/screens/unit.js`.
   One behaviour for the whole app.
4. **First wrong attempt**: a hint about the error type, second try. **Second wrong attempt**: the model,
   the rule in one sentence, and the item is marked assisted. No answer is revealed on the first try.
5. **Mastery write**: a correct, unassisted answer sets `state.mastery[objectiveId][kind] = 'pass'` with
   `{at, videoId}`; an assisted one does not. Recognition evidence never sets `production`, and neither
   sets `retention`. Retention can only be set by a later review, exactly as in the units.
6. **Nothing schedules itself.** The lesson hands its objectives to the unit's own review scheduler; it
   never writes `state.objectives`.

---

## 6. Language difficulty controls

Per level, the author controls these; the QA check measures the first four.

| Control | A1 | A2 | B1 | B2 |
|---|---|---|---|---|
| Words per line | 3–7 | 5–10 | 8–14 | 10–20 |
| Distinct new words per lesson | 0–2 (from the unit's own list) | 0–3 | 0–3 | 0–4 |
| Grammar | present, `be`, `a/an`, `this/that` | past, `going to`, requests | present perfect, conditionals, opinion frames | passive, hedging, concession, register shift |
| Idioms and chunks | 0–1 fixed chunk | 1–2 | 2–3, glossed | 3–4, one left unglossed as a stretch |
| Speech rate | shipped clip at 0.9–1× | 1× | 1× | 1× (natural; no artificial slowing) |
| Scaffolding | captions on, Arabic gloss available | captions on, gloss optional | captions on first pass only, gloss off by default | audio-first, captions one tap away |
| Listening demand | one speaker at a time, short turns | two speakers, one place | two speakers, a disagreement | two speakers, an inference or a register shift |

**Do not distort the English to fit the table.** If a line needs a word that is above the level, gloss it or
cut it; never write ungrammatical "simplified" English. This is the same rule the units follow, and the
audit's 16-pattern error sweep is re-run on every lesson file.

---

## 7. What needs an external service

Named plainly, because the brief asks for them and this environment cannot do them:

| Requested | Status | What is delivered instead |
|---|---|---|
| AI-generated characters with natural movement, consistent appearance, facial expression, accurate lip-sync | **Not producible here** | SVG speakers with a mouth cue while speaking and a pose per scene. No lip-sync claim anywhere. |
| Professional voice performance (human-like presenters) | **Not producible here** | The app's shipped neural clips (982 per voice, two voices) for every line that matches one; the device voice, labelled, for the rest. A voice actor or a TTS service would replace this. |
| Rendered video file with transitions and mixing | **Not producible here** | The timeline JSON, which is the storyboard and the edit decision list in one file, plus the caption export. Any editor can render it. |
| Licensed footage, music, sound design | **Not producible, and not wanted** | Coherence principle: no music, no footage, no stings. |
| Cultural and pragmatic lessons with sourced claims | **Not attempted** | Deferred until a source per claim exists. |

---

## 8. QA rubric — 100 points, 90 to ship

Scored per lesson, on the built and deployed lesson, by checks that are run (not by impression). Every
criterion starts at its maximum and loses points for named defects; the deduction table is in the manifest
entry.

| # | Criterion | Max | How it is scored |
|---|---|---|---|
| 1 | Linguistic accuracy | 12 | −4 per wrong or unnatural English line; −6 per wrong grammar note; −2 per missing punctuation or capital; 0 if the 16-pattern error sweep hits |
| 2 | CEFR alignment | 10 | −5 if any line exceeds the level's words-per-line band; −5 if a structure is above the level and unglossed |
| 3 | Pedagogical effectiveness | 10 | −5 if no production checkpoint; −5 if the target form appears fewer than twice in context |
| 4 | Objective alignment | 8 | −8 if the can-do, the checkpoints and the objectives do not name the same skill; −4 if the objective is a grammar label rather than an action |
| 5 | Pronunciation accuracy of the audio | 5 | −5 if a shipped clip is used for text it does not say; −2 per line whose caption and audio disagree |
| 6 | Cognitive load | 8 | −3 per scene with more than two things to look at; −3 if a caption exceeds one line; −2 if an explanation exceeds one idea |
| 7 | Visual clarity | 6 | −3 if text overflows at 390×844; −3 if a speaker is not identifiable while speaking |
| 8 | Audio quality | 5 | −2 per line that is device voice without the label; −3 if the recorded voice is used at a pitch/rate it does not support |
| 9 | Authenticity | 6 | −3 if a line is something nobody would say; −3 if the situation is generic ("a man and a woman talk") |
| 10 | Accessibility | 6 | −2 if captions cannot be turned off; −2 if a control is under 44 px; −2 if reduced-motion is ignored |
| 11 | Cultural appropriateness | 4 | −4 for anything that would embarrass an Egyptian learner showing the app to family |
| 12 | Interactivity | 6 | −6 if every checkpoint is recognition; −3 if a checkpoint can be skipped without answering |
| 13 | Assessment validity | 6 | −6 if a valid answer is marked wrong; −3 if the correct answer is visible while the item is open |
| 14 | Mobile usability | 4 | −2 if the primary control is not reachable with one thumb; −2 if the lesson needs scrolling to follow |
| 15 | Retention and transfer potential | 4 | −2 if there is no transfer beat; −2 if the objectives are not handed to the scheduler |

**Critical errors — reject at any score:**

1. Wrong English in a line, a caption, a note or a model answer.
2. A grammar explanation that is wrong or misleading.
3. A caption that does not match what the audio says.
4. A checkpoint with a wrong key, or a valid answer marked wrong.
5. A mastery or level claim the lesson cannot support.
6. An invented citation, statistic or effect size.
7. A line that does not play offline when its text matches a shipped clip.
8. Text that overflows the viewport or cannot be read at 390×844.
9. A checkpoint that reveals its answer before the second attempt.

**The score is internal.** It is a production gate, not evidence that anyone learned anything
(`VIDEO_LEARNING_FOUNDATION.md` §1 #15). The manifest labels it that way in every row.

---

## 9. The pipeline

1. **Pick the unit and read it.** The lesson serves that unit's objectives, its words and its level.
   No lesson is authored before the unit is read.
2. **Write the script** — one can-do, 10–16 lines, the checkpoints, the transfer beat. Mark every line whose
   text matches a shipped clip (the build script does this automatically and reports the match rate).
3. **Build the timeline** — scenes, backgrounds, cast, beats. Add the file to `sw.js` precache and to
   `src/videos.js`.
4. **Run the automated checks** — schema, English sweep, answer keys, variant coverage, caption/audio
   match, clip match rate, size budget, JSON validity.
5. **Drive it on a 390×844 viewport** — play it through, answer every checkpoint correctly and once wrongly,
   turn captions off, leave and resume. Screenshot each stage.
6. **Score it against §8** and record the score, the checks and the deductions in the manifest.
7. **Publish** (commit to `main`, GitHub Pages) and verify the deployed URL plays.
8. **Record what is still open** in the manifest: needs-human-review items, known limitations, next batch.

Never batch-produce. A format is validated on one lesson before it is used on ten
(`VIDEO_PRODUCTION_MANIFEST.md` holds the batch state).

---

## 10. What this standard cannot tell you

- Whether the lesson teaches. Only a delayed test on unfamiliar items can say that, and it has not been
  run.
- Whether the English is natural at B1/B2 register. A teacher has to read it; every lesson stays
  `reviewStatus: needs-human-review` until then.
- Whether the animated speakers help. The multimedia principle says a meaningful graphic helps; it does not
  say these particular drawings do.
- Whether the device voice on his phone is good enough for the lines without a clip. That needs his phone.
