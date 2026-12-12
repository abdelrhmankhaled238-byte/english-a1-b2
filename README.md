# English A1-B2 — the app, on clean source

A 12-week English course for Egyptian learners, built to run offline on a phone.

## What is here
- `index.html` — the shell. No build step; the browser loads ES modules directly.
- `src/` — the code. `store.js` owns saved state and migrates the old app's data,
  `srs.js` the spaced repetition, `data.js` the course model, `audio.js` the shipped
  recordings, `chant.js` the generated-beat chant, `screens/` one file per screen.
- `styles/tokens.css` — type scale, spacing, colour for light and dark.
- `styles/app.css` — layout and components.
- `content/weeks.json` — 12 weeks: 480 words, 24 lessons, 240 exercises.
- `content/audio-index.json` + `assets/a/{f,m}/` — 982 recordings per voice.
- `scripts/test-migration.mjs`, `scripts/test-data.mjs` — the two test suites.

## Run it
    python3 -m http.server 8100
    open http://localhost:8100/

## Test it
    node scripts/test-migration.mjs
    node scripts/test-data.mjs

## Rules this project keeps
- No third-party music, footage or embeds. Every sound is either our own recording or
  generated in the browser.
- No build step, no framework: if you can read JavaScript you can read this app.
- The old app's saved data is read once and never rewritten; migration is tested.
