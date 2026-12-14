# Progress

A permanent record of what is done, where it was tested, and what is not finished. Newest work
first. Each agent appends its own block. Nothing is marked done until it has been tested where it
runs.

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
