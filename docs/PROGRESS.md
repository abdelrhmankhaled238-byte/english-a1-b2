# Progress

A permanent record of what is done, where it was tested, and what is not finished. Newest work
first. Each agent appends its own block. Nothing is marked done until it has been tested where it
runs.

---

## Speaking rollout to all 66 lessons, and the checker rule behind it — integrating agent, 14 Dec 2026

### Done, and tested on the deployed build

- **130 `speak` blocks on 65 lessons** (2 each; `v-w1u4` keeps its pilot untouched). The picks are the
  first production checkpoint whose answer is a real sentence (3+ words) and the transfer checkpoint,
  so a lesson never carries three speaking prompts. 16 lessons open with a gap-fill answer («will
  miss», «would», «unless»), so their first pick falls to the next sentence-like production item.
- **`speaker` and `voice` are read, not invented:** the speaker is whoever said the last line before
  the checkpoint (it is always on stage in that scene), and the voice is that cast member's own
  (hana/nadia/mona f, omar m). `model` is always `correctAnswers[0]`.
- **100 sentences had no clip.** They are recorded in both voices with the shipped Piper settings
  (`tools/make-lines.sh`, hfc_female-medium / ryan-high, mp3 22050 Hz mono 24 kbps): 200 clips, 6 KB
  average, 1.1 MB total. `content/audio-index.json` is rebuilt from the files on disk. One clip was
  read back with a speech-to-text pass to confirm the audio says the sentence.
- **The checker now enforces the rollout** (`tools/check-videos.mjs`, `speak=N` in every line): it
  fails when a `speak.model` has no clip in its voice, when the clip is listed but missing on disk,
  when the voice is not the speaker's, when the speaker is not on stage, when the model is not
  `correctAnswers[0]`, when the item is not `production` evidence, and when a lesson carries more
  than two blocks. Proven by a negative test in a scratch copy: a made-up model, a swapped voice and
  an unknown speaker each failed the run (exit 1).
- **390x844 on the deployed build** (`v-w1u5`, `v-w2u1`): the block sits inside the checkpoint card,
  «سجّل صوتك» and «كمّل» are both inside the frame, the intro sheet replaces the block copy, and the
  refused-microphone path ends on «مش لاقي ميكروفون. تقدر تكمّل الدرس عادي.» with «كمّل» still there.

### Two layout defects found by that test, and fixed

- `.is-hidden` is declared before the speak rules, and `.speak-row{display:flex}` has the same weight
  and comes later, so hiding the record button behind the intro sheet did nothing: the card showed
  the button and the sheet at once and kept an empty compare row reserved. Explicit
  `.speak-*.is-hidden` rules fixed it.
- With the sheet open the card's content was 410 px in a 356 px box and «كمّل» sat 26 px below the
  frame. The frame now grows to 440 for the sheet and 550 for the recorded state, and drops back on
  either close or a beat change. Measured after the fix: content 416 in a 416 box, «كمّل» 34 px above
  the frame edge.

### Not done, or limited

- **A real recording is still unverified anywhere.** `getUserMedia` → `MediaRecorder` → playback of
  the blob is code-complete and the sheet, the refusal and «كمّل» are verified, but the cloud browser
  refuses mic capture, so only his phone can confirm it. The recorded-state frame was checked by
  putting that state's own DOM and class into the deployed card at 390x844 and measuring: 526 px of
  content in a 526 px box, «سجّل تاني» and «كمّل» both inside the 550 frame. That is the layout, not
  the recording.
- **A deploy reaches a browser that is not yet controlled by the worker with up to 10 minutes of
  stale modules**: GitHub Pages sets `max-age=600` on JS, and only `main.js` carries a `?v=` stamp.
  It bit this test (the new block ran from a cached `speech-practice.js` until the entry expired).
  Once the worker controls the page, `networkFirst` bypasses it. Not fixed; a module-wide stamp
  would need the import graph rewritten by a build step.
## Places moved to the template their narration names — integrating agent, 14 Dec 2026

Item 2 of main's order: the narration wins over the template. 63 scenes in 10 lessons now declare a
place instead of dressing the office or the living room, and every move is justified by that scene's
own `alt` text (the Arabic description of what is drawn), not by the unit title.

- **Clinic → `hospital`**, 18 scenes: `v-w5u1` s1-s4 («عيادة فيها مكتب وكرسي، نادية بالبالطو
  الأبيض»), `v-w5u2` s1-s4 («عيادة، منى بالبالطو الأبيض»), `v-w5u5` s1-s4 («عيادة، نادية بتقرا
  ورقة»). Their home scenes (s5/s6 in all three) stay `home`.
- **Airport → `airport`**, 5 scenes: `v-w7u5` s1 («مطار، منى وعمر قدام شاشة الرحلات»), s2, s2b
  («عمر في المطار بياخد الطيارة»), s3, s4. The two branch consequences that put him somewhere else
  stayed: s2a «عمر واقف في محطة الباص» and s2c «عمر واقف في المحطة» are still `street`.
- **Café → `restaurant`**, 40 scenes: the café openings and their scenes in `v-w4u7`, `v-w6u5`,
  `v-w6u6`, `v-w8u2`, `v-w8u6`, `v-w9u3` («كافيه، …» in the alt of each). Where a branch consequence
  moves to the flat (`v-w8u6` s2c, `v-w9u3` s2c «في البيت») it stays `home`.
- Left alone as ambiguous: `v-w4u2` (a train station, no template for it, `street` is closer),
  `v-w9u5` s2c («عمر بيحجز طيارة على اللابتوب» — he is at his desk), every scene that only mentions
  a flight, a hotel or a hospital in conversation while the people are somewhere else, and `v-w5u3`
  (a kitchen at home).

Tested: `node tools/check-videos.mjs` exits 0 for all 66 (the three new places are in its allowed
list), envelopes and the version index rebuilt, build stamp `b82-202612141420`. Lesson bytes: 76
insertions and 76 deletions across 14 files, i.e. only the `background` values changed; the folder is
1.2 MB. Not yet photographed: the eight templates as a set (item 3), so the visual pass on hospital,
airport and restaurant is still owed.

## Per-unit environments, first pass — integrating agent, 14 Dec 2026

Decided with main: **B**, the place stays the one each scene declares (the Arabic narration names it,
and 57 of 66 lessons move between places inside the lesson), and each unit gets its own identity on
top of it in the shared stage. **A** applies only to the 9 lessons that never leave one place — and
all 9 are `home`, so A is a no-op there and nothing was forced.

### Done, and tested on the deployed build

- `unitStage(unitId)` in `src/screens/video.js` (exported): a tone from a seven-tone set by the
  unit's position in its week, plus two objects from what the week is about, keyed by week —
  w5 a drip stand and a note sheet, w4 a price board and a bag, w7/w9 a phone and papers, w2 a menu
  and a clock. Nothing in a lesson file changed, and the four `LOOKS` are untouched so the two leads
  read across lessons.
- The dressing is drawn behind the people: a 5% tone wash, a 9 px accent strip along the top, and
  the two objects at the wall line (y 150, x 10 and 334).
- `hospital`, `airport` and `restaurant` are drawn as templates too (ward bed, drip stand, curtain;
  gate desk, departure board, window; two covers, menu board, hanging lamps) and the checker accepts
  them.
- Size: `src/screens/video.js` 40,597 → 48,864 bytes; the whole precached shell 2,752,776 →
  2,761,043 (+8,267, +0.3%). No lesson bundle changed.
- 390x844 on the deployed build (`v-w5u1`, office scene, w5): the wash reads as a tone and not as a
  grey film at 5% (10% dulled every drawing and was reverted), the papers object is legible at the
  right wall, nothing is cropped, the narration card sits inside the frame.

### Not done, or limited

- **Fixed: the objects no longer stand behind the furniture.** `PROP_SLOTS` gives every place its own
  pair of coordinates, worked out from that template's own furniture (board, desks, counter, shelf,
  curtain, bed, lamps, plant), and `drawScene` picks the pair for the scene's place. Verified at
  390x844 on `v-w5u1` (office, sick week): the drip stand now reads on the wall between the two
  leads instead of hiding behind the plant. `src/screens/video.js` 48,864 → 49,965 bytes.
- **The three new templates have not been seen yet.** No lesson declares them, so nothing renders
  them; under B they only appear when a unit's arc puts a scene in one, which is a content decision
  (w5 clinic scenes, w4 airport, restaurant scenes). Their screenshots are still owed.
- The cloud browser's tab went "busy running the page's own JavaScript" twice while navigating the
  player, so the second lesson's screenshot did not happen; budget for a new tab per lesson.

## Handover: where the speaking rollout starts — integrating agent, 14 Dec 2026

For whoever takes the shared surfaces next. Read this before touching a lesson file.

### Where it starts

- The pilot is `content/videos/v-w1u4.json` only. Everything below it is untouched, so the rollout is
  the other 65 lessons.
- Start with the 20 remaining A1 lessons of weeks 1-3 (`v-w1u1`, `w1u2`, `w1u3`, `w1u5`, `w1u6`,
  `w1u7`, then all of `w2u1-w2u7` and `w3u1-w3u7`): they are the ones he will actually reach first,
  and they are the shortest, so a defect shows up cheaply. Then A2, B1, B2.
- Per lesson the change is one field on a checkpoint beat, nothing else:
  `"speak": { "model": "<the target sentence>", "voice": "f" | "m", "speaker": "<cast id>" }`.
  `src/speech-practice.js` and its precache entry are already shipped; no code change is needed.

### Which checkpoints get a spoken model

- Only beats with `"evidence": "production"` — the ones he has to say himself. Never on `recognition`
  (the «توقّع» predictions) or on a multiple-choice beat.
- Two per lesson, at most: the first production checkpoint (the immediate check on the line just
  taught) and the transfer checkpoint in the last scene. In the pilot that is `c2` and `c4`; `c3` was
  deliberately left without one so the block does not nag him three times in a row.
- `model` must be the sentence the checkpoint already asks for — `correctAnswers[0]`, not a new
  sentence. `voice` and `speaker` must be the character he is speaking to in that scene, taken from the
  lesson's own `cast` (f for Hana and Mona, m for Omar in the current cast).
- Prefer a `model` that already exists as a spoken line in the same lesson, so its clip is on disk and
  the model is heard in the lesson's own voice. If the target sentence is not a spoken line, the block
  falls back to the device voice and the pilot's voice match is lost.

### How to verify it, in order

1. `node tools/check-videos.mjs` must exit 0. It does **not** yet check that `speak.model` has a clip —
   worth adding before a 65-lesson rollout, as a missing clip only shows as a silent fallback.
2. Play one lesson per week on the deployed build at 390x844: the block sits inside the checkpoint card,
   the card stays 356/356, «سجّل صوتك» and «كمّل» are both visible, the sheet replaces the card copy
   instead of stacking, and a refused microphone ends in the honest line while «كمّل» still works.
3. Still unverified anywhere: a real recording (getUserMedia → MediaRecorder → playback of the blob).
   The cloud browser refuses mic capture, so only his phone can confirm it. Do not write it as working
   in this file until he has done it.

## Story continuity, third branches and checkpoint cleanup, weeks 1-6 — A1/A2 content agent, 14 Dec 2026

### Done, and tested where it runs

Pushed directly to `main`, one commit per week: `57e1afc` (w1), `1ac4d7d` (w2), `ce359e0` (w3),
`967670e` (w4), `21d854c` (w5), `5468e49` (w6), `b036515` (checkpoint cleanup). All 42 lessons of
weeks 1-6 are mine; nothing outside `content/videos/v-w1u*.json` … `v-w6u*.json` was touched — no
audio index, no clip, no `content/videos/index.json`, no `sw.js`, no player, no stage, no shared
style.

- **One thread per week, felt rather than announced.** Each day's opening narration points back at
  the day before and day 7 lands the week:
  - w1 «أسبوع عمر الأول»: he walks in late on Sunday and ends the week with a friend, a family he
    can count, and «I am happy today» in the rain.
  - w2 «أسبوع العشا المشترك»: a dinner invitation the whole week cannot schedule; Friday it happens,
    Saturday morning they are still talking about it.
  - w3 «أسبوع الحي»: from asking a stranger for the pharmacy to answering a lost neighbour himself.
  - w4 «أسبوع فرح دبي»: buying, the train, the wedding, the day at the sea, and the telling of it.
  - w5 «أسبوع المرض والنظام»: sick on Sunday, treated twice, eating changed, and by Friday he is the
    one giving the advice.
  - w6 «أسبوع القرار»: a job offer, the exam week, and the decision he writes down on Saturday.
- **A third branch option in every one of the 42 lessons**, each with its own consequence scene
  (`s2c`/`s4c`, 9 scenes per lesson). Options are positions, not padding: «Hello. Is this the English
  class?» (right question, wrong moment), «Who is the fifth person?» (the specific question that
  unlocks a count), «Is there a discount?» (120 minus ten percent is still more than the 100 in his
  pocket), «Can I have some water, please?» (solves the moment without saying what is wrong).
- **74 checkpoint items rebuilt** so a lesson no longer answers itself. Production items now ask for
  a sentence the learner has to build (different subject or time from the line just heard); tap items
  ask which sentence fits the situation instead of predicting the exact line that follows.
- **Tested, not assumed:** `node tools/check-videos.mjs` exits 0 for the whole repo. The real player
  was driven in headless Chrome at 390x844 for weeks 1-6: the branch card renders three options with
  no overflow, picking the third lands on its own consequence scene with the other two skipped, a
  rebuilt tap item accepts its new key, and a rebuilt typed item accepts «Welcome home» and prints
  «صح: Welcome home.». Lessons are 12.4-17.0 KB against the 24 KB budget, spoken 10-25 s against
  `estimatedSeconds`.

### Not done, or limited

- **No new audio was generated.** Every spoken line I added resolves to a shipped clip in both
  voices, so no clip and no audio-index entry was created; the story is carried by those lines plus
  the Arabic narration. The third option's label is display text, like the two existing labels in
  every lesson (the repo already lists two label strings with no clip of their own). A label is never
  spoken by the player, so nothing falls back to the device voice.
- **Two «taught twice in one lesson» warnings remain in the repo, both outside this agent's files:**
  `v-w1u4` (left deliberately alone, it is the speaking pilot's base) and `v-w11u1` (B1/B2 content).
  Every other lesson in weeks 1-12 is clean of that warning.
- The `content/videos/index.json` version stamps and the service-worker precache are rebuilt by
  `tools/make-envelopes.mjs`, which the integrating agent owns. Until that runs, the six weeks serve
  under the previous stamp.
- `estimatedSeconds` was not raised for the extra narration; the lessons run longer than the number
  in the list (spoken length is still well under it).

---

## Story continuity and third branches, weeks 7-12 — B1/B2 content agent, landed 14 Dec 2026

### Done, and in the repo

Delivered as four tarballs and applied by the integrating agent (commits `c429d24`, `2677f08`, and the
week 10-12 batch). Checked with the repo's own tooling, and one lesson of each week played on the
deployed build (see the integrating agent's block).

- Weeks 7-9, 21 lessons, one week-long thread each: w7 «أسبوع النور» (one client deal eats the week and
  the personal bill lands on days 6-7); w8 «شغل الكوبري» (one road closure changes something every day);
  w9 «كلام المدير» (one instruction travels, distorts, and comes back as the manager's verdict).
- Weeks 10-12, 3 lessons, one arc across the three single-unit weeks: the promotion decision, the claim
  about sleep that bears on it, the interview. Those weeks hold one unit each, so the arc stands in for
  a seven-day thread.
- Every one of the 24 lessons has a third branch option with its own consequence scene and a real cost.
  No middle-of-the-road options.
- 152 new clips generated with `tools/make-lines.sh` at the shipped settings (76 texts, both voices);
  4 were dropped when a third option was rewritten, so 148 land. The audio index was rebuilt from the
  files on disk, not merged line by line.
- `node tools/check-videos.mjs` exits 0 for the whole repo: every spoken line resolves to a clip in both
  voices with the mp3 on disk; lessons 15.7-17.5 KB against the 24 KB budget; spoken length 25-36 s
  against `estimatedSeconds`.

### Not done, or limited

- Stage-6 transfer scene (s5/s6) is a different situation by design, so the thread pauses there in
  every lesson.
- In w7, days 4-5 are a trip whose logistics cannot be reconciled across branches, so those two
  callbacks are thematic («امبارح وزنت الفلوس ضد الوقت») rather than factual.
- Branch consequence scenes are local and never feed the next day, on purpose: that is what keeps a
  callback true whichever branch was taken.

---

## Lessons, player, and weeks 7-12 delivery — integrating agent, 14 Dec 2026

### Done, and tested on the deployed build

Deployed at https://abdelrhmankhaled238-byte.github.io/english-a1-b2/ (commits `2e28eaf`, `baf2392`,
`c429d24`, `2677f08`).

- **The player takes any number of branch options** (`2e28eaf`). Every unchosen consequence scene is
  skipped, the chosen one plays once, and the goto is looked up only after the branch index, so a
  three- or four-way branch is content, not code. `tools/check-videos.mjs` now fails on a branch goto
  that is not a scene, and on a branch with fewer than two options or an option without a `why`.
- **Play test on the deployed build at 390x844** (`v-w1u2`, `v-w7u2`, `v-w10u1`): each opens on its
  callback line (w1u2 «عمر داخل بيت هانا أول مرة…», w7u2 «عرض النور مشي امبارح…», w10u1 the promotion
  offer), each shows a three-option branch with its `why`, and choosing the third option plays only its
  own consequence scene: the counter lands on that scene's first beat (w1u2 16/26, w7u2 16/28, w10u1
  14/27) and the other two consequences' narration never appears. The branch card fits at 356/356.
- **Weeks 7, 8, 9 and 10-12 landed** from the B1/B2 agent's tarballs: 24 lesson files and 232 clips,
  audio index rebuilt from the files on disk (1371 clips per voice), envelopes, stamps, precache and
  checker (exit 0) rebuilt after each batch.
- **Fixed: `src/units.js` was missing from the `sw.js` precache.** Three precached modules import it
  (`src/stats.js`, `src/screens/learn.js`, `src/screens/today.js`), and the worker answers a missed JS
  request with `index.html`, so a fresh install taken straight offline would have died on a parse
  error. It is in `ASSETS` now.
- Desktop: the checkpoint card no longer overflows and everything ends 138 px above the tab bar; the
  lesson counter reads «محطة N من M».

### Not done, or limited

- **Speaking in the other 65 lessons is not started.** The pilot is in v-w1u4 only and waits for the
  go-ahead.
- **A real recording has not been verified anywhere.** `getUserMedia` → `MediaRecorder` → playback of
  the blob is code-complete and the permission sheet and the refusal path are verified, but the cloud
  browser refuses microphone capture, so only a real phone can confirm the recording itself.
- Automatic pronunciation scoring needs the network. Offline the block still records and plays back,
  scores nothing, and says so; it never blocks «كمّل».
- Per-unit environments (each unit its own place and cast from a few well-built templates): not started.
- v-w1u1 (90 s) and v-w10u1 (100 s) are shorter than the w7-w9 lessons (~160 s). They pass the checker;
  the difference is the amount of narration, not a missing scene.


## Weekly report and plan adaptation — 14 Dec 2026

### Done, and tested on the deployed build

Deployed at https://abdelrhmankhaled238-byte.github.io/english-a1-b2/ (commits `9767722`, `b34d1ea`).

- `src/stats.js` — `recordAnswer` also keeps a dated per-skill tally (`state.skillLog`, inside
  `b2state.v1`, last 60 days kept). `weeklyReport(state)` reads the last seven days from
  `state.log`, `state.mistakes`, `state.unitRuns`, `state.weekTests`, `state.checkpointTests` and
  `state.mastery`. `focusFor(state)` turns that into one weight per skill (1 to 1.9; 0.7 for a
  skill that is clean at 90%+ over six or more answers) plus the objectives he recognises but has
  never produced. `weakObjectives(state)` returns those, each with the unit that teaches it.
- `src/plan.js` — `tasksFor(day, course, onb, state)` orders the day by those weights and, when the
  day's minutes are short, fills it by weight first, so the weak skill survives the cut. The day's
  words are never cut. When the weak objective's skill has no task that day (grammar on a day with
  no lesson), the unit that teaches it is added as an optional `focus` task with its own `route`;
  optional tasks are excluded from `dayDone` and `advanceIfDone`, so a day can always close. A day
  already finished keeps the plan it had: the weights apply from the current day forward.
- `src/screens/progress.js` — `reportScreen` at `#/report`, reachable from the «تقرير الأسبوع»
  card on النهارده (between the day's unit card and the video list). It shows active days, minutes
  and points; the skills he practised with pass counts; the two or three error types that keep
  coming back, named in Arabic with the English sentence and what he wrote; the results he passed
  and failed (units, week tests, level checkpoints, objectives that reached retention); and a last
  card that builds the day's plan twice — with the week's weights and without — and prints the
  difference instead of describing it. The empty state says what will appear and asks for two tasks
  first.
- `src/screens/unit.js` — a mastery row now carries the objective's `skill`, so the report can
  weight the right task instead of guessing.

Tested on the deployed build at 390x844 with a seeded `b2state.v1` written in the exact shapes the
app writes (seven days of log rows and skill tallies, seven mistakes across three categories, two
unit runs, week tests, a level checkpoint, mastery rows, an objective in the review queue): the
report with data, the report empty, and the plan-change card. Offline: the same page loaded once
online, then `Network.emulateNetworkConditions` set to offline and a reload — the screenshot is
byte-identical to the online one, so the report renders from stored state with no network. A local
run with the static server killed and the worker serving the shell renders the same way.

### Not done, or limited

- No objective's Arabic text is stored in state, so a weak objective is named by its unit's Arabic
  title, not by the objective sentence. Adding the sentence needs a static map in `src/units.js`
  generated from `content/units/*.json`. Not done.
- `state.skillLog` starts empty on his device, so per-skill accuracy for the first days is not
  available; the report falls back to the daily log counters (words reviewed, listening tasks,
  speaking tasks) and says so instead of inventing a percentage.
- The build stamp (`const BUILD` in `src/main.js`, `?v=` in `index.html`, `VERSION` in `sw.js`) was
  not touched — the integrating agent owns it. Installed users get the new code on the next online
  load, because the worker is network-first for JS, but the «تحديث» button will not appear until
  the stamp is bumped.
- The report screen lives inside `src/screens/progress.js` rather than its own module because the
  precache list in `sw.js` is owned elsewhere: a module missing from that list is requested while
  offline, answered with `index.html`, and takes the whole app down. Splitting it out needs one
  line in the `ASSETS` list of `sw.js`: `src/screens/report.js`.
