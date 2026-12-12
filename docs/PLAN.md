# Rebuild plan

Goal: a clean, readable app on the same URL, keeping everything that worked, with his progress carried over.

## Decisions
- No build step. Plain ES modules, one CSS token file, one state module. GitHub Pages serves it as is, and anyone can read the source.
- Content is data: `content/weeks.json` (12 weeks, 480 words, 24 lessons, 240 exercises) extracted from the old bundle, plus `content/audio-index.json`.
- Audio is the shipped neural set: 982 files per voice (f, m), covering every word, every example sentence and every speak line. Lesson example sentences are NOT covered (14 of 100) and need generating in the audio phase.
- Storage: one new key `b2state.v1`. The old keys are read once and left untouched on disk.

## Phases
1. Research + extraction + foundation. DONE this pass: content extracted and verified, migration written and proven by 17 checks, design tokens, SRS module.
2. Shell and screens: today, learn, drill, progress, account, plus the word session and the notebook. Verified at 390x844.
3. Original audio: chants and rhymes built from the week's words, in-app animation over the audio, plus the missing lesson sentences. No third-party music or footage.
4. Migration on the real device, offline verification, then move main.

## Status, 12 Dec 2026, phase 1 finished
Built and tested, no UI yet:
- `content/weeks.json` extracted from the old bundle; `content/audio-index.json` copied; the 1,964 mp3s are in `assets/a/{f,m}/` (12MB).
- `src/data.js` builds the course model: 12 weeks, 84 days, 480 word slots, 24 lessons on days 1 and 4 of each week. Six words are taught twice in the course and get their own id on the second pass (`word#w7`) so each keeps its own example; the first occurrence keeps the plain id, which is what the old schedule keys used.
- `src/srs.js` keeps the old record shape (e, i, r, l, d) and the old grading maths.
- `src/store.js` migrates b2prog.v1 + b2srs.v1..v4 + b2mis.v1 + b2log.v1 + b2real.v1 into one `b2state.v1`, leaving the old keys on disk. Newest due date wins when a word appears in two schedule keys.
- `styles/tokens.css` type scale, 4px spacing rhythm, light and dark, 44px tap target token.
- Tests: `node scripts/test-migration.mjs` (17 checks) and `node scripts/test-data.mjs` (14 checks) both pass.

Known content facts to design around:
- Every exercise has exactly three choices, not four.
- Lesson example sentences have no shipped audio (14 of 100); words, word examples and speaking lines are fully covered in both voices.
- The old app's task ids are shaped like `ex{n}.{a}.{l}` and `rd{n}.{a}`, not day/task pairs, so old completed-task keys are carried but not re-pointed at new screens. Points, streak days, schedule and position are the things that visibly survive.

Next: `index.html` + `src/main.js` + `styles/app.css` for the shell (five tabs, today screen, word session, notebook screen), then screenshots at 390x844, then audio/animation, then branch deploy.

## Status, phase 4 (branch rebuild, pushed)
Done and verified at 390x844:
- Shell and screens: today, learn (weeks → days → day), session engine (words, exercise, grammar, listen, speak), review, notebook, drill, progress, account. Dark mode. SVG tab icons (emoji shipped as empty boxes, so no emoji in navigation).
- Migration: b2prog.v1 + b2srs.v1..v4 + b2mis.v1 + b2log.v1 + b2real.v1 → b2state.v1, old keys untouched, newest due wins. 18 checks.
- Content: 12 weeks, 84 days, 480 word slots, 24 lessons on days 1 and 4, 240 exercises with three choices. 14 checks.
- Offline: sw.js precaches shell + course + audio index, caches mp3 on first play. Proven with the network cut (app renders, chant screen opens, cached clip fetch returns 200).
- Chant: src/chant.js generates the beat (oscillator kick, noise hat) and schedules our own recordings on the audio clock; src/screens/chant.js animates word chips on the beat. Route #/chant/w{n}, entry on the drill screen.
- Speaking: src/speech.js wraps the browser recogniser, scores word hits plus character closeness, names missed words; honest fallback when unsupported/offline. Weak words land in state.voiceWeak and show on the drill screen. 9 checks.

Next, in order:
1. Mini-dialogue animation (two speakers alternating on words he just learned) and a rhythm drill that speeds up on weak words.
2. Real-phone pass: mic permission, audio unlock, safe areas, iOS quirks.
3. Cutover: merge rebuild into main, keep assets/a (same hashes, same files), bump the SW version, verify the live URL, then tell him the one tap.

Traps found the hard way, keep them:
- audio.js must resolve baseURI lazily or nothing can be imported in node.
- A CSS selector without its dot silently ships a visible "next" button before an answer.
- Emoji in navigation renders as tofu on some Android builds.
- Headless Chrome exposes SpeechRecognition but hears nothing, so the fallback path is what a test shows.
