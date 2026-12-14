# VIDEO PRODUCTION MANIFEST

Living document. Any agent resuming this work reads this file first. Update it at the end of every stretch;
never mark a row done that was not built, deployed and checked. Scores are **internal production scores**
against `VIDEO_PRODUCTION_STANDARD.md` §8 — they are not evidence of learning.

Repo: `abdelrhmankhaled238-byte/english-a1-b2` · Live: https://abdelrhmankhaled238-byte.github.io/english-a1-b2/
Standard: `docs/VIDEO_PRODUCTION_STANDARD.md` · Why: `docs/VIDEO_LEARNING_FOUNDATION.md` · What exists:
`docs/VIDEO_CURRICULUM_AUDIT.md`

Status legend: `built` = file exists and plays · `checked` = automated checks pass · `driven` = walked
through on a 390×844 viewport · `live` = deployed and played on the live URL · `open` = known issue.

---

## 1. Batch state

| Batch | Scope | State |
|---|---|---|
| 0 | Foundation, audit, standard, manifest | done 14 Dec 2026 |
| 1 | Pilot: one lesson per level (A1, A2, B1, B2), integrated into the unit they belong to | **built, checked, driven, live** |
| 2 | Scale to the first four weeks at A1 (the weeks he is actually working through) | not started — waits on his verdict on Batch 1 |
| 3 | A2 weeks 4–6 | not started |
| 4 | B1 weeks 7–9 | not started |
| 5 | B2 weeks 10–12 (three units) | not started |

No batch starts before the previous one has a reviewed score and a recorded decision.

---

## 2. Lessons

| ID | Unit | Level | Format | Spoken | Session | Beats | Scenes | Checkpoints | Branch | Recorded clips | Status |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `v-w1u4` | `w1u4` | A1 | conversation | 44 s | ~2.8 min | 22 | 8 | 4 (3 prod, 1 rec) | yes | 11/11 | live, reference model |
| `v-w4u1` | `w4u1` | A2 | conversation | 51 s | ~2.9 min | 23 | 8 | 4 (3 prod, 1 rec) | yes | 12/12 | live, reference model |
| `v-w7u1` | `w7u1` | B1 | conversation | 52 s | ~3.2 min | 23 | 8 | 4 (3 prod, 1 rec) | yes | 11/11 | live, reference model |
| `v-w10u1` | `w10u1` | B2 | conversation | 61 s | ~3.6 min | 23 | 8 | 4 (3 prod, 1 rec) | yes | 12/12 | live, reference model |

Scores from the first pass (95 / 95 / 93 / 94) are **not** re-issued for this pass: the reference models
have not been re-scored against the rubric, and the two visual deductions (frame crop, beat card over the
speakers) are now partly fixed by the taller checkpoint frame and the bottom-aligned card. Re-score before
Batch 2.

Spoken length is measured with `ffprobe` over the shipped mp3 files (`measuredSpokenSeconds` in each lesson
file). Session length adds ~25 s per checkpoint. **Every character line is a shipped recorded clip in both
voices** — the device voice is never used in the pilots, because the dialogue was assembled from the unit's
own recorded sentences (`VIDEO_CURRICULUM_AUDIT.md` §1, Fact 2).

---

## 3. Infrastructure

| Item | State |
|---|---|
| `src/screens/video.js` (player, ~600 lines) | built |
| `content/videos/*.json` (4 lesson files) | built |
| `src/videos.js` (the one list of lessons) | built |
| Route `#/video/<id>` in `src/main.js` | built |
| Entry from the unit's situation stage (`src/screens/unit.js`) | built |
| `sw.js` precache + version bump | built |
| Caption / speed preferences in `b2state.v1` (`state.videos[id]`) | built |
| `state.videos` run record (beats seen, checkpoint results, `heardFirst`) | built |
| Automated checks (`tools/check-videos.mjs`) | built, exit 0 on all four |

---

## 4. Per-lesson record

### v-w1u4 — أول يوم في الفصل: عرّف نفسك (A1, unit w1u4)
- Format: conversation, two speakers, classroom then home.
- Automated checks: schema ok · 9/9 lines have a clip in both voices · 0 English error patterns · answer
  keys ok · every typed item has variants · one recognition item, three production · 7.8 KB · stages 1,3,4,5,6,7
  present · objectives `obj.w1.be`, `obj.w1.a-an` exist in the unit.
- Driven on 390×844: played from beat 1 through the line beats (captions and Arabic gloss shown, no device
  voice label because every line is a clip); a wrong answer to c4 gave the hint only; the correct answer gave
  "صح" and wrote `state.mastery["obj.w1.be"].production = "pass"` with `recognition: null`,
  `retention: null`; `state.videos["v-w1u4"].checkpoints["v-w1u4.c4"] = {ok:true, attempts:2, assisted:false}`.
- Score 95/100. Deductions: −1 cognitive load (the beat card sits over the speakers on text beats), −1 visual
  (the 3:2 frame crops the bodies), −1 authenticity ("My mother is at home." is a thin reply in the transfer
  scene), −1 accessibility (a text beat advances on its own unless he presses وقف), −1 mobile (the checkpoint
  needed a taller frame, added).
- Open: needs a teacher's read of the dialogue; the transfer scene is the weakest of the four.

### v-w4u1 — في المحل: السعر والمقاس (A2, unit w4u1)
- Automated checks: 11/11 lines clipped in both voices · 0 error patterns · keys ok · 8.2 KB · all stages.
- Driven: the listening checkpoint (c1) shows an audio replay button and Arabic options, and the option is
  compared as a label — the earlier build compared options through the latin-only normaliser and would have
  marked every Arabic option wrong; that is fixed and re-checked.
- Score 95/100. Deductions: −1 cognitive load, −1 visual (frame crop), −1 authenticity (the shop lines are
  strung sentences rather than one flowing exchange), −1 accessibility, −1 mobile.
- Open: the teacher read; whether "We are staying at a small hotel." reads as a shop conversation or as an
  aside (it is a deliberate change of scene, but the scene does not change on screen).

### v-w7u1 — قبل السفر: نصيحة وشرط (B1, unit w7u1)
- Automated checks: 11/11 lines clipped · 0 error patterns · keys ok · 8.1 KB · all stages.
- Driven: c1 (should + infinitive) and c2 (first conditional) both graded; c4 is the single listening item.
- Score 93/100. Deductions: −2 authenticity (the "It might rain this evening" → "If it rains, we will stay at
  home" turn is a grammar example more than a real reply), −1 cognitive load, −1 visual, −1 accessibility,
  −1 mobile.
- Open: the teacher read; a second exchange would make the advice feel like a conversation.

### v-w10u1 — قرار مهني: آخد المخاطرة ولا لأ؟ (B2, unit w10u1)
- Automated checks: 11/11 lines clipped · 0 error patterns · keys ok · 8.8 KB · all stages.
- Driven: c1 (third conditional gap), c2 (wish + past perfect, typed), c3 (discourse connector, recognition),
  c4 (would have + past participle). Captions are off by default at B2, as the standard says.
- Score 94/100. Deductions: −1 assessment validity (c1 supplies the sentence and asks for the gap, which cues
  the form more than a free production would), −1 cognitive load, −1 visual, −1 accessibility, −1 mobile,
  −1 authenticity ("If only I had more time." is a wish form sitting inside a third-conditional explanation).
- Open: the teacher read; the B2 unit has no dialogue of its own, so this is the only spoken version of the
  decision the reading discusses.

---

## 5. Known limitations of the current production method

True of every lesson in this manifest until they are fixed, and not lesson defects:

1. **Audio coverage.** A character line plays in the recorded voice only if its text matches a shipped clip.
   The pilots were built that way (100% coverage), which is also why their dialogue is assembled from the
   app's own sentences. The 315 authored unit dialogue lines with no clip still play in the device voice.
   Fixing that needs a TTS service or a voice actor; it is not a code problem.
2. **No lip-sync, no facial expression, no camera work.** The speakers are SVG shapes with a mouth cue. The
   app does not claim otherwise anywhere.
3. **No acoustic pronunciation scoring.** A pronunciation lesson here can teach noticing only.
4. **The QA score is internal.** It measures production defects, not learning.
5. **No learner data.** Nothing in this manifest says a lesson improved his English. The only honest test is
   a delayed, unfamiliar item, or an external test.
6. **`reviewStatus: needs-human-review`** on every lesson file: no teacher has read the dialogue yet.
7. **Deploy lag.** The service worker fetches code with `cache: 'reload'` and the shell is cache-busted per
   release (`?v=`), but a browser that visited in the previous few minutes can still show the older shell for
   one load. A reload fixes it. This bit the verification session: the checkpoint frame fix
   (`min-height: 340px` so a card with three options and a replay button is never cut off) was confirmed by
   injecting the rule into the loaded page — frame 340 px, card 316 px, all three options visible — but not on
   a fresh load of the delivered stylesheet. **First thing in the next stretch: load the page fresh and
   confirm the checkpoint frame and the progress row look right, then delete this paragraph.**

---

## 6. What the next stretch should do

1. Ask him one question: is a 40–60 second animated exchange with three or four questions worth two minutes
   of his 15-minute unit, or would he rather have the same dialogue as text with a play button?
2. If yes, Batch 2: the rest of week 1 (six more units), one format per batch, then stop and ask again.
3. The single biggest quality gain is not more lessons: it is recording the 315 authored dialogue lines that
   have no clip. Until that happens, most of the app's conversations are still the device voice.

---

## 7. Development log — 14 December 2026, second pass (his development brief)

He answered the open question: keep the animated interactive scenes, develop them before scaling. The
ten requirement blocks and what each one changed:

| Block | What was actually built | What is still open |
|---|---|---|
| 1 Visual | Faces (eyes with pupils, brows, ears, hair per person), moods (neutral / smile / think / surprise / concern) and gestures (rest / open / raise / point / think) per line, blink, speaker glow, and a camera move towards whoever is speaking | More environments (only five backgrounds), walk-in transitions |
| 1 Mouth sync | `tools/make-envelopes.mjs` decodes every line with ffmpeg, stores one RMS digit per 40 ms in the lesson file, and the player maps `audio.currentTime` to a mouth shape. 1,997 digits across the four lessons | Approximate by design: one shape covers a vowel and a consonant. No phoneme timing, and it is never described as lip-sync |
| 2 Educational | Blind listening (the caption appears only after the line), prediction before the reply, and a branch the conversation reacts to | The full cycle (notice → infer → produce → transfer) exists only in the A1 lesson so far |
| 3 Levels | A1 reference model rebuilt: hook, blind input, branch, guided note, predict item, two production items, transfer scene | A2, B1, B2 are still the first-pass structure; cognitive-demand differentiation is next |
| 4 Translation | Ladder: A1/A2 gloss on, B1/B2 gloss only after the first miss or on request (`arUnlocked`) | Per-learner adaptation from measured performance |
| 5 Interaction variety | predict, branch, blind, typed production with accepted variants, single-recognition item, slow replay | order-the-dialogue, spot-the-error, reformulate |
| 6 Branching | `branch` beat: options route to different scenes, the character answers differently, the choice is stored in `state.videos[id].branches` and a toast explains the consequence | Two-way branches only; no third turn |
| 7 Measurement | Transfer item in a new situation in all four lessons (`transfer: true`); a pass on it writes the objective into `state.objectives` with the same +1/+3/+7 offsets the units use, tagged `from: 'video'`; mastery stays production-only and retention is never set by the lesson | End-to-end observation of the queue write (see the cache note below), and a delayed retrieval record that can mark retention |
| 8 Audio | Not addressed this pass: the lessons still use only shipped clips | Free offline TTS (piper) test in the build box; until then a line without a clip becomes a narrator beat |
| 9 Performance | Player loaded on demand (42 JS files and 46 requests instead of 43/47; FCP 1704 ms vs 2136 ms on the same cold load). During playback: median frame 16.7 ms, p95 16.7 ms, zero frames over 32 ms | Re-measure on a mid-range Android, not a cloud browser |
| 10 Duration | A1 now 165 s estimated, spoken length measured from the clips | Per-level bands are guidance; the B-level lessons have not been re-timed |

Lesson files after this pass: `v-w1u4` 13.0 KB / 22 beats / 8 scenes / 4 checkpoints; `v-w4u1` 11.6 KB;
`v-w7u1` 11.4 KB; `v-w10u1` 12.2 KB. Budget 24 KB. Automated checks still exit 0.

**Second finding worth recording:** the service worker serves `content/videos/*.json` stale-while-revalidate,
so the first lesson opened after a content deploy can run the previous version of that lesson for one load.
That is what happened when I tried to observe the spaced-return write: the transfer item graded correctly
against the old file, which had no `transfer` flag, so nothing was queued. The deployed file and player are
both correct (checked by fetching them directly); the write itself is **unverified end to end** and is the
first thing to check next run, after clearing the cache or opening the lesson twice.

**Finding worth recording:** in a headless cloud browser, `audio.play()` for a shipped clip is refused with
`NotAllowedError`, because programmatic playback has no media activation. The player used to answer that by
silently switching to the device voice, which is how an earlier screenshot showed «صوت الجهاز» on a line
that has a recording. It now retries once and then shows «اضغط على الجملة عشان تسمعها»; a tap plays the
recording. On a phone the first tap on «شغّل» is a real gesture, so the clean path is expected there — but it
has not been observed on a device, only inferred from the policy. **Verify on his phone next run.**

## Measured spoken length (from the shipped envelopes)

`tools/check-videos.mjs` measures spoken length from each lesson's envelope strings (40 ms per digit)
instead of trusting a hand-written estimate, and fails a lesson whose `estimatedSeconds` is smaller
than its measured speech. The table below is the checker's own output, so it cannot drift from the
audio that ships.

| lesson | level | lines | spoken | file |
| --- | --- | --- | --- | --- |
| v-w10u1 | B2 | 12 | 27.9s | 13669B |
| v-w1u1 | A1 | 7 | 10.1s | 11733B |
| v-w1u4 | A1 | 11 | 14.5s | 13011B |
| v-w1u5 | A1 | 7 | 10.8s | 10965B |
| v-w1u6 | A1 | 6 | 9.6s | 10615B |
| v-w1u7 | A1 | 6 | 8.4s | 10351B |
| v-w2u1 | A1 | 7 | 13.1s | 11112B |
| v-w2u2 | A1 | 7 | 14.2s | 11019B |
| v-w2u3 | A1 | 6 | 10.1s | 10552B |
| v-w2u4 | A1 | 7 | 13.8s | 11229B |
| v-w4u1 | A2 | 12 | 21.7s | 13583B |
| v-w4u2 | A2 | 12 | 21.4s | 14819B |
| v-w4u3 | A2 | 12 | 18.6s | 14230B |
| v-w4u4 | A2 | 12 | 19.9s | 13914B |
| v-w4u5 | A2 | 12 | 19.3s | 14358B |
| v-w4u6 | A2 | 12 | 20.8s | 14222B |
| v-w4u7 | A2 | 12 | 21.3s | 14144B |
| v-w7u1 | B1 | 11 | 20.4s | 12459B |
