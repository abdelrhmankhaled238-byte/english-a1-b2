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
| 1 | Pilot: one lesson per level (A1, A2, B1, B2), integrated into the unit they belong to | in production |
| 2 | Scale to the first four weeks at A1 (the weeks he is actually working through) | not started — blocked on Batch 1 review |
| 3 | A2 weeks 4–6 | not started |
| 4 | B1 weeks 7–9 | not started |
| 5 | B2 weeks 10–12 (three units) | not started |

No batch starts before the previous one has a reviewed score and a recorded decision.

---

## 2. Lessons

| ID | Unit | Level | Format | Length | Stages | Clips | Status | Score |
|---|---|---|---|---|---|---|---|---|
| `v-w1u4` | `w1u4` | A1 | conversation | — | — | — | planned | — |
| `v-w4u1` | `w4u1` | A2 | conversation | — | — | — | planned | — |
| `v-w7u1` | `w7u1` | B1 | conversation | — | — | — | planned | — |
| `v-w10u1` | `w10u1` | B2 | conversation + listening challenge | — | — | — | planned | — |

The table is filled in §4 as each lesson is built. A row is only marked `live` after the deployed URL was
played on a 390×844 viewport.

---

## 3. Infrastructure

| Item | State |
|---|---|
| `src/screens/video.js` (player) | not started |
| `content/videos/` (lesson files) | not started |
| `src/videos.js` (the one list of lessons) | not started |
| Route `#/video/<id>` in `src/main.js` | not started |
| Entry from the unit's situation stage (`src/screens/unit.js`) | not started |
| `sw.js` precache + version bump | not started |
| Caption / voice / speed preferences in `b2state.v1` | not started |
| `state.videos` record (per-lesson runs, checkpoint results, heardFirst) | not started |
| Automated checks (`tools/check-videos.mjs`) | not started |

---

## 4. Per-lesson record

Template — one block per lesson, filled only from a run that happened.

```
### <videoId> — <title>
- Unit / level / format:
- Built: <commit>
- Automated checks: schema ok · English sweep <n> hits · answer keys ok · variants ok · caption/audio ok ·
  clip match <n>/<n> lines · size <n> KB
- Driven on 390×844: <what was done> (correct path, wrong path, captions off, resume)
- Screenshots:
- Score: <n>/100 — deductions: <criterion −points: reason>
- Critical errors found and fixed:
- Open / needs human review:
- Decision on the format:
```

---

## 5. Known limitations of the current production method

These are true of every lesson in this manifest until they are fixed, and they are not lesson defects:

1. **Audio coverage.** Only lines whose text matches a shipped clip play in the recorded voice. Everything
   else is the device voice, labelled on screen. Fixing this needs a TTS service or a voice actor; it is not
   a code problem.
2. **No lip-sync, no facial expression, no camera work.** The speakers are SVG shapes with a mouth cue. The
   app does not claim otherwise anywhere.
3. **No acoustic pronunciation scoring.** Pronunciation lessons teach noticing and flag recogniser misses.
4. **The QA score is internal.** It measures production defects, not learning.
5. **No learner data.** Nothing in this manifest says a lesson improved his English.
6. **`reviewStatus: needs-human-review`** on every lesson file: the authored dialogue has not been read by
   a teacher.

---

## 6. What the next stretch should do

1. Finish Batch 1 and review it with him: does the animated lesson feel worth 90 seconds of his 15-minute
   session, or would he rather have the same dialogue as text with a play button?
2. Fix the device-voice problem if it turns out to matter to him: a TTS pass over the 315 authored dialogue
   lines that have no clip would be the single biggest quality gain in the app.
3. Then Batch 2, one format per batch, never ten lessons at once.
