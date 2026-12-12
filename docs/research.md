# Competitor mechanics: what they actually run, and what we take

Pass 1, 12 Dec 2026. Sources are listed per claim; anything not yet verified is marked.

## Duolingo (the retention machine)
- Streaks are the product's most important retention feature; the retention team has run 600+ streak experiments. Principles from the team: streaks cannot rescue a weak product, and copy matters more than people think: changing "continue" to "commit to my goal" measurably increased investment. Source: https://www.lennysnewsletter.com/p/duolingo-streaks (Lenny's Newsletter, 15 Dec 2024).
- Retention is most fragile in the first seven days; if a learner survives week one, long-term retention rises sharply. Same source.
- Hearts were replaced by a battery/energy system (July 2025), i.e. the "mistake cost" mechanic is now an energy meter rather than three hearts. Source: https://blog.duolingo.com/why-duolingo-switched-to-a-battery/ (title + date observed in search results; page body not yet read).
- Company doctrine: build a forever product, optimise long-term retention over short-term revenue, ship playful gamification, run hundreds of experiments weekly. Source: https://handbook.duolingo.com/ (The Duolingo Handbook, 2025, v1.0.0).
- Mechanics we take: a single daily goal that resets at local midnight, streak with an explicit "freeze/repair" escape hatch, an energy meter instead of punitive hearts, and one-tap "commit" framing on the daily goal button.

## ELSA Speak (pronunciation scoring)
- Feedback comes from speech recognition that scores what the learner said and points at specific sounds, not just right/wrong. Source: https://elsaspeak.com/en/faqs/ (FAQ, fetched 12 Dec 2026).
- Mechanics we take: per-sound scoring with a named target sound, and a visible history of which sounds are weak for THIS learner. Our version runs on the browser's speech recognition and degrades to record-and-compare with no network.

## ZAmerican English (the real Egyptian competitor)
- 10M+ Play downloads, Arabic-medium video course, sells about 8,000 EGP per year. From the earlier product-strategy pass (price read from the Egyptian store listing; see /tmp/deep-research/engapp-product/sources.md).
- Its structure is lessons-as-video plus PDF-style explanations. What it does NOT do: schedule reviews for the learner, hold the learner's own sentences, or run speaking drills with feedback.
- Mechanics we take: none of the video format (we cannot ship video, and it is not offline-friendly at scale). We take the thing it does well, an Arabic-medium explanation for every grammar point, and keep ours in text + audio.

## What we deliberately do not copy
- Energy/hearts as a paywall lever: our app has no payments in this stage, so an energy meter must refill by itself, not by purchase.
- Leaderboards and social leagues: they need a backend, which is out of scope for this stage.
- Video lessons: copyright risk and offline weight. We build original chants and in-app animation instead.

## Open research for pass 2
- Babbel, Busuu, ABA English, Cake, Memrise, Anki: lesson length, review model, speaking exercises. Not yet read.
- Which of these mechanics are actually cited as retention drivers in published A/B data, versus folklore. Not yet established.
