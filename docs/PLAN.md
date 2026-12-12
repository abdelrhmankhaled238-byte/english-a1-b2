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
