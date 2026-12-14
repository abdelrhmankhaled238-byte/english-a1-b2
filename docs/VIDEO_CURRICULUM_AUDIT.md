# VIDEO CURRICULUM AUDIT

Date: 14 December 2026. Scope: the app as it stands at commit `00fddc9`, and what a video layer would add
to it, where it would add nothing, and where it would be worse than the unit that already exists.

Method: cloned the repository, read the source, and counted the shipped content with a script
(`/tmp/count.mjs` in this session) rather than recalling it. Numbers below are that script's output.
Every judgement is marked as a judgement.

---

## 1. What exists today, counted

| Item | Value | How counted |
|---|---|---|
| Units | 66 | `content/units/*.json` |
| Units per level | A1 21 · A2 21 · B1 21 · B2 3 | `level` field |
| Stage types in use | retrieval 52 · situation 63 · input 63 · noticing 66 · guided 66 · retrieval2 66 · discuss 65 · independent 66 · mastery 66 · reading 3 | `stages[].stage` |
| Dialogue / input lines authored | 359 | `stages[].lines[]` |
| Of those, lines that have a **shipped neural clip** | 44 (12.3%) | FNV-1a of the normalised text matched against `content/audio-index.json` |
| Input-stage items (the units' own example sentences) | 360, of which **349 (96.9%) have a shipped clip** | same check over `stages[].items[]` |
| Distinct English texts across all units | 694, of which 369 (53.2%) have a clip | same check |
| Activities | 845 — `type_word` 429, `transform` 132, `build` 122, `pick` 121, `type_sentence` 40, `listen_pick` 1 | `stages[].activities[].activityType` |
| Audio shipped | 982 clips × 2 voices (`f`, `m`), 11.7 MB total, offline | `assets/a/{f,m}` |
| Unit engine | `src/screens/unit.js`, 941 lines, 10 stages, mastery check, error categories, accepted variants | source |
| Mastery record | `state.mastery[objectiveId] = {recognition, production, retention, at, unitId}`; objective reviews at +1/+3/+7 days | `src/screens/unit.js` |

Two facts matter for everything that follows.

**Fact 1 — the listening material is thin.** 845 activities contain exactly **one** `listen_pick`. The
audit of 12 December said the same thing from the other direction (H1: no dialogue, no gist task, no
second speaker). A video lesson is the one format that can put two voices in a situation with a visual
context and ask what was said, so this is the strongest reason to build one.

**Fact 2 — the recorded audio covers the example sentences but not the authored dialogue.** The units'
own input items (their example sentences) have a shipped clip in 96.9% of cases; the authored situation
dialogues have one in 12.3%. So the app can already say its vocabulary sentences in a recorded voice and
falls back to the device voice exactly where a conversation starts. That is a content/asset gap, not a code
gap, and it decides how a video lesson is built: **the dialogue is assembled from the unit's own recorded
sentences**, in both voices, so the whole exchange plays in the recorded voice, offline, with no new asset.
Where an exchange needs a line that has no clip, the line is either cut or shown as a silent Arabic
narrator beat, so a character never switches voice mid-conversation.

---

## 2. What a video layer adds that the app does not have

Mapped to the findings of `CURRICULUM_AUDIT.md`, so nothing here is a new claim about the app.

| Existing finding | What a video lesson adds | Why the medium helps here specifically |
|---|---|---|
| **H1** no listening comprehension: dictation of an already-visible sentence only | A two-speaker exchange with a visual situation, a gist question before any text is shown, and a detail question afterwards | Two voices, turn-taking and a place cannot be conveyed by a word card. This is the one thing the app genuinely cannot do in text. |
| **C1** speaking is self-reported | A "say it before you see it" checkpoint: the line is played, the learner says the reply aloud, then taps to reveal the model and compares | The video gives a model turn to respond to, with a reason to respond (a person is waiting). The app still cannot score it, and the checkpoint does not pretend to. |
| **H2** feedback is right/wrong | The checkpoint pauses on the line that matters and explains why the reply works, using the error category he actually hit | Feedback attached to the moment of the exchange, not to a review screen later. |
| **H6** no pronunciation teaching | A slow replay of one line, split into thought groups, with the stressed word marked; minimal-pair pairs where both words have shipped clips | Requires the recorded voice, which the app has. Does not require an acoustic model, which it does not have. |
| **C4** B2 is a label, not a demand | A B2 lesson can carry a counter-argument and a register shift in one exchange, which is what B2 discourse actually is | Longer turns with a rhetorical move are exactly what text-only units could not stage. |

---

## 3. Where a video would be **worse** than the current unit

This section exists so the video layer does not spread into places where it lowers quality.

| Task | Why video is worse | Keep as is |
|---|---|---|
| Typed production (`type_word`, `type_sentence`, `transform`, 601 activities) | The learner must produce text; watching cannot substitute, and a player adds a mode switch for no gain | The unit's own stages |
| Sentence building with tiles (`build`, 122) | Manipulating word order is a hands-on task; a video would only demonstrate it | The unit's guided stage |
| SRS review of due items | Retrieval of a specific due item, one at a time, at speed. A lesson would be a detour | `src/screens/session.js` review |
| Dictation | Writing what you hear needs silence and a text box, not a scene | Session dictation |
| Reading comprehension | 200–300 word texts with inference questions are already the strongest part of the B2 units | The unit's reading stage |
| Weekly tests and checkpoints | Assessment should not look like the lesson | `weektests.js`, `checkpoints.js` |
| Vocabulary first exposure | A word's first encounter is cheaper and more precise as a card with audio; a scene spends 5 seconds to teach one word | Words and input stages |

Rule that follows: **the video layer replaces at most the situation and input stages of a unit, and adds
one transfer beat. It never replaces retrieval, guided practice, mastery or review.**

---

## 4. What "video" means here, and what it would take to mean something else

| Capability | Available now | What it would need |
|---|---|---|
| Animated scene, two SVG speakers, mouth and gesture cues | Yes — DOM/SVG in the app | — |
| Shipped recorded voice per line | Yes, where the line matches a shipped clip | — |
| Device voice per line, labelled | Yes | — |
| Captions synced to the line being spoken | Yes — driven by the audio element | — |
| Interactive checkpoints that pause and grade | Yes — reuses the unit engine's classifier | — |
| Offline playback | Yes — JSON precached, clips cached on first play | — |
| Rendered MP4 file | Not by default | A compositor; the timeline JSON is already the input. Only worth it if a lesson must leave the app (e.g. WhatsApp) |
| Photoreal / 3-D characters, accurate lip-sync, camera moves | No | An external video-generation service |
| New neural voice recordings | No | A TTS service or a voice actor |
| AI conversation partner | No | A backend model (out of scope for this app by design) |

The brief asks for the last three. They are named as external in `VIDEO_PRODUCTION_STANDARD.md` §7 and in
the manifest, and nothing in the app claims them.

---

## 5. Where the four pilot lessons sit in the existing pathway

One per level, each inside a unit that already exists, each using that unit's own words and objectives.

| Pilot | Unit | Level | Unit's own objective it serves | Placement in the unit | Why this unit |
|---|---|---|---|---|---|
| `v-w1u4` | `w1u4` — «اعرف نفسك وعرّف غيرك» | A1 | `obj.w1.a-an` (a/an), `obj.w1.be` (am/is/are) | The situation stage: the unit shows the dialogue as text with a play button; the video is the same exchange, staged, with a listening question before the text | The first week he is actually on now; the exchange (introducing yourself and a friend) is the one he needs first |
| `v-w4u1` | `w4u1` | A2 | the unit's own target structure and words | Situation stage | A2 is where travel/requests first appear; a service exchange (asking, clarifying, thanking) is the natural A2 listening task |
| `v-w7u1` | `w7u1` | B1 | the unit's own target structure and words | Situation stage | B1 is where an opinion has to be given and defended in one turn; the exchange carries a disagreement |
| `v-w10u1` | `w10u1` | B2 | the unit's own objective (career decision) | Situation stage, before the reading | The B2 unit has no dialogue at all today (0 lines); the video gives it the spoken version of the same decision the reading discusses |

The B2 unit's own audit note applies: `w10u1` is one of three B2 units, built as a reading-led unit. The
video does not replace the reading; it pre-teaches the spoken situation the reading then analyses.

---

## 6. Performance budget

Measured baseline (`PERFORMANCE_REPORT.md`): FCP 156 ms local, 41 requests, 390 KB transferred, 185 DOM
nodes, 472 KB code+content, 12 MB audio cached on demand.

Budget for the video layer, to be checked after the pilots:

| Item | Budget | Rationale |
|---|---|---|
| New JS | ≤ 30 KB unminified | One screen module; no framework, no player library |
| Per-lesson JSON | ≤ 24 KB | Text only; SVG is drawn in code |
| New binary assets | 0 | No images, no music, no rendered files |
| Added requests at cold start | 0 | Lesson JSON is precached; the player module is imported by the router like every other screen |
| Added DOM nodes while idle | 0 | The player only exists on its own route |
| Audio | existing clips only | Cached on first play, same policy as the app |

A lesson that cannot fit this budget is a lesson that should be a rendered file delivered outside the app,
or not made.

---

## 7. What this audit could not establish

- **Whether video lessons improve his English.** There is no learner data, no pre/post test, and no
  control. The pilots are a production step, not evidence. The only honest measurement path is an external
  test (see `VIDEO_LEARNING_FOUNDATION.md` §1 #16).
- **Whether the device voice is intelligible enough** for the lines that have no shipped clip. This needs
  a listening test with him, on his phone, on the voices his phone actually has.
- **Whether an A1 learner can follow a two-speaker scene** without the gloss. This needs his reaction, not
  an argument.
- **Whether the animated speakers help or distract.** The multimedia principle predicts a graphic that
  carries meaning helps; two cartoon people may or may not carry meaning for him. The pilot asks.
- **The naturalness of the authored dialogue** at B1/B2 register. A teacher has to read it
  (`reviewStatus: needs-human-review` on every lesson file until then).
