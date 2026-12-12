# CEFR CURRICULUM MAP — what exists, and what can honestly be built

Date: 12 December 2026. Companion to `CURRICULUM_AUDIT.md`. This map describes the curriculum **as it
actually is in the repository**, then states what Pre-A1 to C2 would require. No claim of CEFR
certification is made anywhere; CEFR here is a design reference, not an accreditation.

---

## 1. The hierarchy the app has today

```
Course (English, A1->B2)
  └─ Week (12)            12 weeks x 7 days = 84 days; week = module
      └─ Day (84)         day = unit of work: 6 words + tasks (words, exercise, lesson, grammar, listen, speak)
          └─ Lesson (24)  2 per week, on days 1 and 4; each = body (p/e/t lines) + 10 gap-fill exercises
              └─ Exercise 3-option MCQ, one blank per sentence
```

There is no `Activity` layer with stable identifiers and no `Learning Objective` record. That is the
structural gap the rebuild has to close first, because everything else (mastery, adaptation, review
scheduling, assessment) needs to attach to an objective.

## 2. Level inventory

| Level | Weeks | Grammar in the two lessons | Vocabulary theme | Task demand today |
|---|---|---|---|---|
| A1 | 1-3 | be; a/an + plural + this/that/these/those; present simple +/-; can/can't, there is/are; prepositions in/on/at, wh-questions | introductions, daily routine and food, home and city | 40 words/week, gap-fill, dictation, self-report speaking |
| A2 | 4-6 | past simple; present continuous; comparatives/superlatives; countable/uncountable + some/any/much/many; present perfect; future will/going to | travel and shopping, health and food, work and study | same |
| B1 | 7-9 | modals must/have to/should/might; first conditional + time clauses; passive; second conditional; reported speech; relative clauses | technology and advice, media and society, environment and relationships | same |
| B2 | 10-12 | third conditional + wish; past perfect and past continuous; gerund/infinitive + causative; speculation modals + linkers; inversion/cleft; collocations and phrasal verbs | work and opinion, science and education, consolidation | same |

Grammar spine: conventional and internally ordered (be -> present -> past -> perfect -> futures ->
modals -> conditionals -> passive -> reported -> relative -> perfect aspects -> non-finite ->
speculation -> inversion). Missing from the spine, and needed for an honest B2: `used to` / `would`,
purpose clauses, `so`/`such`, `too`/`enough`, comparative structures (`as ... as`, `the more ... the
more`), participle clauses, question tags, advanced articles, phrasal-verb system beyond week 12, and
register/hedging.

## 3. Can-Do statements per module (derived from the tasks, not from a claim)

These are the outcomes the **current** tasks could support if they were done as written. They are the
honest baseline the new units must exceed.

- **W1** I can greet someone, give my name and family, and say what time things happen.
- **W2** I can describe my daily routine and what I eat, and ask about someone else's.
- **W3** I can say where things are and what I can do, and ask simple wh-questions.
- **W4** I can talk about a past trip and buy something.
- **W5** I can describe and compare things, and talk about health and quantities.
- **W6** I can talk about experience, and about plans and the future.
- **W7** I can give advice and talk about possibilities and conditions.
- **W8** I can describe processes, news and rules without saying who did it.
- **W9** I can report what someone said and describe people and places with relative clauses.
- **W10** I can express regret and give and support an opinion.
- **W11** I can discuss science and education, speculate, and link ideas.
- **W12** I can use common collocations and emphatic structures in discussion.

## 4. What the 84-day plan can and cannot deliver

- **Deliverable now, well:** a solid A1->A2 core with a good B1 grammar base, ~480 high-value words
  and chunks with offline audio, daily 15-minute sessions, and (after this rebuild) real production
  and retention checks. This is the honest scope: **A2+ to B1-**, with B2 content present but thin.
- **Deliverable with content work, no new technology:** B1->B2 with extended listening (authored
  dialogues + TTS), a graded reading library, a pronunciation strand (minimal pairs, stress, weak
  forms), writing tasks with structure-specific feedback, and a mission per unit. All of that is
  authoring + deterministic checks; none of it needs a server.
- **Not deliverable without a backend and a real corpus:** genuine adaptive placement across four
  skills, automatic open-ended speaking evaluation, C1/C2 discourse work.

## 5. Pre-A1 to C2: the honest verdict

| Level | Status | Verdict |
|---|---|---|
| Pre-A1 | Absent | **Buildable.** A short survival module (alphabet sounds, 60 picture-words, greetings, numbers, "I don't understand") is realistic and useful for a beginner. ~1-2 weeks of authoring. |
| A1 | Present, decent | **Improve, do not rebuild.** Add production, listening comprehension, pronunciation basics, and a mastery check per unit. |
| A2 | Present, decent | **Improve.** Same treatment plus a real reading library and a writing rubric. |
| B1 | Present, thin | **Improve with new content.** Needs extended listening, multi-paragraph reading, opinion writing, and tasks that require connected discourse. |
| B2 | Present as a label | **Must be rebuilt, not relabelled.** Needs argumentative tasks, register work, long listening, source-based writing. 3 weeks of word lists is not B2. |
| C1 | Absent | **Not buildable now.** C1 requires long authentic or adapted discourse, nuanced lexis, hedging, academic/professional registers, and evaluation of extended output. Without a corpus, a recording pipeline and human review, anything shipped as C1 would be B2 material with harder words: filler dressed up as advanced content. |
| C2 | Absent | **Out of scope.** C2 is near-native precision across registers. It cannot be produced by this team, in this app, without a large human-authored corpus and expert review. Claiming it would be dishonest. |

**Recommendation:** ship a complete, honest **Pre-A1 -> B2** path over time, with the B2 rebuild done
properly, and state clearly in-app that C1/C2 are not offered. A learner who finishes B2 needs
real-world input (films, news, conversation partners), not a fabricated C1.

## 6. Target architecture for the rebuild (additive, backward compatible)

```
Course
  └─ Level (A1..B2)
      └─ Module (week)
          └─ Unit (day)            <- new: content/units/<unitId>.json
              └─ Lesson (stages)   <- new: 10-stage cycle, see LESSON_DESIGN_STANDARD.md
                  └─ Activity      <- new: typed activities with stable ids
                      └─ Objective <- new: state.mastery[objectiveId]
```

Rules:
- Existing `content/weeks.json` stays the source of truth for words, lessons, readings, writing and
  speaking prompts. Units reference those ids; they never duplicate them.
- A unit file is additive. If it is missing, the old day flow runs exactly as today.
- New learner state is additive and namespaced (`state.mastery`, `state.objectives`, `state.unitRuns`)
  so an existing device keeps its progress and needs no migration.
- Stable ids: `w1u4` (unit), `w1u4.s3.a2` (activity), `obj.w1.a-an` (objective).

## 7. Prerequisite structure (declared, not inferred)

Each unit declares `prerequisiteIds`. The first real chain, used by the pilot:

```
w1u1 (be: am/is/are, greetings)  -> w1u4 (a/an, plural, this/these)  -> w2u1 (present simple)
w1u4 requires: obj.w1.be (recognise + produce am/is/are), words hello/name/friend/family
w2u1 requires: obj.w1.a-an, obj.w1.plural, obj.w1.demonstratives
```

Units may be attempted in any order (the app never hard-blocks a learner), but the unit's opening
retrieval stage checks prerequisites and re-teaches a missed one instead of assuming it.
