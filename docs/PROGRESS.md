# Progress

A permanent record of what is done, where it was tested, and what is not finished. Newest work
first. Each agent appends its own block. Nothing is marked done until it has been tested where it
runs.

---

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
