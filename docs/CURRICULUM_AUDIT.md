# CURRICULUM AUDIT — English A1–B2 app

Date: 12 December 2026. Scope: the whole app in `abdelrhmankhaled238-byte/english-a1-b2` at commit `1c053db`.
Method: read every source file, counted the shipped content with a script, read a random sample of 30
word examples by eye, ran the app in a 390x844 viewport and measured load. Every number below was
produced by a command in this session, not recalled. Where a judgement is mine and not a measurement,
it is written as a judgement.

Severity: **Critical** = the app cannot honestly claim the learning outcome it implies.
**High** = a named learning mechanism is missing or broken. **Medium** = quality or scale limit.
**Low** = housekeeping.

---

## 1. What the app is, in numbers

| Item | Value | How counted |
|---|---|---|
| Architecture | static PWA, no build step, ES modules, hash router, one storage key `b2state.v1` | `src/main.js`, `src/store.js` |
| Course | 12 weeks x 7 days = 84 days | `content/weeks.json`, `src/data.js` |
| Levels claimed | A1 (w1-3), A2 (w4-6), B1 (w7-9), B2 (w10-12) | `level` field per week |
| Vocabulary | 480 entries, 474 unique (6 words deliberately taught twice), 98 multiword chunks | script |
| Word audio | 480/480 words and 480/480 example sentences have a shipped clip | FNV-1a hash match against `content/audio-index.json` |
| Lessons | 24 (2 per week), 240 exercises, every exercise 3 options | script |
| Reading | 12 texts, 59-143 tokens each, 4 MCQ each | script |
| Writing | 12 tasks (1 per week), prompt + model answer, mechanical checks | `src/screens/tasks.js` |
| Speaking | 12 weekly prompt sets (3 lines each) + 4 sentences/day with optional mic | `content/weeks.json`, `src/screens/session.js` |
| Listening | dictation of 4 example sentences per day | `src/screens/session.js` |
| Tests | 12 weekly tests (20 items), 3 checkpoints (31 items each), 1 placement (30 items) | script |
| Stories | 8, 29-83 tokens, 1-3 MCQ each | `content/extras.json` |
| Missions / scenarios | 6 missions with rubric, 4 written dialogues with per-option explanation | `content/extra.json` |
| Audio assets | 982 clips per voice x 2 en-US voices = 12 MB, all offline | `assets/` |
| Code + content | 472 KB total | `wc -c` |
| Cold load (local, 390x844) | FCP 156 ms, DOMInteractive 54 ms, 41 requests, 390 KB transferred, 185 DOM nodes, 3 MB heap, `weeks.json` parse 6 ms | CDP navigation timings |

## 2. What is genuinely good, and must be preserved

- **Migration is careful and tested.** Old keys `b2prog.v1`, `b2srs.v1..v4`, `b2mis.v1`, `b2log.v1`,
  `b2diary.v1` are read, normalized and never deleted; a repair pass runs on every boot; the mistake
  bank normalizes the old `{k,q,o,i,a,n,d,w}` shape into the new one (`src/store.js`).
- **English quality is high.** A 30-example random read found natural, level-appropriate sentences.
  A regex sweep for 16 common learner-error patterns (`I am agree`, `informations`, `advices`,
  `he don't`, `more better`, `didn't went`, `peoples`, `explain me`, `discuss about`, `depends of`,
  `married with`, `in the same time`, `I am boring`, `since N years`, `childrens`, `I have went`)
  found 0 hits in 480 examples. Every example ends in punctuation and starts with a capital.
- **Audio coverage is complete for the taught material**: 480 words + 480 sentences, both voices, offline.
- **Honest failure modes.** The mic path says the recogniser is unavailable instead of inventing a
  score (`src/speech.js`, and the "المايك مش متاح" card). No fake pronunciation numbers anywhere.
- **One numeral system**, drawn SVG icons only, empty states inside their own card, no dead ends.
- **Weekly tests only use that week's own words and lessons** (`buildWeekTest`).
- **Offline-first service worker** with network-first code and cached audio on first play.

---

## 3. Critical findings

### C1. Productive skills are effectively unassessed
Speaking is one task per day: listen, optionally press the mic, and then a self-report button
"خلصت، قولتها" that completes the task with no evidence. The mic needs network + a Chromium
recogniser; when it works it compares a whole sentence by edit distance and words missed
(`src/speech.js:score`), which is reasonable but is not a pronunciation curriculum. There is no
recording, no playback comparison, no self-assessment rubric, no second attempt requirement.
Writing is 12 tasks with mechanical checks only (capital letter, full stop, length, overlap with the
model answer) and never checks the target grammar.
**Impact:** the app cannot tell the learner, or us, whether he can speak or write at the level it claims.

### C2. Recognition dominates the assessed workload
Counted items: 240 lesson exercises (3-option MCQ) + 240 word questions inside weekly tests
(12 of 20 x 12 weeks) + 96 grammar questions in weekly tests (8 of 20 x 12) + 93 checkpoint questions +
48 reading questions + 30 placement questions = **~747 recognition items**, against **48 dictation
sentences** (typed) and **12 writing tasks** in the whole 84-day course. Ratio about 12 recognition
items per production item.
**Impact:** the app mostly measures recognition. Spec sections 6 and 30 forbid exactly this.

### C3. There is no mastery model
`state` holds XP, per-day points, a word SRS, per-skill counters `{c,n}`, a mistake bank and task
completion flags. Nothing records whether a specific learning objective was recognised, produced,
retained or transferred. "Lesson completed" and "learned" are the same fact in the data
(`src/plan.js:markDone`). No delayed-retention check exists anywhere.
**Impact:** every mastery claim the UI could make would be unfounded; progress percentages are
activity percentages.

### C4. B2 is a level label, not a task demand
Weeks 10-12 carry `level: B2` but keep the identical shape: 40 words, 2 lessons of 10 three-option
gap-fills, a 59-143 token reading with 4 MCQ, one writing task. Average word length rises
5.0 -> 12.9 characters while average example length stays flat at 4.8 -> 6.6 tokens, so the later
weeks are long-word vocabulary lists, not B2 discourse (no argumentation, no extended listening, no
multi-paragraph reading, no register work). C1/C2 have no content at all.

---

## 4. High-priority findings

- **H1. No listening comprehension.** The only listening is dictation of the example sentence of a
  word already shown. There is no dialogue, no announcement, no gist task, no "listen for specific
  information", no second speaker, no accent variety (2 en-US TTS voices), no connected speech.
- **H2. Feedback is right/wrong plus the answer.** `showFeedback` prints "صح / مش صح", the correct
  answer and a replay button. There is no rule explanation tied to the error, no error taxonomy at
  answer time (the mistake bank only knows `grammar` vs `meaning`), no hint-then-retry ladder beyond
  "remove one wrong option", no accepted-variant handling outside dictation.
- **H3. Grammar is never scheduled.** SRS covers words only. A grammar item survives only in the
  mistake bank, which is capped at 200 rows and cleared the first time he answers it right.
- **H4. Review is recognition-only.** The review screen shows the English word and asks him to pick
  the Arabic meaning (`session.js`, `kind === 'review'`); the week review does the same in reverse.
  Productive recall of a due item is never required, so the scheduler is fed recognition data only.
- **H5. Reading volume is far below extensive reading.** 12 texts of 59-143 tokens and 8 stories of
  29-83 tokens, all with MCQ comprehension. No library, no difficulty metadata beyond a level tag,
  no tap-for-meaning, no saving words from a text into the SRS.
- **H6. No pronunciation curriculum.** No minimal pairs, no word stress, no sentence stress,
  no intonation, no contractions/weak forms. The mic scores whole sentences with no teaching sequence
  behind it.
- **H7. Writing feedback never checks the target structure.** A B1 learner can write a paragraph with
  no passive, no relative clause, and still pass the mechanical checks.
- **H8. Personalisation is two knobs.** `onb.mins` trims the task list and `onb.weak` reorders it
  (`src/plan.js:tasksFor`). Nothing adapts from performance, and no per-skill mastery exists to adapt on.
- **H9. Placement is grammar/vocabulary MCQ only.** 30 items (10 A1, 10 A2, 10 B1 by `level`), no
  listening, no reading, no production, and it stores a single `level` string.

## 5. Medium-priority findings

- **M1.** 40 words per week flat for all levels; vocabulary load does not scale with level.
- **M2.** Duplication: 6 words taught twice by design (`agree, buy, never, probably, report, work`),
  2 duplicate example sentences, and weeks 11-12 repeat the same connective set.
- **M3.** No automated content or schema tests ship with the app. This audit's checks were ad hoc.
- **M4.** No hint-dependence, latency or first-attempt tracking; XP rewards completion.
- **M5.** Challenges reward volume (5 tasks/day, 20 reviews/week), which is engagement, not learning.
- **M6.** The mistake bank is capped at 200 and untyped.
- **M7.** All audio is TTS, not human recording. Two en-US voices. The welcome page line
  "بصوت مسجّل" overstates this and should say the audio is generated and shipped offline.
- **M8.** No frequency-band validation of the 480 items (the 98 chunks are a real strength, but there
  is no check that these are the highest-value ones). This needs a licensed frequency list.

## 6. Low-priority findings

- `similarity()` and `shuffle()` are duplicated across screens; `normText` duplicates `audio.norm`.
- `content/extra.json` has a broken, unused `CHECKPOINTS` key (documented earlier in this project).
- Two answer conventions coexist: index-based (`stories.qs[].ans`) and value-based
  (`checkpoints.questions[].answer`, `lessons.exercises[].answer`).
- The week lock rule (3 finished days or 80% on the test) can stall a strong learner.
- No screen lists learning objectives, so mastery has nowhere to be shown even when it exists.

## 7. Performance baseline (feeds `PERFORMANCE_REPORT.md`)

Measured on the local server, 390x844, cold cache, empty state: FCP 156 ms, DOMInteractive 54 ms,
41 requests, 390 KB transferred, 185 DOM nodes, 3 MB JS heap, `weeks.json` fetch+parse 6 ms,
code+content 472 KB on disk, audio 12 MB cached on demand. Nothing here is a problem today. The
constraint for the rebuild is therefore not speed; it is that every new activity must stay
deterministic, offline and small, because there is no backend and no runtime AI.

## 8. What this audit could not establish

- Whether the 480 items are the highest-frequency ones (no frequency list is bundled; needs a licensed
  source).
- Whether any learner has improved, or by how much. There is no learner data and no pre/post test;
  no proficiency claim can be made from this app's current records.
- Whether the TTS audio is intelligible to Egyptian learners in practice (needs listening testing).
- Pedagogical validity of the 12-week sequence: it follows a conventional grammar spine and is
  internally coherent, but it has not been reviewed by a qualified teacher, and this audit is
  engineering, not a professional curriculum review.
