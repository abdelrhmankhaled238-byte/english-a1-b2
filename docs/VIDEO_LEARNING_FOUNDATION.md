# VIDEO LEARNING FOUNDATION

Date: 14 December 2026. Scope: what the research actually supports for a video layer in this app, what it
does not support, and the production requirements that follow. Every claim carries a label and a source.

Labels (same convention as `PEDAGOGICAL_FOUNDATION.md`):

- **[E] Established** — the claim is a stated finding of the named source. Effect sizes are quoted only
  where the source states them, and they are the source's numbers, not ours.
- **[A] Assumption** — an engineering or design decision that follows from this app's constraints. It is
  reasonable, it is not evidence, and it must be revisited with learner data.
- **[R] Needs review** — requires a qualified teacher, assessment specialist or native-speaker review
  before it can be called sound.

Nothing here is a measured result of this app. No learner data exists yet (see
`VIDEO_CURRICULUM_AUDIT.md` §7).

---

## 0. The short version

1. **The medium does not teach; the design does.** The evidence is about specific design decisions
   (what to leave out, what to highlight, when to segment, when to ask), not about "video" as a format.
   A well-designed animated dialogue can carry input; a beautiful video with no retrieval does not.
2. **Captions are the one place where this app's learners differ from the populations most multimedia
   research studied.** The redundancy principle's own boundary conditions allow on-screen text in the
   learner's second language. For L2 video, captions have a large measured effect on comprehension and a
   small, non-significant one on production. So: captions on, short, learner-paced, and never the whole
   lesson.
3. **Watching is not mastery, and completion is not learning.** Every lesson must end in retrieval that
   writes into the same mastery record the units already write, and the claim that a learner improved has
   to come from a test that is not ours.
4. **What is honestly producible here** is an in-app animated lesson: SVG scene, two speakers, the app's
   own shipped neural clips, captions synced to the audio, checkpoints that pause playback. No AI video
   generation exists in this environment; the steps that would need it are named in
   `VIDEO_PRODUCTION_STANDARD.md` §7.

---

## 1. What the evidence supports

| # | Claim | Source | What it changes in this app |
|---|---|---|---|
| 1 | People learn better from words plus relevant graphics than from words alone, but only when the graphic carries meaning; decorative graphics do not help. | [E] Mayer 2021, multimedia principle | A scene must show the referent of the sentence (who speaks, where, which object). No decorative animation. |
| 2 | Coherence: deleting extraneous material improves learning (18 of 19 tests, median d = 0.86). | [E] Mayer 2021 | No background music, no intro sting, no logo animation, no stock footage, no "fun facts". |
| 3 | Signaling: cues that highlight the essential material help (26 of 28 tests, median d = 0.70). | [E] Mayer 2021 | Highlight the target structure while it is spoken; mark the speaker who is talking; use a pointer, not a paragraph. |
| 4 | Redundancy: adding on-screen text that duplicates narration usually does not help (8 of 12 tests, median d = 0.10) — **but the effect "can be diminished or even reversed when … the words are in the learner's second language", when the text is short, and when the lesson is learner-paced.** | [E] Mayer 2021, redundancy principle and its boundary conditions | This is the licence for L2 captions in this app, and its limits: short caption lines, learner-paced, never a full transcript on screen. |
| 5 | Segmenting: learner-paced segments beat one continuous presentation (7 of 7 tests, median d = 0.67). | [E] Mayer 2021 | A pause-and-continue checkpoint is a feature of the design, not a compromise. The player advances on a button after each checkpoint. |
| 6 | Pre-training: teaching the names and characteristics of key elements before the explanation helps (10 of 10 tests, median d = 0.78), and the effect shrinks for high-prior-knowledge learners. | [E] Mayer 2021 | A video may not introduce brand-new vocabulary as its first beat. The unit's retrieval stage already pre-trains; the video assumes it. |
| 7 | Modality: spoken words beat printed words for narrated graphics (18 of 19 tests, median d = 1.00), with the same L2 and learner-paced exceptions as #4. | [E] Mayer 2021 | Narration is primary; text is a support layer the learner can turn off. |
| 8 | Temporal contiguity: present spoken words at the same time as the corresponding graphic (8 of 8 tests, median d = 1.31). | [E] Mayer 2021 | The caption must appear when the line is spoken, and the highlighted referent must change with it. This is why the player is time-driven, not tap-through. |
| 9 | Captioned L2 video: 18 studies; large average effect on listening comprehension (g = 0.99 across 15 studies), larger on receptive tests (g = 1.44) than productive ones (g = 0.55, not significant); proficiency level did not moderate the effect. | [E] Montero Perez, Van Den Noortgate & Desmet 2013 | Captions raise comprehension and recognition. They do not by themselves build production. Therefore a captioned video cannot be the whole lesson: production checkpoints are mandatory, and the productive gain is the part that has to be earned elsewhere. |
| 10 | In 6.9 million MOOC video sessions, shorter videos were much more engaging (recommendation: chunks under 6 minutes), talking head interspersed with slides beat slides alone, and engagement is "a necessary (but not sufficient) prerequisite for learning". | [E] Guo, Kim & Rubin 2014 | Duration is set by the objective and by the 15-minute session, not by watch time. Completion is a secondary indicator and is recorded as such. |
| 11 | Retrieval practice: taking a test produces better long-term retention than restudying the same material. | [E] Roediger & Karpicke 2006 | Every video ends in retrieval, never in a summary slide. The last beat is always a question. |
| 12 | Distributed practice: 839 assessments in 317 experiments; the interval that maximises retention grows with the retention interval. | [E] Cepeda, Pashler, Vul, Wixted & Rohrer 2006 | A video hands its objectives to the existing scheduler (+1/+3/+7 days in `src/screens/unit.js`). It never claims retention itself. |
| 13 | Interleaving: mixed practice beat blocked practice on a delayed test (Rohrer & Taylor 2007, two experiments). | [E] Rohrer & Taylor 2007 | Videos must not become a binge-able block. The catalogue is used across levels and revisited by the review queue, not consumed in order for its own sake. |
| 14 | Instructed SLA, ten principles: formulaic expressions plus rule-based competence, meaning focus, form focus, implicit knowledge first, respect the built-in syllabus, extensive input, output, interaction, individual differences, and assessment of **free as well as controlled production**. | [E] Ellis 2005 | A video can carry input and model interaction. It cannot carry the learner's output; the checkpoint must require production (say it, type it, choose the reply), and assessment must not be recognition-only. |
| 15 | Intelligent tutoring systems: median effect +0.66 SD over conventional instruction across 50 evaluations, **but the size depended heavily on whether the test was locally developed or standardized**. | [E] Kulik & Fletcher 2016 | The second half is the warning for us: our own mastery check will flatter the app. Any claim that the learner improved must come from a test the app did not write. |
| 16 | Product-level measurement: 225 adult Duolingo learners who completed beginning Spanish/French courses reached Intermediate Low in reading and Novice High in listening on ACTFL tests, comparable to four semesters of university study; a Babbel study (54 learners, about 12 h over 12 weeks) reported +0.7 ACTFL sublevel on OPIc. | [E] Jiang et al. 2021 (and the Babbel study as reported there) | This is the shape of an honest efficacy claim: an external test, a stated number of hours, a named starting level. Nothing in this app may claim a level from its own completion data. |
| 17 | Pronunciation instruction has been meta-analysed as an intervention with measurable effects (Lee, Jang & Plonsky 2015, *Applied Linguistics* 36(3)). | [E] that the intervention is studied and effects are reported | The app has no acoustic model offline. A "pronunciation workshop" here can teach noticing (minimal pairs, word stress, weak forms, slow replay) and can flag which words a Chromium recogniser missed. It cannot score pronunciation, and it must not pretend to. |
| 18 | There is no adequate evidence that instruction matched to a learner's self-reported style (visual/auditory) improves learning. | [E] Pashler, McDaniel, Rohrer & Bjork 2008 | No "learning style" setting, no "visual learner" path. Every lesson carries audio, text and interaction for everyone. |
| 19 | CEFR descriptors are "can do" statements, including mediation and online interaction, and levels are defined by what a learner can do, not by a grammar list. | [E] Council of Europe, CEFR Companion Volume 2020 | Every lesson's objective is written as a can-do. "Present simple" is not an objective; "ask and answer where someone lives" is. |

---

## 2. What the evidence does not support, and the brief assumes

The brief (Telegram, 14 December 2026) asks for several things that the literature does not back. They are
listed here so no later document quietly inherits them.

| Brief's assumption | What the evidence says | Decision in this app |
|---|---|---|
| "Video-supported … produces measurable improvements" as a property of video. | The medium is not the variable; the design decisions in §1 are. | We build to the design principles and measure with an external test. No claim is made for "video". |
| Completing videos is progress. | Guo et al. separate engagement from learning explicitly. | Completion is logged as a secondary indicator in `state.videos`, never shown as mastery. |
| Every video needs characters with natural movement, consistent appearance, accurate lip-sync. | These are production-quality criteria from human/AI video pipelines. Lip-sync accuracy is not measurable in a DOM animation. | We do not claim lip-sync. Mouth and gesture animation is a speaking cue, and the standard says so in plain words. |
| Twelve formats, one per lesson category. | Format should follow the objective; variety for its own sake adds production cost and cognitive load (coherence, #2). | Seven formats are producible; the catalogue in the standard lists them with the objective each serves, and one format is explicitly marked "cannot be produced here". |
| A 90/100 internal score certifies quality. | Kulik & Fletcher's alignment warning: internal, locally written tests flatter the product. | The rubric is a gate on production defects, not evidence of learning. The manifest labels every score as internal, and §6 of the standard says what it cannot tell us. |
| Pre-A1 … C2 coverage. | The app's own audit already concluded C1/C2 are out of scope, and there is no Pre-A1 content. | The video layer covers the levels that exist: A1, A2, B1, B2. A Pre-A1 or C1 pilot would be content invention, not production. |

---

## 3. The one real tension: captions

This is the decision that decides the whole look of the lesson, so it is written out.

- Multimedia research on **native-language** learners says do not put the narration on screen (redundancy,
  d = 0.10 favouring no text).
- The same source lists the exceptions that apply to us: **the words are in the learner's second
  language**, the text is short, and the lesson is learner-paced.
- L2 research on **captioned video** finds a large comprehension effect and a weak, non-significant
  production effect.

**Decision [A], grounded in #4, #7 and #9:**

1. Captions are **on by default at A1 and A2**, where the written form is part of the learning objective
   (English spelling is not transparent, and he cannot yet hold a sentence in working memory from sound
   alone).
2. At B1 and B2 the first pass is **audio-first**: the caption appears only for the line being spoken, in
   short form, and a "listen again with text" control is one tap away. The checkpoint after the pass tests
   what was heard, not what was read.
3. Captions are always **one line at a time**, never a scrolling transcript, and the learner can turn them
   off. The setting is remembered.
4. The Arabic gloss is a **separate toggle**, off by default from A2 up, because a visible translation
   turns a listening task into a reading task.

**What would change this decision:** if his own checkpoints show that he answers caption-assisted items
correctly and the same items audio-only incorrectly, the captions are doing the work and the audio-first
pass has to be longer. That measurement is built into the checkpoint record (`heardFirst` in
`state.videos`), so the decision can be revisited with his data rather than argued.

---

## 4. Duration and pacing

| Level | Target length | Scene count | Why |
|---|---|---|---|
| A1 | 75–120 s | 4–5 | 4–6 short lines, one structure, one transfer line. |
| A2 | 100–160 s | 5–6 | Adds a complication to the same situation type. |
| B1 | 150–240 s | 6–7 | Adds a decision the speaker has to make and a longer turn. |
| B2 | 180–300 s | 6–8 | Adds a counter-argument, a register shift or an inference the learner must draw. |

These are **[A]** engineering budgets derived from two facts: the session target is 12–15 minutes for ten
stages (`LESSON_DESIGN_STANDARD.md` §3), so the video cannot take more than about a fifth of it; and Guo
et al.'s sub-6-minute finding is about engagement, not about a learning optimum, so it is a ceiling rather
than a target.

Nothing in the player is timed against the learner. A checkpoint waits indefinitely. There is no countdown
anywhere (the app's own rule, kept).

---

## 5. What a video lesson can and cannot do in this environment

**Can, today, offline, with no backend:**

- A two-speaker scene drawn in SVG with a background that carries the situation.
- **Shipped neural audio** for any line whose text matches a shipped clip. The app ships 982 clips per
  voice (480 words + 480 example sentences + chants) in two voices, and `src/audio.js` already resolves a
  clip by an FNV-1a hash of the normalised text. A dialogue built from the unit's own example sentences
  therefore plays in the shipped voice, offline, with no new asset.
- Device text-to-speech for any other line, **labelled on screen** as the device voice (existing app rule:
  never let the device voice pass for the recorded one).
- Captions that appear exactly when the line is spoken, driven by the audio element's own events.
- Checkpoints that pause playback, grade with the unit engine's own classifier (`classify()` and
  `normAnswer()` from `src/screens/unit.js`), give the error-category feedback, and write to
  `state.mastery` under the same objective ids the units use.
- Speed control (0.75× / 1× / 1.25×) and replay of a single line, both free because the audio element
  supports them.

**Cannot, in this environment:**

- Generate new neural audio. There is no TTS service in this build environment; the shipped clips are the
  only recorded voice available. Lines that do not match a shipped clip use the device voice.
- Lip-sync, facial expression, body rigging, camera work, depth, real footage, or AI avatars.
- An AI conversation partner. There is no runtime model; the "speaking simulation" format is a scripted
  branch, which is what the app already does in `scenarios.js`.
- Acoustic pronunciation scoring.
- Adaptive difficulty chosen by a model. Adaptivity here is rules over data that already exists in
  `b2state.v1` (which objectives are due, which were failed, which words lapse).

**Would need an external service (named, not pretended):**

| Production step | Why it needs an external service | What this repo can hand over instead |
|---|---|---|
| Photoreal or stylised 3-D characters with accurate lip-sync | Needs a video-generation or animation pipeline | The scene-by-scene storyboard, the line list with timing, the cast sheet with appearance notes, the caption file |
| Studio or professional voice recording | Needs a voice actor or a licensed neural voice | The script with pronunciation notes and stress marks, per-line durations, and the exact clip keys the app will look for |
| Rendered MP4 with music and transitions | Needs a compositor and assets | The timeline JSON, which any editor can read, plus the exported caption file |
| Cultural or documentary footage | Needs licensed footage | The authored situation text and the questions that go with it |

---

## 6. Requirements this research puts on every lesson

These are the production requirements derived from §1. The standard (`VIDEO_PRODUCTION_STANDARD.md`)
turns them into a rubric; the manifest records them per lesson.

1. **One can-do objective per lesson**, taken from the unit's own objective ids. No lesson covers two
   unrelated structures.
2. **A hook that is a communication problem**, not a greeting: something the learner would want to say.
3. **The objective stated as a can-do**, in Egyptian Arabic, in one line, before any teaching.
4. **Exposure before explanation**: the target structure appears inside a situation the learner can follow
   from context alone.
5. **Every visual carries information** that the audio does not already give (coherence, #2). No
   decorative motion, no music, no logo.
6. **One caption line at a time, synced to the audio** (temporal contiguity, #8).
7. **The target form is signalled while it is spoken** (signaling, #3): a highlight, an underline, a
   bracket, never a paragraph.
8. **At least one checkpoint that requires production**, not only recognition (Ellis #14, captions #9).
9. **A transfer beat**: the same function in a different situation, so the lesson does not teach one
   script.
10. **Corrective feedback by error category**, using the app's fixed category list, with the rule in one
    sentence, then a second item of the same kind.
11. **The last beat is retrieval**, never a summary (#11).
12. **The lesson hands its objectives to the scheduler**; it never marks retention itself (#12).
13. **Nothing is timed**, nothing is scored on speed, no streak is attached to watching.
14. **The lesson is optional**: the unit must work unchanged if the learner never opens the video.
15. **Every line is either a shipped clip or labelled as the device voice.**
16. **The lesson works offline** from a cold cache after one online visit (JSON precached, clips cached on
    first play, same policy as the rest of the app).
17. **The lesson is small**: no new binary assets. Budget: ≤ 24 KB of JSON per lesson, no images beyond
    SVG drawn in code.
18. **Nothing in the lesson claims a level, a certificate or a score.** The level tag describes the
    material's design target, as everywhere else in the app.

---

## 7. Sources

All URLs were opened in this session.

1. Mayer, R. E. *Research-Based Principles for Designing Multimedia Instruction* (chapter; reports the
   principle-by-principle meta-analysis in Mayer 2021 with median effect sizes and boundary conditions).
   https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-research-based-principles-for-designing-multimedia-instruction-mayer.pdf
2. Mayer, R. E. (2017). Using multimedia for e-learning. *Journal of Computer Assisted Learning*.
   https://onlinelibrary.wiley.com/doi/10.1111/jcal.12197
3. Mayer, R. E. (2021). Evidence-based principles for how to design effective instructional videos.
   *Journal of Applied Research in Memory and Cognition*.
   https://doi.org/10.1016/j.jarmac.2021.03.007
4. Guo, P. J., Kim, J., & Rubin, R. (2014). How video production affects student engagement: an empirical
   study of MOOC videos. *Proceedings of Learning @ Scale 2014*.
   https://dl.acm.org/doi/10.1145/2556325.2566239 ·
   https://www.cs.rochester.edu/hci/pubs/pdfs/edX-MOOC-video-production-and-engagement_LAS-2014.pdf
5. Montero Perez, M., Van Den Noortgate, W., & Desmet, P. (2013). Captioned video for L2 listening and
   vocabulary learning: a meta-analysis. *System*.
   https://doi.org/10.1016/j.system.2013.07.013
6. Roediger, H. L., & Karpicke, J. D. (2006). Test-enhanced learning: taking memory tests improves
   long-term retention. *Psychological Science*.
   https://doi.org/10.1111/j.1467-9280.2006.01693.x
7. Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T., & Rohrer, D. (2006). Distributed practice in verbal
   recall tasks: a review and quantitative synthesis. *Psychological Bulletin*.
   https://doi.org/10.1037/0033-2909.132.3.354
8. Rohrer, D., & Taylor, K. (2007). The shuffling of mathematics problems improves learning.
   *Instructional Science*. https://doi.org/10.1007/s11251-007-9015-8
9. Ellis, R. (2005). Principles of instructed language learning. *System*.
   https://doi.org/10.1016/j.system.2004.12.006
10. Kulik, J. A., & Fletcher, J. D. (2016). Effectiveness of intelligent tutoring systems: a meta-analytic
    review. *Review of Educational Research*. https://doi.org/10.3102/0034654315581420
11. Jiang, X., et al. (2021). Evaluating the reading and listening outcomes of beginning-level Duolingo
    courses. *Foreign Language Annals*. https://onlinelibrary.wiley.com/doi/full/10.1111/flan.12600
12. Lee, J., Jang, J., & Plonsky, L. (2015). The effectiveness of second language pronunciation
    instruction: a meta-analysis. *Applied Linguistics* 36(3), 345–366.
    https://doi.org/10.1093/applin/amu040
13. Pashler, H., McDaniel, M., Rohrer, D., & Bjork, R. (2008). Learning styles: concepts and evidence.
    *Psychological Science in the Public Interest*.
    https://doi.org/10.1111/j.1539-6053.2009.01038.x
14. Council of Europe (2020). *Common European Framework of Reference for Languages: Companion Volume*.
    https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-descriptors

---

## 8. What needs human review before this is called sound

- **[R]** The caption policy in §3. It is a defensible reading of the boundary conditions, not a measured
  optimum for this learner.
- **[R]** The level of the authored dialogue in each pilot (naturalness, register, whether an A2 learner
  would understand it without the gloss).
- **[R]** Whether the transfer beat actually transfers: only a delayed, unfamiliar item can tell.
- **[R]** The duration budgets in §4. They are engineering numbers.
- **[R]** Any pronunciation claim: the app teaches noticing and flags recogniser misses; a teacher has to
  judge intelligibility.
