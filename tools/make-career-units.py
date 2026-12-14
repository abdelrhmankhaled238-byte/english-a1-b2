#!/usr/bin/env python3
"""Builds the Career English interview lessons (content/units/ci01..ci18.json).

A career lesson uses the unit engine exactly as it stands: same schema, same stages, same
mastery rules. What differs is what a lesson is about. Each one has a work outcome as its
objective, a workplace artefact as its input, and ends with the learner doing the task; the
language is introduced where the task needs it. No job vocabulary list, no grammar unit with a
job title pasted on.

Run: python3 tools/make-career-units.py
"""
import json, os, sys

OUT = os.path.join(os.path.dirname(__file__), '..', 'content', 'units')


def typed(aid, kind, obj, skill, prompt, answers, variants, hint, correct, wrong, cats):
    return {
        "activityId": aid, "activityType": kind, "skill": skill, "objectiveId": obj,
        "prompt": prompt, "correctAnswers": answers, "acceptedVariants": variants,
        "hints": [hint] if hint else [],
        "feedback": {"correct": correct, "wrongCategory": wrong},
        "errorCategories": cats, "masteryTargets": [obj]
    }


def pick(aid, obj, skill, prompt, options, correct, hint, good, wrong):
    return {
        "activityId": aid, "activityType": "pick", "skill": skill, "objectiveId": obj,
        "prompt": prompt, "options": options, "correctAnswers": [correct],
        "hints": [hint] if hint else [],
        "feedback": {"correct": good, "wrongCategory": wrong},
        "errorCategories": ["meaning"], "masteryTargets": [obj]
    }


def build(aid, obj, skill, prompt, tiles, answer, hint, good, wrong):
    return {
        "activityId": aid, "activityType": "build", "skill": skill, "objectiveId": obj,
        "prompt": prompt, "tiles": tiles, "correctAnswers": [answer],
        "hints": [hint] if hint else [],
        "feedback": {"correct": good, "wrongCategory": wrong},
        "errorCategories": ["word-order"], "masteryTargets": [obj]
    }


OBJECTIVES = {
    "obj.iv.intro": ("بنية «عرّف نفسك»: حاضر ← ماضي ← ليه هنا", "speaking"),
    "obj.iv.tense": ("خبرة اللي فاتت في الماضي، والشغل الحالي في الحاضر", "grammar"),
    "obj.iv.cv": ("سطر الـ CV: الوظيفة، الملكية، واللي اتغير برقم", "speaking"),
    "obj.iv.nouns": ("الجمع وأدوات التعريف في مسميات الشغل", "grammar"),
    "obj.iv.star": ("حكاية STAR: موقف، فعل، ونتيجة", "speaking"),
    "obj.iv.result": ("النتيجة في الآخر برقم أو أثر", "writing"),
    "obj.iv.role": ("كلام الشغل: مهام، أداة، ومقياس", "speaking"),
    "obj.iv.numbers": ("الأرقام: قراءتها، والدفاع عنها بمصدر", "speaking"),
    "obj.iv.close": ("الراتب والإخطار: مدى، تثبيت، وموعد", "speaking"),
    "obj.iv.polite": ("الطلب المؤدب والحد الواضح", "speaking"),
    "obj.iv.repair": ("تصليح إجابة في نص الكلام", "speaking"),
    "obj.iv.gap": ("قبول النقص من غير اعتذار عن نفسك", "speaking"),
    "obj.iv.listen": ("فهم الكلام بسرعة طبيعية وبأكسنتات مختلفة", "listening"),
    "obj.iv.panel": ("التعامل مع لجنة: السؤال لصاحبه، والنظر للاتنين", "speaking")
}


def lesson(spec):
    lid = spec["id"]
    week, day = spec["week"], spec["day"]
    used = []
    for stage in ("situation_activities", "guided", "retrieval", "mastery"):
        for a in spec.get(stage, []):
            oid = a.get("objectiveId")
            if oid and oid not in used:
                used.append(oid)
    if spec.get("write", {}).get("rubric", {}).get("objectiveId"):
        wid = spec["write"]["rubric"]["objectiveId"]
        if wid not in used:
            used.append(wid)
    objectives = [{"id": oid, "ar": OBJECTIVES[oid][0], "skill": OBJECTIVES[oid][1]} for oid in used]
    stages = []
    stages.append({
        "stage": "situation", "title": "الموقف", "scene": spec["scene"],
        "lines": [{"en": en, "ar": ar} for en, ar in spec["dialogue"]],
        "activities": spec["situation_activities"]
    })
    stages.append({
        "stage": "input", "title": "المدخل", "intro": spec["input_intro"],
        "items": [{"en": en, "ar": ar, "word": w} for en, ar, w in spec["items"]],
        "extra": [{"en": en, "ar": ar, "note": note} for en, ar, note in spec.get("extra", [])]
    })
    stages.append({"stage": "noticing", "title": "لاحظ", "notes": spec["notes"]})
    stages.append({"stage": "guided", "title": "تمرين موجّه", "activities": spec["guided"]})
    stages.append({"stage": "retrieval2", "title": "استرجاع نشط", "intro": spec["retrieval_intro"],
                   "activities": spec["retrieval"]})
    stages.append({
        "stage": "independent", "title": "استخدم لوحدك", "prompt": spec["write"]["prompt"],
        "model": spec["write"]["model"], "rubric": spec["write"]["rubric"],
        "checklist": spec["write"]["checklist"], "minWords": spec["write"]["rubric"]["minWords"],
        "timeWords": []
    })
    stages.append({
        "stage": "mastery", "title": "اختبار الإتقان", "passMark": 4,
        "intro": "نفس الشغل، جمل جديدة. النجاح من 4 من 5.",
        "activities": spec["mastery"]
    })
    unit = {
        "unitId": lid, "contentVersion": 1, "reviewStatus": "needs-human-review",
        "level": spec.get("level", "B1"), "week": week, "day": day,
        "career": {"track": "interviews", "family": spec["family"], "outcome": spec["outcome"]},
        "title": spec["title"], "communicativeObjective": spec["objective"],
        "learningObjectives": objectives, "prerequisiteIds": [],
        "targetVocabularyIds": [i[2] for i in spec["items"]],
        "targetGrammarIds": [o["id"] for o in objectives if o["skill"] == "grammar"],
        "skillTargets": spec.get("skillTargets", {"speaking": 2, "listening": 2, "writing": 1, "vocab": 3}),
        "estimatedMinutes": spec.get("minutes", 13),
        "stages": stages,
        "review": {"wordIds": [i[2] for i in spec["items"]],
                   "objectiveOffsets": {o["id"]: [1, 3, 7] for o in objectives}}
    }
    return unit


LESSONS = []

T, P, B = typed, pick, build

LESSONS += [
lesson({
 "id": "ci01", "week": 1, "day": 1, "family": "intro",
 "title": "عرّف نفسك: 90 ثانية بشكل يفهمه مسؤول مستعجل",
 "outcome": "تعرّف بنفسك في أول دقيقة من مكالمة فرصة عمل: حاضر، ماضي، وليه هنا، ورقم واحد",
 "objective": "تعرّف نفسك في 90 ثانية بشكل مسؤول مستعجل يقدر يكمّل عليه",
 "scene": "مكالمة فرصة عمل، أول 3 دقايق",
 "dialogue": [
  ("Hi, this is Nadia from recruitment. Is now a good time?", "أهلاً، أنا نادية من فريق التوظيف. الوقت مناسب؟"),
  ("Yes, I can talk now.", "أيوه، أقدر أتكلم دلوقتي."),
  ("Good. So, tell me about yourself.", "تمام. عرّفني بنفسك."),
  ("I work in customer support now, mostly chat.", "بشتغل في خدمة العملاء دلوقتي، أغلبها شات."),
  ("Before that, I spent two years on a billing queue.", "قبل كده قضيت سنتين على طابور الفواتير."),
  ("I handle about forty tickets a day.", "بشتغل حوالي 40 تيكت في اليوم."),
  ("And I am applying because I want voice work on an English account.", "وبقدّم عشان عايز شغل صوت على حساب إنجليزي."),
  ("That is clear. How long have you been in this role?", "واضح. بقالك قد إيه في الوظيفة دي؟")
 ],
 "situation_activities": [P("ci01.s2.a1", "obj.iv.intro", "listening",
  "المسؤول قال «tell me about yourself». أي رد يبدأ صح؟",
  ["I work in customer support now, and before that I spent two years on a billing queue.",
   "I am 24 years old, I live in Alexandria, and I like football.",
   "I am a hard worker and a very motivated person."],
  "I work in customer support now, and before that I spent two years on a billing queue.",
  "اللي بيسأل عايز يعرف شغلك، مش سيرتك.",
  "صح: حاضر ← ماضي ← ليه هنا.",
  {"meaning": "ده وصف شخصي مش شغل. أول 15 ثانية بتقرر لو المسؤول هيكمّل يسمع."})],
 "input_intro": "ست جمل من تعريف شغل حقيقي. اسمع واقرا معناها، وخد بالك من الفعل: حاضر ولا ماضي.",
 "items": [
  ("I work in customer support now.", "بشتغل في خدمة العملاء دلوقتي.", "i work in"),
  ("Before that, I spent two years on a billing queue.", "قبل كده قضيت سنتين على طابور الفواتير.", "before that"),
  ("I handle about forty tickets a day.", "بشتغل حوالي 40 تيكت في اليوم.", "i handle"),
  ("I am applying because I want voice work.", "بقدّم عشان عايز شغل صوت.", "i am applying"),
  ("That is the direction I am building towards.", "ده الاتجاه اللي ببنيه.", "the direction i am building towards"),
  ("Right now I am the senior agent on my shift.", "دلوقتي أنا الأجنت الأقدم في الشيفت بتاعي.", "right now")
 ],
 "extra": [("I have been in this role for two years.", "أنا في الوظيفة دي من سنتين.", "have been = من سنتين لحد دلوقتي")],
 "notes": [
  {"id": "note.iv.tense", "title": "حاضر للشغل الحالي، ماضي للي قبله",
   "rule": "الشغل اللي بتعمله دلوقتي بالحاضر (I work / I handle)، وأي شغل قبله بالماضي (I worked / I spent). لو خلطت، المسؤول مش هيعرف انت فين دلوقتي.",
   "pair": [{"en": "I work in a shop and I handle the deliveries.", "ar": "بشتغل في محل وبعمل التوصيل."},
            {"en": "Before that, I worked in a call centre for one year.", "ar": "قبل كده اشتغلت في كول سنتر سنة."}],
   "arabic": "زي «بشتغل» و«اشتغلت» بالظبط.",
   "error": "الغلط الشائع: «I work there for two years» — يا «I worked there for two years» يا «I have worked there for two years»."},
  {"id": "note.iv.evidence", "title": "الرقم بيسند الكلام",
   "rule": "«I am hard-working» مش دليل. «I handle forty tickets a day» دليل. رقم واحد على الأقل في التعريف بيخلي الباقي مصدّق.",
   "pair": [{"en": "I am good under pressure.", "ar": "أنا كويس تحت الضغط."},
            {"en": "I close about forty tickets a day and my reply time is six minutes.", "ar": "أقفل حوالي 40 تيكت في اليوم ووقت الرد بتاعي 6 دقايق."}],
   "arabic": "الصفة بتتنسي، الرقم بيفضل في دماغ اللي بيسمع.",
   "error": "الغلط الشائع: تعريف كله صفات من غير رقم واحد."}
 ],
 "guided": [
  B("ci01.s5.a1", "obj.iv.intro", "speaking", "رتّب جملة التعريف الصح",
    ["I", "work", "in", "customer", "support", "now"], "I work in customer support now",
    "ابدأ بالفاعل والفعل في الحاضر", "صح: I work in customer support now.",
    {"word-order": "الحاضر للشغل الحالي: I work…"}),
  T("ci01.s5.a2", "type_sentence", "obj.iv.tense", "grammar",
    "اكتب بالإنجليزي: اشتغلت سنتين في خدمة العملاء.",
    ["I worked in customer support for two years"],
    ["I worked in customer support for two years.", "i worked in customer support for two years"],
    "خبرة خلصت = ماضي: I worked", "صح. الماضي للخبرة اللي فاتت.",
    {"verb-form": "«اشتغلت» حاجة خلصت، فالماضي: I worked، مش I work."}, ["verb-form", "tense"]),
  P("ci01.s5.a3", "obj.iv.tense", "speaking", "المسؤول سأل: «And before that?» — أي رد يكمّل التعريف؟",
    ["Before that, I spent two years on a billing queue.",
     "Before that, I am working in a shop.",
     "Before that, I will work in a bank."],
    "Before that, I spent two years on a billing queue.",
    "«Before that» = حاجة قبل دلوقتي، فماضي.",
    "صح. التعريف بيمشي لورا بالترتيب.",
    {"meaning": "«Before that» بتتكلم عن حاجة خلصت، فالفعل ماضي."})
 ],
 "retrieval_intro": "اكتب انت، من غير اختيارات.",
 "retrieval": [
  T("ci01.s6.a1", "type_sentence", "obj.iv.intro", "writing", "اكتب بالإنجليزي: بشتغل في محل.",
    ["I work in a shop"], ["I work in a shop.", "i work in a shop"], "حاضر: I work",
    "صح.", {"verb-form": "الشغل الحالي بالحاضر."}, ["verb-form"]),
  T("ci01.s6.a2", "type_sentence", "obj.iv.tense", "writing", "اكتب بالإنجليزي: اشتغلت سنة في كول سنتر.",
    ["I worked in a call centre for one year"],
    ["I worked in a call centre for one year.", "i worked in a call center for one year"],
    "ماضي + مدة", "صح.", {"verb-form": "الماضي: I worked."}, ["verb-form"])
 ],
 "write": {
  "prompt": "اكتب تعريفك بنفسك في 90 ثانية (60-110 كلمة): حاضر ← ماضي ← ليه هنا، وفيه رقم واحد على الأقل. ده اللي هتقوله في أول دقيقة من أي مقابلة.",
  "model": "I work in customer support now, mostly on chat. I handle about forty tickets a day, and I am the senior agent on my shift. Before that, I spent two years on a billing queue, where I learned to explain charges in plain words. I am applying because I want to move to voice work on an English account, and this role trains for that from the first month.",
  "rubric": {"objectiveId": "obj.iv.intro", "minWords": 60, "maxWords": 110,
    "requiredPhrases": ["i work", "before that"],
    "linkers": ["before that", "because", "and", "where", "now"],
    "structures": [{"re": "\\b(i worked|i spent|i handled|i was)\\b", "label": "ماضي للخبرة"},
                   {"re": "\\b\\d+\\b", "label": "رقم"}]},
  "checklist": ["قلت شغلك الحالي", "حكيت الخبرة اللي فاتت بالماضي", "حطيت رقم", "قلت ليه بتقدّم هنا"]
 },
 "mastery": [
  P("ci01.s8.a1", "obj.iv.intro", "speaking", "أي تعريف بيمشي في مقابلة؟",
    ["I work on a billing queue now, and I handle forty tickets a day.",
     "I am very motivated and I learn fast.",
     "I want to work because I need money."],
    "I work on a billing queue now, and I handle forty tickets a day.",
    "شغل + رقم", "صح.", {"meaning": "التاني والتالت مش فيهم شغل ولا دليل."}),
  T("ci01.s8.a2", "type_sentence", "obj.iv.tense", "grammar", "اكتب بالإنجليزي: قضيت سنتين في محل.",
    ["I spent two years in a shop"], ["I spent two years in a shop.", "i spent two years in a shop"],
    "spent = قضيت", "صح.", {"verb-form": "الماضي: spent."}, ["verb-form"]),
  T("ci01.s8.a3", "transform", "obj.iv.tense", "grammar", "حوّل للماضي مع before that: I work in a bank.",
    ["Before that, I worked in a bank"],
    ["Before that, I worked in a bank.", "before that, i worked in a bank"],
    "Before that + ماضي", "صح.", {"verb-form": "بعد Before that الفعل ماضي."}, ["verb-form"]),
  B("ci01.s8.a4", "obj.iv.intro", "speaking", "رتّب جملة فيها رقم",
    ["I", "handle", "about", "thirty", "calls", "a", "day"], "I handle about thirty calls a day",
    "الفاعل، الفعل، الرقم", "صح.", {"word-order": "I handle about thirty calls a day."}),
  P("ci01.s8.a5", "obj.iv.intro", "speaking", "أي جملة فيها دليل مش صفة؟",
    ["I handled forty tickets a day and my reply time was six minutes.",
     "I am a very hard worker.",
     "I am good with people."],
    "I handled forty tickets a day and my reply time was six minutes.",
    "دليل = رقم أو فعل حصل", "صح.", {"meaning": "الصفتين التانيين أي حد يقدر يقولهم."})
 ]
}),
]

LESSONS += [
lesson({
 "id": "ci02", "week": 1, "day": 2, "family": "cv",
 "title": "سطر من الـ CV: ملكت إيه، وإيه اللي اتغير",
 "outcome": "تشرح أي سطر في الـ CV بملكية ورقم: الوظيفة، اللي كان عليك انت، والنتيجة",
 "objective": "تشرح سطر من الـ CV بشكل يمنع السؤال اللي بعده",
 "scene": "مقابلة في الشركة، والـ CV على الطربيزة",
 "dialogue": [
  ("I have your CV here. You were a team leader for a year?", "الـ CV قدامي. كنت قائد فريق لمدة سنة؟"),
  ("Yes. On the chat queue.", "أيوه. على طابور الشات."),
  ("What did you own exactly?", "كنت مسؤول عن إيه بالظبط؟"),
  ("I owned the queue: eight agents and the daily report to the client.", "كنت مسؤول عن الطابور: 8 موظفين والتقرير اليومي للعميل."),
  ("And what changed while you were there?", "وإيه اللي اتغير وانت هناك؟"),
  ("The average reply time went from nine minutes to six.", "متوسط وقت الرد نزل من 9 دقايق لـ 6.")
 ],
 "situation_activities": [P("ci02.s2.a1", "obj.iv.cv", "listening",
  "المسؤول سأل «What did you own?» — أي رد بيملك حاجة فعلاً؟",
  ["I owned the queue: eight agents and the client report.",
   "I was responsible for everything in the branch.",
   "I was a team leader, as I said."],
  "I owned the queue: eight agents and the client report.",
  "«ملكت» = كام واحد وإيه بالظبط.",
  "صح. ده اللي بيوقف السؤال اللي بعده.",
  {"meaning": "«كل حاجة» معناها مفيش حاجة، وردّ السؤال بكلماته بيقرأ نقص تفاصيل."})],
 "input_intro": "خمس جمل بتشرح سطر CV. خد بالك من الفعل اللي بيقول «كنت مسؤول».",
 "items": [
  ("I was responsible for the chat queue.", "كنت مسؤول عن طابور الشات.", "i was responsible for"),
  ("I owned eight agents and the client report.", "كنت مسؤول عن 8 موظفين وتقرير العميل.", "i owned"),
  ("We cut the reply time from nine minutes to six.", "نزّلنا وقت الرد من 9 دقايق لـ 6.", "we cut"),
  ("The average went down by three minutes.", "المتوسط نزل تلات دقايق.", "went down"),
  ("I put the number in the weekly report.", "كنت بحط الرقم في التقرير الأسبوعي.", "the weekly report")
 ],
 "extra": [("I ran the rota for eight agents.", "كنت بعمل جدول الشيفتات لـ 8 موظفين.", "ran = كنت مسؤول عن تشغيله")],
 "notes": [
  {"id": "note.iv.own", "title": "الملكية: كام واحد، وإيه اللي كان عليك انت",
   "rule": "أي كلمة ملكية في الـ CV (team leader, supervisor, responsible) محتاجة رقم وحدود. «eight agents, the daily report» بيسدّ السؤال، و«everything» بيفتحه.",
   "pair": [{"en": "I owned the queue: eight agents and the report.", "ar": "كنت مسؤول عن الطابور: 8 موظفين والتقرير."},
            {"en": "I was responsible for everything.", "ar": "كنت مسؤول عن كل حاجة."}],
   "arabic": "الأول بيمنع السؤال، والتاني بيجيب سؤال.",
   "error": "الغلط الشائع: تكرر لقبك من غير ما تقول انت عملت إيه."},
  {"id": "note.iv.nouns", "title": "الجمع والـ the في مسميات الشغل",
   "rule": "اللي بتعدّه بياخد جمع (eight agents, forty tickets)، واللي بتشاور على حاجة معروفة عند الاتنين بياخد the (the queue, the report, the client).",
   "pair": [{"en": "I handled forty tickets a day.", "ar": "كنت بشتغل 40 تيكت في اليوم."},
            {"en": "I sent the report to the client every Monday.", "ar": "كنت ببعت التقرير للعميل كل اتنين."}],
   "arabic": "زي «تيكتس» و«التقرير» بالظبط.",
   "error": "الغلط الشائع: «I handled forty ticket» — الجمع ناقص، ودي غلطة بتفضل في الـ CV."}
 ],
 "guided": [
  B("ci02.s5.a1", "obj.iv.cv", "speaking", "رتّب جملة الملكية",
    ["I", "owned", "the", "chat", "queue", "for", "one", "year"], "I owned the chat queue for one year",
    "I owned + الحاجة + المدة", "صح.", {"word-order": "I owned the chat queue for one year."}),
  T("ci02.s5.a2", "type_sentence", "obj.iv.cv", "writing",
    "اكتب بالإنجليزي: نزّلنا وقت الرد من 9 لـ 6 دقايق.",
    ["We cut the reply time from nine minutes to six"],
    ["We cut the reply time from nine minutes to six.", "we cut the reply time from nine to six minutes"],
    "cut … from … to …", "صح. النتيجة برقم في الآخر.",
    {"word-order": "الترتيب: from nine minutes to six."}, ["word-order"]),
  P("ci02.s5.a3", "obj.iv.nouns", "grammar", "أي جملة مظبوطة في الجمع والـ the؟",
    ["I handled forty tickets a day and sent the report every Monday.",
     "I handled forty ticket a day and sent report every Monday.",
     "I handled the forty tickets a day and sent a report every Monday."],
    "I handled forty tickets a day and sent the report every Monday.",
    "عدد = جمع، وحاجة معروفة = the", "صح.",
    {"plural": "«forty ticket» لازم «forty tickets»، و«the report» لأن الاتنين عارفينه."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("ci02.s6.a1", "type_sentence", "obj.iv.cv", "writing", "اكتب بالإنجليزي: كنت مسؤول عن 8 موظفين.",
    ["I was responsible for eight agents"], ["I was responsible for eight agents.", "i was responsible for 8 agents"],
    "responsible for + عدد", "صح.", {"verb-form": "responsible for + الاسم."}, ["verb-form"]),
  T("ci02.s6.a2", "type_sentence", "obj.iv.cv", "writing", "اكتب بالإنجليزي: متوسط وقت الرد نزل.",
    ["The average reply time went down"], ["The average reply time went down.", "the average reply time went down"],
    "went down = نزل", "صح.", {"verb-form": "الماضي: went down."}, ["verb-form"])
 ],
 "write": {
  "prompt": "اكتب سطر من الـ CV بتاعك كحكاية (40-80 كلمة): الوظيفة كانت إيه، انت ملكت إيه بالظبط (بعدد)، وإيه اللي اتغير برقم.",
  "model": "I was a team leader on a chat queue for one year. I owned the queue itself: eight agents, the rota, and the daily report to the client. We cut the average reply time from nine minutes to six, and the client renewed the contract.",
  "rubric": {"objectiveId": "obj.iv.cv", "minWords": 40, "maxWords": 80,
    "requiredPhrases": ["i was responsible", "i owned"],
    "linkers": ["and", "so", "because", "while"],
    "structures": [{"re": "\\b(owned|responsible|ran|led)\\b", "label": "ملكية"},
                   {"re": "\\b(\\d+|eight|nine|ten|forty)\\b", "label": "رقم"}]},
  "checklist": ["قلت الوظيفة", "قلت ملكيتك بعدد", "قلت إيه اللي اتغير", "فيها رقمين على الأقل"]
 },
 "mastery": [
  P("ci02.s8.a1", "obj.iv.cv", "speaking", "أي سطر CV بيمنع السؤال اللي بعده؟",
    ["I ran a queue of eight agents and the client report.",
     "I was responsible for all the operations.",
     "I was a supervisor."],
    "I ran a queue of eight agents and the client report.",
    "حدود + عدد", "صح.", {"meaning": "التاني والتالت من غير حدود."}),
  T("ci02.s8.a2", "type_sentence", "obj.iv.cv", "writing", "اكتب بالإنجليزي: كنت مسؤول عن الطابور سنة.",
    ["I was responsible for the queue for one year"],
    ["I was responsible for the queue for one year.", "i owned the queue for one year"],
    "responsible for + المدة", "صح.", {"verb-form": "responsible for the queue."}, ["verb-form"]),
  T("ci02.s8.a3", "transform", "obj.iv.nouns", "grammar", "صحّح الجمع: I handled forty ticket a day.",
    ["I handled forty tickets a day"], ["I handled forty tickets a day.", "i handled 40 tickets a day"],
    "عدد أكبر من واحد = جمع", "صح.", {"plural": "tickets بالجمع."}, ["plural"]),
  B("ci02.s8.a4", "obj.iv.cv", "speaking", "رتّب النتيجة",
    ["the", "reply", "time", "went", "from", "nine", "to", "six"], "the reply time went from nine to six",
    "went from … to …", "صح.", {"word-order": "the reply time went from nine to six."}),
  P("ci02.s8.a5", "obj.iv.nouns", "grammar", "أي جملة فيها the صح؟",
    ["I sent the report to the client every Monday.",
     "I sent report to client every Monday.",
     "I sent a report to a client every Monday."],
    "I sent the report to the client every Monday.",
    "الاتنين عارفين التقرير والعميل", "صح.",
    {"article": "التقرير والعميل معروفين للطرفين، فـ the."})
 ]
}),

lesson({
 "id": "ci03", "week": 1, "day": 3, "family": "star",
 "title": "حكاية STAR: موقف، فعل، نتيجة",
 "outcome": "تحكي موقف شغل في أربع حركات، والنتيجة في الآخر برقم أو أثر",
 "objective": "تحكي موقف شغل بترتيب STAR بحيث المسؤول يقدر يقيّمك منه",
 "scene": "مكالمة فرصة عمل، بعد 6 دقايق",
 "dialogue": [
  ("Tell me about a difficult customer.", "احكيلي عن عميل صعب."),
  ("A customer called about a double charge.", "عميل اتصل بسبب خصم مكرر."),
  ("He was shouting when I picked up.", "كان بيزعق وأنا رديت."),
  ("I let him finish, then I read the two charges back to him.", "سيبته يخلّص، وبعدها قريت عليه الخصمين."),
  ("And what happened in the end?", "وإيه اللي حصل في الآخر؟"),
  ("I opened a refund and told him when it would land. He renewed the next month.", "فتحت استرداد وقولتله هيوصل إمتى. جدّد الشهر اللي بعده.")
 ],
 "situation_activities": [P("ci03.s2.a1", "obj.iv.star", "listening",
  "أي بداية لحكاية شغل بتشتغل؟",
  ["A customer called about a double charge, and he was shouting.",
   "In my last company the system was old and the management was not good, and...",
   "I am very patient with customers."],
  "A customer called about a double charge, and he was shouting.",
  "ابدأ بالموقف نفسه، مش بالخلفية ولا بصفة.",
  "صح. الموقف في السطر الأول.",
  {"meaning": "الخلفية بتبلّع أول 20 ثانية، والصفة مش حكاية."})],
 "input_intro": "خمس جمل من حكاية شغل حقيقية. كل واحدة حركة في الحكاية.",
 "items": [
  ("I let him finish before I answered.", "سيبته يخلّص قبل ما أرد.", "let him finish"),
  ("I read the two charges back to him.", "قريت عليه الخصمين.", "read back"),
  ("I opened a refund for the second charge.", "فتحت استرداد للخصم التاني.", "opened a refund"),
  ("I told him when it would land.", "قولتله الفلوس هتوصل إمتى.", "when it would land"),
  ("In the end he stayed on the account.", "في الآخر فضل على الحساب.", "in the end")
 ],
 "extra": [("He renewed the next month.", "جدّد الشهر اللي بعده.", "renewed = جدّد")],
 "notes": [
  {"id": "note.iv.star", "title": "STAR: موقف، مهمة، فعل، نتيجة",
   "rule": "S الموقف في سطر، T المهمة في نص سطر، A اللي عملته انت (أفعال)، R النتيجة. من غير A و R الحكاية بتبقى حكاية، مش دليل شغل.",
   "pair": [{"en": "He was shouting, so I let him finish and read the charges back.", "ar": "كان بيزعق، فسيبته يخلّص وقريت عليه الخصمين."},
            {"en": "In the end he renewed the next month.", "ar": "في الآخر جدّد الشهر اللي بعده."}],
   "arabic": "الموقف بيشد، والفعل هو اللي بيتقيّم.",
   "error": "الغلط الشائع: تحكي الموقف وتنسى النتيجة، فالمسؤول يسأل «وبعدين؟»."},
  {"id": "note.iv.readback", "title": "read back: أهم عادة في الشغل الصوتي",
   "rule": "«read back» معناها تقرا المعلومة على العميل: رقم، مبلغ، عنوان. دي بتقلل الغلط وبتطمّن اللي على الخط، وهي أول حاجة بيتدرّب عليها أي أجنت.",
   "pair": [{"en": "I read the two charges back to him.", "ar": "قريت عليه الخصمين."},
            {"en": "Let me read that back: forty-two, seven-one-nine.", "ar": "خليني أقرا عليك: 42، 719."}],
   "arabic": "زي ما بتقول «أقولك تاني: …» في التليفون.",
   "error": "الغلط الشائع: تسمع الرقم وتكمّل من غير ما تقرا عليه."}
 ],
 "guided": [
  B("ci03.s5.a1", "obj.iv.star", "speaking", "رتّب بداية الحكاية",
    ["A", "customer", "called", "about", "a", "double", "charge"], "A customer called about a double charge",
    "الموقف الأول", "صح.", {"word-order": "A customer called about a double charge."}),
  T("ci03.s5.a2", "type_sentence", "obj.iv.star", "writing", "اكتب بالإنجليزي: قريت المبلغين عليه.",
    ["I read the two charges back to him"],
    ["I read the two charges back to him.", "i read the two amounts back to him"],
    "read … back to him", "صح.", {"word-order": "read the two charges back to him."}, ["word-order"]),
  P("ci03.s5.a3", "obj.iv.result", "speaking", "أي جملة نتيجة؟",
    ["He renewed the next month.", "I was very patient with him.", "The customer was angry."],
    "He renewed the next month.",
    "النتيجة أثر أو رقم بعد الحكاية", "صح.", {"meaning": "التانية صفة والتالتة موقف، مش نتيجة."})
 ],
 "retrieval_intro": "اكتب انت، من دماغك.",
 "retrieval": [
  T("ci03.s6.a1", "type_sentence", "obj.iv.star", "writing", "اكتب بالإنجليزي: سيبته يخلّص.",
    ["I let him finish"], ["I let him finish.", "i let him finish"], "let + الفاعل + الفعل",
    "صح.", {"verb-form": "let him finish، من غير to."}, ["verb-form"]),
  T("ci03.s6.a2", "type_sentence", "obj.iv.result", "writing", "اكتب بالإنجليزي: في الآخر جدّد.",
    ["In the end he renewed"], ["In the end he renewed.", "in the end he renewed the contract"],
    "In the end + النتيجة", "صح.", {"word-order": "In the end he renewed."}, ["word-order"])
 ],
 "write": {
  "prompt": "اكتب حكاية STAR واحدة (60-100 كلمة) عن موقف حصل معاك فعلاً: الموقف في سطر، اللي عملته انت، والنتيجة في الآخر برقم أو أثر.",
  "model": "A customer called about a double charge and he was shouting. I let him finish, then I read the two charges back to him and opened a refund for the second one. I told him when it would land and stayed on the line while he checked his app. In the end he stayed on the account and renewed the next month.",
  "rubric": {"objectiveId": "obj.iv.star", "minWords": 60, "maxWords": 100,
    "requiredPhrases": ["i", "in the end"],
    "linkers": ["then", "so", "while", "in the end", "after that"],
    "structures": [{"re": "\\b(i (asked|read|opened|told|called|let|checked|offered))\\b", "label": "فعل عملته"},
                   {"re": "\\b(in the end|as a result|he renewed|she renewed|they stayed)\\b", "label": "نتيجة"}]},
  "checklist": ["بدأت بالموقف", "حكيت اللي عملته انت بأفعال", "النتيجة في الآخر", "فيها رقم أو أثر"]
 },
 "mastery": [
  P("ci03.s8.a1", "obj.iv.star", "speaking", "أي حكاية ليها فعل ونتيجة؟",
    ["A caller was shouting, so I read the charges back and opened a refund.",
     "A caller was shouting and it was a very hard day.",
     "I am patient with angry customers."],
    "A caller was shouting, so I read the charges back and opened a refund.",
    "أفعال + أثر", "صح.", {"meaning": "التاني موقف من غير فعل، والتالت صفة."}),
  T("ci03.s8.a2", "type_sentence", "obj.iv.star", "writing", "اكتب بالإنجليزي: فتحت استرداد.",
    ["I opened a refund"], ["I opened a refund.", "i opened a refund for the second charge"],
    "opened a refund", "صح.", {"verb-form": "opened a refund."}, ["verb-form"]),
  T("ci03.s8.a3", "transform", "obj.iv.result", "writing", "حوّل لصيغة النتيجة: The customer was happy.",
    ["In the end the customer renewed"], ["In the end the customer renewed.", "in the end he renewed"],
    "النتيجة أثر ملموس مش شعور", "صح. الأثر أقوى من «كان مبسوط».",
    {"meaning": "«كان مبسوط» شعور، والنتيجة الأثر: جدّد، فضل، دفع."}, ["meaning"]),
  B("ci03.s8.a4", "obj.iv.star", "speaking", "رتّب الفعل",
    ["I", "read", "the", "two", "charges", "back", "to", "him"], "I read the two charges back to him",
    "read … back to him", "صح.", {"word-order": "I read the two charges back to him."}),
  P("ci03.s8.a5", "obj.iv.result", "speaking", "المسؤول سأل «وبعدين؟» — أي رد بيقفل الحكاية؟",
    ["He renewed the next month, and the account is still open.",
     "I think he was happy.",
     "I do not remember, it was a long time ago."],
    "He renewed the next month, and the account is still open.",
    "نتيجة فيها امتداد", "صح.", {"meaning": "«أظن» و«مش فاكر» بتسيب الحكاية مفتوحة."})
 ]
}),
]

LESSONS += [
lesson({
 "id": "ci04", "week": 1, "day": 4, "family": "role",
 "title": "الشغل نفسه: مهام، أداة، ومقياس",
 "outcome": "تتكلم عن الشغل نفسه بمهامه وأدواته ومقياسه، وتقرا رقم أو اسم بصوت واضح",
 "objective": "توصف الشغل يوم بيوم بمهام وأداة ومقياس، وده اللي بيفرقك عن أي متقدم قاريء إعلان",
 "scene": "مقابلة، السؤال عن الشغل نفسه",
 "dialogue": [
  ("What do you think this job looks like day to day?", "شايف الشغل ده شكله إيه يوم بيوم؟"),
  ("Calls back to back on a queue. The CRM on one screen and the script on the other.", "مكالمات ورا بعض على طابور. الـ CRM على شاشة والسكربت على التانية."),
  ("You verify the caller, fix the issue, and log it before the next one.", "بتتأكد من المتصل، بتحل المشكلة، وبتسجلها قبل اللي بعدها."),
  ("What is measured?", "بيتقاس إيه؟"),
  ("Handling time, first contact resolution, and quality on the recording.", "وقت المكالمة، الحل من أول مرة، والجودة على التسجيل."),
  ("Can you read a reference back to me?", "تقدر تقرا عليا رقم مرجعي؟")
 ],
 "situation_activities": [P("ci04.s2.a1", "obj.iv.role", "listening",
  "أي إجابة عن «الشغل شكله إيه» بتوريك إنك شفت شغل زي ده؟",
  ["Calls on a queue, a CRM, and a target on handling time.",
   "It is a good job with a good salary.",
   "I will learn everything in the training."],
  "Calls on a queue, a CRM, and a target on handling time.",
  "مهمة + أداة + مقياس", "صح.",
  {"meaning": "التاني والتالت أي حد يقدر يقولهم قبل ما يشوف الشغل."})],
 "input_intro": "خمس جمل من كلام الشغل. دي اللي بتفرق بين واحد قاريء إعلان وواحد شاف شغل.",
 "items": [
  ("I verify the caller before I open the account.", "بتأكد من المتصل قبل ما أفتح الحساب.", "verify"),
  ("I log the call before the next one comes in.", "بسجل المكالمة قبل اللي بعدها.", "log the call"),
  ("The target is handling time and first contact resolution.", "الهدف وقت المكالمة والحل من أول مرة.", "first contact resolution"),
  ("Let me read that back: four-oh-two, seven-one-nine.", "خليني أقرا عليك: 402، 719.", "let me read that back"),
  ("The calls come back to back.", "المكالمات ورا بعض.", "back to back")
 ],
 "notes": [
  {"id": "note.iv.metric", "title": "الشغل بيتقاس بحاجة",
   "rule": "أي شغل خدمة بيتقاس: handling time، first contact resolution، quality score. لو ذكرت مقياس واحد صح، بتبان إنك شفت الشغل قبل كده، وده بيفرق عن أي متقدم تاني.",
   "pair": [{"en": "The target is handling time.", "ar": "الهدف وقت المكالمة."},
            {"en": "Quality is scored on the recording.", "ar": "الجودة بتتقاس على التسجيل."}],
   "arabic": "زي ما تقول «الشغل بيتقاس بالوقت والجودة».",
   "error": "الغلط الشائع: تقول «الشغل كويس» من غير مقياس واحد."},
  {"id": "note.iv.readback2", "title": "الأرقام والأسماء بتتقري مجموعات",
   "rule": "الرقم بيتقري مجموعات صغيرة: 402 719 33 → four-oh-two, seven-one-nine, three-three. والاسم بيتّهجى: B for Bravo, P for Papa.",
   "pair": [{"en": "Four-oh-two, seven-one-nine, three-three.", "ar": "أربعة-صفر-اتنين، سبعة-واحد-تسعة، تلاتة-تلاتة."},
            {"en": "That is P for Papa, A for Alpha.", "ar": "P لـ Papa، وA لـ Alpha."}],
   "arabic": "لو قريت الرقم كله مرة واحدة بسرعة، العميل مش هيلحقه.",
   "error": "الغلط الشائع: قراءة الرقم كله في نفس واحد."}
 ],
 "guided": [
  T("ci04.s5.a1", "type_sentence", "obj.iv.role", "writing", "اكتب بالإنجليزي: بتأكد من المتصل قبل ما أفتح الحساب.",
    ["I verify the caller before I open the account"],
    ["I verify the caller before I open the account.", "i verify the customer before i open the account"],
    "verify + before", "صح.", {"word-order": "I verify the caller before I open the account."}, ["word-order"]),
  B("ci04.s5.a2", "obj.iv.role", "speaking", "رتّب جملة التسجيل",
    ["I", "log", "the", "call", "before", "the", "next", "one"], "I log the call before the next one",
    "log the call", "صح.", {"word-order": "I log the call before the next one."}),
  P("ci04.s5.a3", "obj.iv.numbers", "listening", "إزاي تقرا 402 719 33؟",
    ["Four-oh-two, seven-one-nine, three-three.", "Four hundred and two thousand, seven hundred and nineteen, thirty-three.", "Four, two, seven, one, nine, three."],
    "Four-oh-two, seven-one-nine, three-three.",
    "مجموعات صغيرة", "صح. ده اللي العميل يلحق يكتبه.",
    {"meaning": "القراءة كرقم كبير أو أرقام منفردة بتضيّع اللي بيكتب."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("ci04.s6.a1", "type_sentence", "obj.iv.role", "writing", "اكتب بالإنجليزي: بسجل المكالمة.",
    ["I log the call"], ["I log the call.", "i log every call"], "log the call", "صح.",
    {"verb-form": "log = يسجل."}, ["verb-form"]),
  T("ci04.s6.a2", "type_sentence", "obj.iv.role", "writing", "اكتب بالإنجليزي: الهدف وقت المكالمة.",
    ["The target is handling time"], ["The target is handling time.", "the target is average handling time"],
    "handling time", "صح.", {"vocabulary": "handling time = وقت المكالمة."}, ["vocabulary"])
 ],
 "write": {
  "prompt": "اكتب 50-90 كلمة: الشغل ده شكله إيه عندك؟ مهمة، أداة، ومقياس. ده اللي هتقوله لما يسألوك «إيه فكرتك عن الشغل؟»",
  "model": "It is calls back to back on a queue, with the CRM on one screen and the client script on the other. You verify the caller, solve the problem, and log the call before the next one. The numbers that matter are handling time and first contact resolution, and quality is scored on the recording.",
  "rubric": {"objectiveId": "obj.iv.role", "minWords": 50, "maxWords": 90,
    "requiredPhrases": ["the target", "call"],
    "linkers": ["and", "before", "so", "then"],
    "structures": [{"re": "\\b(verify|log|handle|resolve|open)\\b", "label": "مهمة"},
                   {"re": "\\b(handling time|resolution|quality|target|score)\\b", "label": "مقياس"}]},
  "checklist": ["ذكرت مهمة", "ذكرت أداة أو نظام", "ذكرت مقياس واحد", "من غير كلام عن الراتب"]
 },
 "mastery": [
  P("ci04.s8.a1", "obj.iv.role", "speaking", "أي إجابة فيها شغل حقيقي؟",
    ["You verify the caller, fix the issue, and log it in the CRM.",
     "You sit with nice people and answer some questions.",
     "You work hard and the manager likes you."],
    "You verify the caller, fix the issue, and log it in the CRM.",
    "أفعال + أداة", "صح.", {"meaning": "التاني والتالت مش فيهم شغل محدد."}),
  T("ci04.s8.a2", "type_sentence", "obj.iv.role", "writing", "اكتب بالإنجليزي: بفتح الحساب بعد ما أتأكد من المتصل.",
    ["I open the account after I verify the caller"],
    ["I open the account after I verify the caller.", "i verify the caller and then i open the account"],
    "after + جملة", "صح.", {"word-order": "after I verify the caller."}, ["word-order"]),
  T("ci04.s8.a3", "transform", "obj.iv.numbers", "speaking", "اكتب الرقم 615 بصيغة القراءة الصحيحة (مجموعات).",
    ["six-one-five"], ["six-one-five.", "six one five"], "كل رقم لوحده", "صح.",
    {"meaning": "الرقم بيتقري رقم رقم أو مجموعات، مش «ستميتة وخمستاشر»."}, ["meaning"]),
  B("ci04.s8.a4", "obj.iv.role", "speaking", "رتّب المقياس",
    ["The", "target", "is", "first", "contact", "resolution"], "The target is first contact resolution",
    "first contact resolution", "صح.", {"word-order": "The target is first contact resolution."}),
  P("ci04.s8.a5", "obj.iv.role", "speaking", "المسؤول سأل «إيه أصعب حاجة في الشغل ده؟» — أي رد جاهز؟",
    ["A caller who cannot explain the problem, and a queue behind him.",
     "The night shift is hard.",
     "I do not know, I never worked in a call centre."],
    "A caller who cannot explain the problem, and a queue behind him.",
    "صعوبة في الشغل نفسه", "صح.", {"meaning": "التاني مش عن الشغل ده، والتالت بيسيب السؤال."})
 ]
}),

lesson({
 "id": "ci05", "week": 1, "day": 5, "family": "close",
 "title": "الآخر: راتب، إخطار، وسؤالين",
 "outcome": "تتعامل مع سؤال الراتب بثلاث حركات، وتقول فترة إخطارك، وتسأل سؤالين عن الشغل",
 "objective": "تقفل المقابلة بمعلومة واضحة وسؤال، من غير ما تحرق التفاوض",
 "scene": "مكالمة تانية، مسؤول توظيف مختلف",
 "dialogue": [
  ("What salary are you looking for?", "بتطلب راتب قد إيه؟"),
  ("Before I answer, can you tell me the range for this role?", "قبل ما أجاوب، تقدر تقولي مدى الراتب للوظيفة دي؟"),
  ("Thirteen to sixteen, plus the night allowance.", "من 13 لـ 16، وبدل ليل."),
  ("With the night allowance, fifteen works for me.", "مع بدل الليل، 15 يناسبني."),
  ("And your notice period?", "وفترة الإخطار؟"),
  ("One month. I can confirm the date by Thursday.", "شهر. أقدر أأكد التاريخ يوم الخميس.")
 ],
 "situation_activities": [P("ci05.s2.a1", "obj.iv.close", "listening",
  "أول رد على سؤال الراتب",
  ["Before I answer, can you tell me the range for this role?",
   "I want fifteen thousand.",
   "Anything, I just need the job."],
  "Before I answer, can you tell me the range for this role?",
  "الحركة الأولى: رد السؤال بطلب المعلومة.",
  "صح. الرقم اللي بتقوله الأول بيفتح التفاوض.",
  {"meaning": "رقم من غير مداهم ممكن يكون أقل من اللي مستعدين يدفعوه، و«أي حاجة» بتحطك تحت المدى."})],
 "input_intro": "خمس جمل من إقفال مكالمة عمل. كل واحدة بتعمل حاجة.",
 "items": [
  ("Can you tell me the range for this role?", "تقدر تقولي مدى الراتب للوظيفة؟", "the range"),
  ("With the night allowance, fifteen works for me.", "مع بدل الليل، 15 يناسبني.", "works for me"),
  ("My notice is one month.", "فترة إخطاري شهر.", "my notice"),
  ("I can confirm the date by Thursday.", "أقدر أأكد التاريخ يوم الخميس.", "confirm"),
  ("What does a good first month look like?", "أول شهر كويس شكله إيه؟", "first month")
 ],
 "notes": [
  {"id": "note.iv.polite", "title": "الطلب المؤدب: Can you… / I would…",
   "rule": "الطلب المباشر بيقرأ أمر: «Tell me the range» أمر، و«Can you tell me the range?» سؤال. في التفاوض الشكل بيفرق في النتيجة، والطلب المؤدب مش ضعف.",
   "pair": [{"en": "Can you tell me the range?", "ar": "تقدر تقولي المدى؟"},
            {"en": "I would like to know the training plan.", "ar": "كنت عايز أعرف خطة التدريب."}],
   "arabic": "زي «ممكن تقولي» بدل «قولي».",
   "error": "الغلط الشائع: طلب مباشر من غير can/could، فيقرأ إلحاح."},
  {"id": "note.iv.close", "title": "الرقم لازم يبقى مربوط بحاجة",
   "rule": "«fifteen works for me» + «with the night allowance» + «I can start on the first» = اتفاق. رقم لوحده أمنية، ورقم مع سبب وموعد اتفاق.",
   "pair": [{"en": "Fifteen works for me, with the night allowance.", "ar": "15 يناسبني مع بدل الليل."},
            {"en": "I can start on the first.", "ar": "أقدر أبدأ أول الشهر."}],
   "arabic": "السبب بيسند الرقم، والموعد بيقفل الكلام.",
   "error": "الغلط الشائع: رقم من غير سبب، أو «final number» في أول مكالمة."}
 ],
 "guided": [
  B("ci05.s5.a1", "obj.iv.polite", "speaking", "رتّب الطلب المؤدب",
    ["Can", "you", "tell", "me", "the", "range", "for", "this", "role"], "Can you tell me the range for this role",
    "Can you + الفعل", "صح.", {"word-order": "Can you tell me the range for this role?"}),
  T("ci05.s5.a2", "type_sentence", "obj.iv.polite", "writing", "اكتب بالإنجليزي: ممكن تقولي خطة التدريب؟",
    ["Can you tell me the training plan"],
    ["Can you tell me the training plan?", "could you tell me about the training plan"],
    "Can you tell me…", "صح.", {"word-order": "Can you tell me the training plan?"}, ["word-order"]),
  P("ci05.s5.a3", "obj.iv.close", "speaking", "أي سؤال إقفال بيسيب انطباع كويس؟",
    ["What does a good first month look like?", "How much holiday do I get?", "When will I get a raise?"],
    "What does a good first month look like?",
    "سؤال عن الشغل مش عن الحقوق", "صح.",
    {"meaning": "سؤال الحقوق مشروع، بس وقته بعد العرض. بدري كده بيقرأ إنك بتحسب قبل ما تشتغل."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("ci05.s6.a1", "type_sentence", "obj.iv.close", "writing", "اكتب بالإنجليزي: فترة إخطاري شهر.",
    ["My notice is one month"], ["My notice is one month.", "my notice period is one month"],
    "my notice is…", "صح.", {"vocabulary": "notice = فترة الإخطار."}, ["vocabulary"]),
  T("ci05.s6.a2", "type_sentence", "obj.iv.polite", "writing", "اكتب بالإنجليزي: كنت عايز أعرف مواعيد الشغل.",
    ["I would like to know the working hours"],
    ["I would like to know the working hours.", "i would like to know the shift times"],
    "I would like to…", "صح.", {"word-order": "I would like to know…"}, ["word-order"])
 ],
 "write": {
  "prompt": "اكتب 40-80 كلمة: الرد على سؤال الراتب (بحركة واحدة على الأقل)، فترة إخطارك، وسؤالين ليهم.",
  "model": "Can you tell me the range for this role first? With the night allowance, fifteen works for me, and I can start on the first. My notice is one month, and I can confirm the date by Thursday. Two questions: what does a good first month look like, and who would I report to?",
  "rubric": {"objectiveId": "obj.iv.close", "minWords": 40, "maxWords": 80,
    "requiredPhrases": ["notice", "?"],
    "linkers": ["and", "but", "so", "then"],
    "structures": [{"re": "\\b(can you|i would|works for me)\\b", "label": "طلب مؤدب"},
                   {"re": "\\b\\d+|thirteen|fourteen|fifteen|sixteen\\b", "label": "رقم"}]},
  "checklist": ["رديت على الراتب بحركة (مدى أو سبب)", "قلت فترة الإخطار", "سألت سؤالين", "من غير تهديد ولا «final number»"]
 },
 "mastery": [
  P("ci05.s8.a1", "obj.iv.close", "speaking", "المدى عندهم 13-16. أي رد أذكى؟",
    ["With the night allowance, fifteen works for me.", "I want eighteen.", "Sixteen, that is my final number."],
    "With the night allowance, fifteen works for me.",
    "رقم جوّه المدى + سبب", "صح.", {"meaning": "فوق المدى بيقفل الباب، والرقم النهائي على أول مكالمة بيقفل التفاوض."}),
  T("ci05.s8.a2", "type_sentence", "obj.iv.polite", "writing", "اكتب بالإنجليزي: ممكن تقولي المدى؟",
    ["Can you tell me the range"], ["Can you tell me the range?", "could you tell me the range"],
    "Can you…", "صح.", {"word-order": "Can you tell me the range?"}, ["word-order"]),
  T("ci05.s8.a3", "transform", "obj.iv.polite", "grammar", "حوّل للطلب المؤدب: Tell me the salary.",
    ["Can you tell me the salary"], ["Can you tell me the salary?", "could you tell me the salary"],
    "Tell me → Can you tell me", "صح.", {"word-order": "Can you tell me the salary?"}, ["word-order"]),
  B("ci05.s8.a4", "obj.iv.close", "speaking", "رتّب جملة الإخطار",
    ["My", "notice", "is", "one", "month"], "My notice is one month",
    "notice is…", "صح.", {"word-order": "My notice is one month."}),
  P("ci05.s8.a5", "obj.iv.polite", "speaking", "أي جملة طلب مؤدب؟",
    ["I would like to know the shift times.", "Give me the shift times.", "Tell me about the shifts now."],
    "I would like to know the shift times.",
    "I would like…", "صح.", {"meaning": "التاني والتالت أمر، والطلب المباشر في التفاوض بيتقرأ إلحاح."})
 ]
}),

lesson({
 "id": "ci06", "week": 1, "day": 6, "family": "repair",
 "title": "تصليح إجابة وانت بتتكلم",
 "outcome": "لما حد يقطع كلامك أو يسأل سؤال مش جاهز له: تجاوب في سطر، ترجع لمكانك، وتقبل النقص من غير ما تعتذر عن نفسك",
 "objective": "تصلّح إجابتك في نص المكالمة وتفضل ماسك الحكاية",
 "scene": "مكالمة، والمسؤول بيقطع الكلام",
 "dialogue": [
  ("So, in my last job we had many angry customers, and the system was—", "في شغلي اللي فات كان عندنا عملاء غضبانين كتير، والسيستم كان—"),
  ("Sorry to interrupt. How long did that take?", "معلش بقطعك. ده أخد وقت قد إيه؟"),
  ("Six minutes. He stayed on the line and I found the second charge.", "ست دقايق. فضل على الخط ولقيت الخصم التاني."),
  ("You said he stayed. Did he buy again?", "قلت إنه فضل. اشترى تاني؟"),
  ("I do not know. I left before the renewal.", "معرفش. أنا سبت قبل التجديد."),
  ("That is fair. What I can prove is my reply time, from the report.", "كلامك صح. اللي أقدر أثبته هو وقت الرد بتاعي، من التقرير.")
 ],
 "situation_activities": [P("ci06.s2.a1", "obj.iv.repair", "listening",
  "المسؤول قطع كلامك وسأل سؤال. تعمل إيه؟",
  ["I answer his question in one line, then continue from where I was.",
   "I apologize and start the story again from the beginning.",
   "I tell him the question is not important."],
  "I answer his question in one line, then continue from where I was.",
  "جاوب السؤال الأول، وبعدها ارجع.",
  "صح. ده اللي بيخليك ماسك الإجابة.",
  {"meaning": "البداية من الأول بتوصل «مش ماسك إجابتك»، و«مش مهم» بترفض سؤاله."})],
 "input_intro": "خمس جمل بتصلّح إجابة في نص المكالمة.",
 "items": [
  ("Six minutes.", "ست دقايق.", "six minutes"),
  ("Where was I? Right — the second charge.", "كنت بقول إيه؟ صح — الخصم التاني.", "where was i"),
  ("That is fair.", "كلامك صح.", "that is fair"),
  ("What I can prove is my reply time.", "اللي أقدر أثبته هو وقت الرد بتاعي.", "what i can prove"),
  ("I do not know. I left before the renewal.", "معرفش. سبت قبل التجديد.", "i do not know")
 ],
 "notes": [
  {"id": "note.iv.repair", "title": "التصليح: رقم قصير، وبعدها رجوع",
   "rule": "لما بيتقطع عليك: جاوب في سطر واحد، وبعدها كمّل من نفس المكان. مفيش اعتذار طويل ومفيش بداية من الأول.",
   "pair": [{"en": "Six minutes. Where was I? Right — the second charge.", "ar": "ست دقايق. كنت بقول إيه؟ صح — الخصم التاني."},
            {"en": "Sorry, I will start again.", "ar": "معلش، هبدأ من الأول."}],
   "arabic": "زي ما بترد على سؤال وانت شغال، وبعدها تكمّل.",
   "error": "الغلط الشائع: اعتذار + بداية من الأول، فبتخسر كل اللي قلته."},
  {"id": "note.iv.gap", "title": "قبول النقص من غير اعتذار عن نفسك",
   "rule": "«I do not know» جملة محترمة. «I am sorry, my English is bad» بتخلّي المسؤول يصدّق إن فيه مشكلة. اقبل النقص، وبعدها اده اللي تعرفه.",
   "pair": [{"en": "I do not know. I left before the renewal.", "ar": "معرفش. سبت قبل التجديد."},
            {"en": "That is fair. What I can prove is my reply time.", "ar": "كلامك صح. اللي أقدر أثبته وقت الرد."}],
   "arabic": "الصدق مع دليل أحسن من اعتذار.",
   "error": "الغلط الشائع: الاعتذار عن مستواك بدل ما تجاوب."}
 ],
 "guided": [
  B("ci06.s5.a1", "obj.iv.gap", "speaking", "رتّب التصليح",
    ["That", "is", "fair", "what", "I", "can", "prove", "is", "my", "reply", "time"],
    "That is fair what I can prove is my reply time", "That is fair + what I can prove…", "صح.",
    {"word-order": "That is fair. What I can prove is my reply time."}),
  T("ci06.s5.a2", "type_sentence", "obj.iv.gap", "writing", "اكتب بالإنجليزي: معرفش، سبت قبل التجديد.",
    ["I do not know, I left before the renewal"],
    ["I do not know, I left before the renewal.", "i do not know i left before the renewal"],
    "I do not know + السبب", "صح.", {"verb-form": "left = سبت."}, ["verb-form"]),
  P("ci06.s5.a3", "obj.iv.repair", "speaking", "أي رد بيصلّح من غير ما يضيّع الحكاية؟",
    ["Six minutes. Where was I? Right — the second charge.",
     "Sorry, let me start again.",
     "It is not important."],
    "Six minutes. Where was I? Right — the second charge.",
    "رقم + رجوع", "صح.", {"meaning": "التاني بيضيّع الحكاية، والتالت بيرفض السؤال."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("ci06.s6.a1", "type_sentence", "obj.iv.repair", "writing", "اكتب بالإنجليزي: كنت بقول إيه؟ صح، الخصم التاني.",
    ["Where was I? Right, the second charge"],
    ["Where was I? Right, the second charge.", "where was i right the second charge"],
    "Where was I? Right…", "صح.", {"word-order": "Where was I? Right, the second charge."}, ["word-order"]),
  T("ci06.s6.a2", "type_sentence", "obj.iv.gap", "writing", "اكتب بالإنجليزي: كلامك صح.",
    ["That is fair"], ["That is fair.", "that is fair enough"], "That is fair.", "صح.",
    {"vocabulary": "That is fair = كلامك مقبول."}, ["vocabulary"])
 ],
 "write": {
  "prompt": "اكتب 50-90 كلمة: موقف اتقاطعت فيه أو سؤال معرفتش ترد عليه. إزاي صلّحت الإجابة؟ وانت قلت إيه بالظبط؟",
  "model": "The interviewer interrupted me with a number question. I answered it in one line, then went back to the story. Later he asked if the customer renewed, and I said I did not know because I left before the renewal. That is fair, I said, and then I gave the number I could prove: my reply time from the report.",
  "rubric": {"objectiveId": "obj.iv.repair", "minWords": 50, "maxWords": 90,
    "requiredPhrases": ["i"],
    "linkers": ["then", "and", "because", "but"],
    "structures": [{"re": "\\b(i do not know|i don't know|that is fair|what i can prove)\\b", "label": "قبول النقص"},
                   {"re": "\\b(where was i|went back|continued|then)\\b", "label": "رجوع للحكاية"}]},
  "checklist": ["قلت السؤال اللي اتقاطعت فيه", "جاوبت في سطر", "رجعت للحكاية", "قبلت النقص من غير اعتذار عن نفسك"]
 },
 "mastery": [
  P("ci06.s8.a1", "obj.iv.gap", "speaking", "المسؤول قال «مش قادر تثبتها». أي رد أحسن؟",
    ["That is fair. What I can prove is my reply time, from the report.",
     "I am sorry, my English is not good.",
     "No, I can prove everything."],
    "That is fair. What I can prove is my reply time, from the report.",
    "قبول + دليل", "صح.", {"meaning": "الاعتذار عن مستواك بيأكد المشكلة، والإنكار بيخسر الثقة."}),
  T("ci06.s8.a2", "type_sentence", "obj.iv.repair", "writing", "اكتب بالإنجليزي: أجاوب سؤالك في سطر وبعدها أكمّل.",
    ["I answer your question in one line and then continue"],
    ["I answer your question in one line and then continue.", "i answer the question in one line then i continue"],
    "in one line + then continue", "صح.", {"word-order": "answer … in one line and then continue."}, ["word-order"]),
  T("ci06.s8.a3", "transform", "obj.iv.gap", "writing", "حوّل للصدق مع دليل: I do not know the result.",
    ["I do not know the result, but I can show my report"],
    ["I do not know the result, but I can show my report.", "i do not know the result but i can show my report"],
    "I do not know … but I can…", "صح.", {"meaning": "الصدق + بديل."}, ["meaning"]),
  B("ci06.s8.a4", "obj.iv.repair", "speaking", "رتّب الرجوع",
    ["Where", "was", "I", "right", "the", "second", "charge"], "Where was I right the second charge",
    "Where was I? Right…", "صح.", {"word-order": "Where was I? Right, the second charge."}),
  P("ci06.s8.a5", "obj.iv.repair", "speaking", "أي جملة بتفتح باب بدل ما تقفله؟",
    ["Can I add one thing about that?", "I do not know anything about it.", "Why do you ask?"],
    "Can I add one thing about that?",
    "بتفتح باب", "صح.", {"meaning": "«Why do you ask?» بتقرأ دفاعي."})
 ]
}),
]

LESSONS += [
lesson({
 "id": "ci07", "week": 2, "day": 1, "family": "intro",
 "title": "تعريف فيه فراغ: تغيير مسار أو فترة بعيد عن الشغل",
 "outcome": "تحكي تعريفك وفيه فراغ أو تغيير مسار، من غير ما تدافع أو تلف وتدور",
 "objective": "تشرح فراغ أو تغيير مسار في 20 ثانية وترجع للشغل",
 "scene": "مكالمة فرصة عمل، والـ CV فيه سنة فاضية",
 "dialogue": [
  ("I see a gap between 2023 and 2024. What were you doing?", "شايف فراغ بين 2023 و2024. كنت بتعمل إيه؟"),
  ("I was out of work for eight months. I took care of my father and I studied.", "كنت بدون شغل 8 شهور. كنت براعي والدي وبدأت أدرس."),
  ("And then you went back to support?", "وبعدها رجعت للدعم؟"),
  ("Yes. I started part time in a shop, and after four months I moved to a full-time queue.", "أيوه. بدأت بارت تايم في محل، وبعد 4 شهور انتقلت لطابور فُل تايم."),
  ("Why should that not worry us?", "ليه ده ما يقلقناش؟"),
  ("Because I came back and I stayed. I have been on the queue for a year and a half.", "عشان رجعت وفضلت. أنا على الطابور سنة ونص.")
 ],
 "situation_activities": [P("ci07.s2.a1", "obj.iv.gap", "listening",
  "المسؤول سأل عن الفراغ. أي رد بيقفله؟",
  ["I was out of work for eight months. I took care of my father, and then I came back part time.",
   "That is personal, I prefer not to say.",
   "It was the company's fault, they treated us badly."],
  "I was out of work for eight months. I took care of my father, and then I came back part time.",
  "حقيقة قصيرة + رجوع للشغل",
  "صح. الحقيقة القصيرة بتحمي، والرجوع للشغل بيسدّ الموضوع.",
  {"meaning": "«مش عايز أقول» بتقرأ إن فيه حاجة مخبية، واللوم بيرجّع الشك عليك."})],
 "input_intro": "خمس جمل بتشرح فراغ أو تغيير مسار من غير دفاع.",
 "items": [
  ("I was out of work for eight months.", "كنت بدون شغل 8 شهور.", "out of work"),
  ("I took care of my family, and then I came back part time.", "راعيت عيلتي، وبعدها رجعت بارت تايم.", "i took care of"),
  ("I have been on the queue for a year and a half.", "أنا على الطابور سنة ونص.", "i have been"),
  ("I came back and I stayed.", "رجعت وفضلت.", "i came back and i stayed"),
  ("That is the short version. Do you want the details?", "دي النسخة القصيرة. تحب التفاصيل؟", "the short version")
 ],
 "notes": [
  {"id": "note.iv.gap2", "title": "الفراغ: حقيقة قصيرة + رجوع",
   "rule": "الفراغ بيتشرح في جملة، وبعدها رجوع فوري للشغل. التفاصيل الكتير بتخلي المسؤول يسأل أكتر، والقصة الطويلة بتحوّل المقابلة لتحقيق.",
   "pair": [{"en": "I was out of work for eight months. I took care of my father, and then I came back part time.", "ar": "كنت بدون شغل 8 شهور. راعيت والدي، وبعدها رجعت بارت تايم."},
            {"en": "It is a long story, the company was bad and my manager...", "ar": "قصة طويلة، الشركة كانت وحشة ومديري..."}],
   "arabic": "جملة حقيقة، وبعدها شغل.",
   "error": "الغلط الشائع: تشرح الفراغ 3 دقايق وتنسى إنك في مقابلة شغل."},
  {"id": "note.iv.havebeen", "title": "have been: من امتى وانت هناك",
   "rule": "«I have been on the queue for a year and a half» معناها بدأت قبل سنة ونص وانت لسه. «I am on the queue for a year and a half» غلط.",
   "pair": [{"en": "I have been in this role for two years.", "ar": "أنا في الوظيفة دي من سنتين."},
            {"en": "I worked there for two years, and then I left.", "ar": "اشتغلت هناك سنتين وبعدها سبت."}],
   "arabic": "«من سنتين لحد دلوقتي» = have been.",
   "error": "الغلط الشائع: «I am there for two years» بدل «I have been there for two years»."}
 ],
 "guided": [
  B("ci07.s5.a1", "obj.iv.gap", "speaking", "رتّب جملة الفراغ",
    ["I", "was", "out", "of", "work", "for", "eight", "months"], "I was out of work for eight months",
    "out of work = بدون شغل", "صح.", {"word-order": "I was out of work for eight months."}),
  T("ci07.s5.a2", "type_sentence", "obj.iv.gap", "grammar", "اكتب بالإنجليزي: أنا على الطابور سنة ونص.",
    ["I have been on the queue for a year and a half"],
    ["I have been on the queue for a year and a half.", "i have been on this queue for 18 months"],
    "have been + for", "صح.", {"verb-form": "من الماضي لحد دلوقتي: have been."}, ["verb-form"]),
  P("ci07.s5.a3", "obj.iv.intro", "speaking", "إزاي ترجّع الكلام للشغل بعد الفراغ؟",
    ["And then I came back part time, and after four months I moved to a full-time queue.",
     "Anyway, that is my life story.",
     "Do you have more questions about my family?"],
    "And then I came back part time, and after four months I moved to a full-time queue.",
    "«And then» بترجّع الكلام للشغل", "صح.",
    {"meaning": "التاني بيقفل الحوار، والتالت بيسيب المقابلة في الفراغ."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("ci07.s6.a1", "type_sentence", "obj.iv.gap", "writing", "اكتب بالإنجليزي: كنت بدون شغل 6 شهور.",
    ["I was out of work for six months"], ["I was out of work for six months.", "i was out of work for 6 months"],
    "out of work", "صح.", {"verb-form": "was out of work."}, ["verb-form"]),
  T("ci07.s6.a2", "type_sentence", "obj.iv.tense", "grammar", "اكتب بالإنجليزي: أنا في الوظيفة دي من سنتين.",
    ["I have been in this role for two years"],
    ["I have been in this role for two years.", "i have been in this job for two years"],
    "have been + for", "صح.", {"verb-form": "have been in this role."}, ["verb-form"])
 ],
 "write": {
  "prompt": "اكتب 50-90 كلمة: تعريفك وفيه فراغ أو تغيير مسار. حقيقة قصيرة، وبعدها رجوع للشغل، وفي الآخر ليه ده مش مشكلة.",
  "model": "I was out of work for eight months in 2023. I took care of my father and I studied on my own. Then I started part time in a shop, and after four months I moved to a full-time support queue. I have been on that queue for a year and a half, and I am the senior agent on my shift now.",
  "rubric": {"objectiveId": "obj.iv.gap", "minWords": 50, "maxWords": 90,
    "requiredPhrases": ["i", "then"],
    "linkers": ["then", "after", "and", "because"],
    "structures": [{"re": "\\b(i have been|i worked|i started)\\b", "label": "زمن الشغل"},
                   {"re": "\\b(months|years|year and a half|\\d+)\\b", "label": "مدة"}]},
  "checklist": ["الفراغ في جملة واحدة", "رجعت للشغل فوراً", "فيه مدة أو رقم", "من غير لوم لحد"]
 },
 "mastery": [
  P("ci07.s8.a1", "obj.iv.gap", "speaking", "أي رد على «ليه الفراغ ده؟» بيسيب انطباع قوي؟",
    ["I was out of work for eight months. I took care of my father, then I came back part time.",
     "I could not find any job, nobody wanted me.",
     "I was travelling and enjoying life."],
    "I was out of work for eight months. I took care of my father, then I came back part time.",
    "حقيقة + رجوع", "صح.", {"meaning": "التاني بيقلل منك، والتالت ممكن يقرأ استهتار."}),
  T("ci07.s8.a2", "type_sentence", "obj.iv.tense", "grammar", "اكتب بالإنجليزي: أنا هنا من سنة.",
    ["I have been here for one year"], ["I have been here for one year.", "i have been here for a year"],
    "have been + for", "صح.", {"verb-form": "have been here."}, ["verb-form"]),
  T("ci07.s8.a3", "transform", "obj.iv.gap", "writing", "حوّل لصيغة الرجوع: I stopped working in 2023.",
    ["I stopped working in 2023, and then I came back"],
    ["I stopped working in 2023, and then I came back.", "i stopped working in 2023 then i came back"],
    "and then = الرجوع", "صح.", {"meaning": "الجملة لازم تكمّل للرجوع."}, ["meaning"]),
  B("ci07.s8.a4", "obj.iv.gap", "speaking", "رتّب الرجوع",
    ["then", "I", "came", "back", "part", "time"], "then I came back part time",
    "then + الفعل", "صح.", {"word-order": "then I came back part time."}),
  P("ci07.s8.a5", "obj.iv.intro", "speaking", "آخر سؤال: «ليه ده ما يقلقناش؟» — أي رد؟",
    ["Because I came back and I stayed. I have been on the queue for a year and a half.",
     "Because everyone has problems.",
     "I promise it will never happen again."],
    "Because I came back and I stayed. I have been on the queue for a year and a half.",
    "دليل من بعد الفراغ", "صح.", {"meaning": "الوعود مش دليل، والعموميات مش إجابة."})
 ]
}),

lesson({
 "id": "ci08", "week": 2, "day": 2, "family": "cv",
 "title": "السؤال اللي بعد سطر الـ CV: «يعني إيه بالظبط؟»",
 "outcome": "تتحمل سؤال متابعة على سطر في الـ CV وتفضل محدّد: مثال، رقم، وحدود",
 "objective": "تجاوب على سؤال متابعة على الـ CV بمثال محدد مش بكلام عام",
 "scene": "مقابلة داخلية، والمسؤول بيقرا الـ CV سطر سطر",
 "dialogue": [
  ("You wrote that you improved the process. What process?", "كتبت إنك حسّنت العملية. أي عملية؟"),
  ("The refund process on the chat queue.", "عملية الاسترداد على طابور الشات."),
  ("What did you actually change?", "غيّرت إيه بالظبط؟"),
  ("I made one form instead of three, and the refund went out in one day instead of four.", "عملت فورم واحد بدل تلاتة، والاسترداد بقى بيطلع في يوم بدل 4."),
  ("Who agreed to that?", "مين وافق على ده؟"),
  ("My team lead, after I showed her the numbers for two weeks.", "الليدر بتاعي، بعد ما وريتها الأرقام بتاعة أسبوعين.")
 ],
 "situation_activities": [P("ci08.s2.a1", "obj.iv.cv", "listening",
  "«كتبت إنك حسّنت العملية» — أي رد بيثبت إنك عملتها؟",
  ["I made one form instead of three, and the refund went out in one day instead of four.",
   "I improved a lot of processes in the company.",
   "Everyone in the team was doing it, not only me."],
  "I made one form instead of three, and the refund went out in one day instead of four.",
  "قبل/بعد برقم", "صح. ده اللي بيمنع السؤال اللي بعده.",
  {"meaning": "«حسّنت كتير» من غير مثال بيفتح أسئلة، و«كل الفريق» بيشيل اسمك من الشغل."})],
 "input_intro": "خمس جمل من سؤال متابعة على الـ CV.",
 "items": [
  ("I made one form instead of three.", "عملت فورم واحد بدل تلاتة.", "instead of"),
  ("The refund went out in one day instead of four.", "الاسترداد بقى في يوم بدل 4.", "went out in"),
  ("My team lead agreed after I showed her the numbers.", "الليدر وافقت بعد ما وريتها الأرقام.", "showed her the numbers"),
  ("I tested it for two weeks with four agents.", "جربته أسبوعين مع 4 موظفين.", "i tested it"),
  ("That is the process I owned.", "دي العملية اللي كنت مسؤول عنها.", "the process i owned")
 ],
 "notes": [
  {"id": "note.iv.beforeafter", "title": "قبل/بعد: أقوى شكل للسطر في الـ CV",
   "rule": "أي تحسين بيتشرح «قبل كده، وبعد كده»: one form instead of three، one day instead of four. الشكل ده بيخلي المسؤول يشوف الشغل من غير ما يسأل تاني.",
   "pair": [{"en": "The refund went out in one day instead of four.", "ar": "الاسترداد بقى في يوم بدل 4."},
            {"en": "I improved the process a lot.", "ar": "حسّنت العملية كتير."}],
   "arabic": "رقمين ورا بعض بيحكوا الحكاية كلها.",
   "error": "الغلط الشائع: تحسين من غير رقم قبل ورقم بعد."},
  {"id": "note.iv.agree", "title": "مين وافق؟ السؤال اللي بيختبر الشغل الحقيقي",
   "rule": "لو انت عملت تغيير في شركة، فيه حد وافق. ذكر الموافقة بيثبت إن الشغل حصل فعلاً، ومش اختراع.",
   "pair": [{"en": "My team lead agreed after I showed her the numbers.", "ar": "الليدر وافقت بعد ما وريتها الأرقام."},
            {"en": "I changed it by myself.", "ar": "غيّرتها لوحدي."}],
   "arabic": "الموافقة دليل إن ده شغل مؤسسة، مش مبادرة فرد.",
   "error": "الغلط الشائع: تقول «غيرتها لوحدي» في شغل محتاج موافقة."}
 ],
 "guided": [
  T("ci08.s5.a1", "type_sentence", "obj.iv.cv", "writing", "اكتب بالإنجليزي: فورم واحد بدل تلاتة.",
    ["One form instead of three"], ["One form instead of three.", "i made one form instead of three"],
    "instead of", "صح.", {"word-order": "one form instead of three."}, ["word-order"]),
  B("ci08.s5.a2", "obj.iv.cv", "speaking", "رتّب جملة قبل/بعد",
    ["the", "refund", "went", "out", "in", "one", "day", "instead", "of", "four"],
    "the refund went out in one day instead of four", "instead of في الآخر", "صح.",
    {"word-order": "the refund went out in one day instead of four."}),
  P("ci08.s5.a3", "obj.iv.cv", "speaking", "«مين وافق على ده؟» — أي رد بيثبت الشغل؟",
    ["My team lead, after I showed her the numbers for two weeks.",
     "Nobody, I just did it.",
     "I do not remember."],
    "My team lead, after I showed her the numbers for two weeks.",
    "حد + دليل", "صح.", {"meaning": "«محدش» في تغيير مؤسسي بيقرأ إهمال، و«مش فاكر» بتضيّع الشغل."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("ci08.s6.a1", "type_sentence", "obj.iv.cv", "writing", "اكتب بالإنجليزي: جربته أسبوعين.",
    ["I tested it for two weeks"], ["I tested it for two weeks.", "i tested it for 2 weeks"],
    "tested it for", "صح.", {"verb-form": "tested it for two weeks."}, ["verb-form"]),
  T("ci08.s6.a2", "type_sentence", "obj.iv.nouns", "grammar", "اكتب بالإنجليزي: الاسترداد بقى في يوم.",
    ["The refund went out in one day"], ["The refund went out in one day.", "the refund goes out in one day"],
    "the refund", "صح.", {"article": "the refund لأنك بتتكلم عن واحد معروف."}, ["article"])
 ],
 "write": {
  "prompt": "اكتب 40-80 كلمة: سطر في الـ CV بتاعك، وبعده سؤال متابعة «يعني إيه بالظبط؟». جاوب بقبل/بعد، ومين وافق.",
  "model": "I improved the refund process on the chat queue. I made one form instead of three, and the refund went out in one day instead of four. I tested it for two weeks with four agents, and my team lead agreed after she saw the numbers.",
  "rubric": {"objectiveId": "obj.iv.cv", "minWords": 40, "maxWords": 80,
    "requiredPhrases": ["instead of"],
    "linkers": ["and", "after", "so", "because"],
    "structures": [{"re": "\\b(instead of|from \\w+ to \\w+)\\b", "label": "قبل/بعد"},
                   {"re": "\\b\\d+\\b", "label": "رقم"}]},
  "checklist": ["فيه قبل/بعد", "فيه رقمين", "قلت مين وافق", "من غير «حسّنت كتير»"]
 },
 "mastery": [
  P("ci08.s8.a1", "obj.iv.cv", "speaking", "أي جملة فيها قبل/بعد؟",
    ["Reply time went from nine minutes to six.", "I improved the reply time a lot.", "The reply time was good."],
    "Reply time went from nine minutes to six.",
    "رقم قبل ورقم بعد", "صح.", {"meaning": "التاني والتالت من غير رقمين."}),
  T("ci08.s8.a2", "type_sentence", "obj.iv.cv", "writing", "اكتب بالإنجليزي: تلات فورمات بدل واحد (أو واحد بدل تلاتة).",
    ["One form instead of three"], ["One form instead of three.", "three forms instead of one"],
    "instead of", "صح.", {"word-order": "one form instead of three."}, ["word-order"]),
  T("ci08.s8.a3", "transform", "obj.iv.cv", "writing", "حوّل للقبل/بعد: The refund was slow.",
    ["The refund went out in one day instead of four"],
    ["The refund went out in one day instead of four.", "the refund went out in a day instead of four days"],
    "قبل/بعد", "صح.", {"meaning": "لازم رقمين: واحد قبل وواحد بعد."}, ["meaning"]),
  B("ci08.s8.a4", "obj.iv.cv", "speaking", "رتّب الموافقة",
    ["my", "team", "lead", "agreed", "after", "she", "saw", "the", "numbers"],
    "my team lead agreed after she saw the numbers", "after + الجملة", "صح.",
    {"word-order": "my team lead agreed after she saw the numbers."}),
  P("ci08.s8.a5", "obj.iv.nouns", "grammar", "أي جملة مظبوطة؟",
    ["I tested it with four agents for two weeks.", "I tested it with four agent for two week.", "I tested it with the four agents for the two weeks."],
    "I tested it with four agents for two weeks.",
    "عدد + جمع", "صح.", {"plural": "agents وweeks بالجمع."})
 ]
}),

lesson({
 "id": "ci09", "week": 2, "day": 3, "family": "star",
 "title": "حكاية فشل من غير ما تخسر نفسك",
 "outcome": "تحكي غلطة عملتها، وتاخد المسؤولية، وتطلع منها بدرس واحد محدد",
 "objective": "تحكي فشل بشكل بيبني ثقة بدل ما يهدمها",
 "scene": "مقابلة داخلية، سؤال الفشل",
 "dialogue": [
  ("Tell me about a time you failed.", "احكيلي عن مرة فشلت فيها."),
  ("I missed a client deadline last year.", "فوّت ميعاد تسليم لعميل السنة اللي فاتت."),
  ("What happened?", "حصل إيه؟"),
  ("I told the client the work was finished when only half of it was tested.", "قولت للعميل الشغل خلص وانا لسه مختبرتش غير نصه."),
  ("And then?", "وبعدها؟"),
  ("I called him the same day, took the blame in the meeting, and we split the delivery in two.", "اتصلت بيه نفس اليوم، أخدت المسؤولية في الاجتماع، وقسّمنا التسليم على مرحلتين.")
 ],
 "situation_activities": [P("ci09.s2.a1", "obj.iv.star", "listening",
  "أي بداية لحكاية فشل بتشتغل؟",
  ["I missed a client deadline last year, and I told them a week late.",
   "I have never really failed, I am careful with my work.",
   "My failure is that I work too hard."],
  "I missed a client deadline last year, and I told them a week late.",
  "فشل محدد + قبول",
  "صح. الفشل المحدد هو اللي بيبني اللي بعده.",
  {"meaning": "«عمري ما فشلت» و«بشتغل زيادة» بيتقروا جواب محفوظ."})],
 "input_intro": "خمس جمل من حكاية فشل بتتحوّل لخبرة.",
 "items": [
  ("I missed a client deadline.", "فوّت ميعاد تسليم لعميل.", "missed a deadline"),
  ("I took the blame in the meeting.", "أخدت المسؤولية في الاجتماع.", "took the blame"),
  ("I called the client the same day.", "اتصلت بالعميل نفس اليوم.", "the same day"),
  ("We split the delivery into two parts.", "قسّمنا التسليم على مرحلتين.", "split"),
  ("I would tell the client about the risk two weeks earlier.", "كنت هقول للعميل على الخطر قبلها بأسبوعين.", "two weeks earlier")
 ],
 "notes": [
  {"id": "note.iv.fail", "title": "الفشل: غلطة محددة، مسؤولية، درس واحد",
   "rule": "حكاية الفشل بتنجح لما تكون غلطة واحدة واضحة، وانت بتاخد المسؤولية، وبتطلع منها بدرس واحد قابل للتطبيق. الدرس العام («هكون أدق») مش درس.",
   "pair": [{"en": "I would tell the client about the risk two weeks earlier.", "ar": "كنت هقول للعميل على الخطر قبلها بأسبوعين."},
            {"en": "I would work harder and check everything twice.", "ar": "كنت هشتغل أكتر وأراجع كل حاجة مرتين."}],
   "arabic": "الدرس تغيير في طريقة، مش وعد بجهد.",
   "error": "الغلط الشائع: فشل مش فشل («بشتغل زيادة») أو لوم العميل."},
  {"id": "note.iv.blame", "title": "المسؤولية مش اعتراف بالعجز",
   "rule": "«I took the blame» بتخلّي الحكاية عنك انت، وده اللي بيتقيّم. لوم المدير أو العميل بيحوّل الحكاية لشكوى.",
   "pair": [{"en": "I took the blame in the meeting.", "ar": "أخدت المسؤولية في الاجتماع."},
            {"en": "It was not my fault, the client was unreasonable.", "ar": "مش غلطي، العميل كان غير منطقي."}],
   "arabic": "المسؤولية بتكسب ثقة، والدفاع بيخسرها.",
   "error": "الغلط الشائع: حكاية فشل كلها لوم لحد تاني."}
 ],
 "guided": [
  B("ci09.s5.a1", "obj.iv.star", "speaking", "رتّب بداية الفشل",
    ["I", "missed", "a", "client", "deadline", "last", "year"], "I missed a client deadline last year",
    "missed + الحاجة + الوقت", "صح.", {"word-order": "I missed a client deadline last year."}),
  T("ci09.s5.a2", "type_sentence", "obj.iv.star", "writing", "اكتب بالإنجليزي: أخدت المسؤولية في الاجتماع.",
    ["I took the blame in the meeting"], ["I took the blame in the meeting.", "i took responsibility in the meeting"],
    "took the blame", "صح.", {"verb-form": "took = الماضي."}, ["verb-form"]),
  P("ci09.s5.a3", "obj.iv.result", "speaking", "أي درس قابل للتطبيق؟",
    ["I would tell the client about the risk two weeks earlier.",
     "I would be more careful next time.",
     "Nothing, the client was wrong."],
    "I would tell the client about the risk two weeks earlier.",
    "درس بتوقيت وفعل", "صح.", {"meaning": "«هكون حريص» وعد، و«العميل غلط» مش درس."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("ci09.s6.a1", "type_sentence", "obj.iv.star", "writing", "اكتب بالإنجليزي: اتصلت بالعميل نفس اليوم.",
    ["I called the client the same day"], ["I called the client the same day.", "i called the customer the same day"],
    "the same day", "صح.", {"word-order": "I called the client the same day."}, ["word-order"]),
  T("ci09.s6.a2", "type_sentence", "obj.iv.result", "writing", "اكتب بالإنجليزي: قسّمنا التسليم على مرحلتين.",
    ["We split the delivery into two parts"], ["We split the delivery into two parts.", "we split the delivery in two"],
    "split … into", "صح.", {"word-form": "split (ماضي زي الحاضر)."}, ["verb-form"])
 ],
 "write": {
  "prompt": "اكتب 60-100 كلمة: حكاية فشل واحدة. الغلطة، اللي عملته بعدها، النتيجة، والدرس اللي هتطبقه.",
  "model": "I missed a client deadline last year. I told the client the work was finished when only half of it was tested. I called him the same day and took the blame in the meeting, and we split the delivery into two parts. In the end we delivered two weeks late but he stayed. What I would do differently is tell the client about the risk as soon as I saw it.",
  "rubric": {"objectiveId": "obj.iv.star", "minWords": 60, "maxWords": 100,
    "requiredPhrases": ["i"],
    "linkers": ["and", "then", "in the end", "because", "as soon as"],
    "structures": [{"re": "\\b(i (missed|told|called|took|split))\\b", "label": "أفعال الماضي"},
                   {"re": "\\b(i would|what i would do)\\b", "label": "الدرس"}]},
  "checklist": ["غلطة واحدة محددة", "أخدت المسؤولية", "قلت النتيجة", "درس واحد بتوقيت"]
 },
 "mastery": [
  P("ci09.s8.a1", "obj.iv.star", "speaking", "أي حكاية فشل بتكسب ثقة؟",
    ["I told the client the work was done when it was not, and I called him the same day.",
     "I once forgot a meeting, but it was not important.",
     "My team failed because the manager was bad."],
    "I told the client the work was done when it was not, and I called him the same day.",
    "غلطة + فعل بعدها", "صح.", {"meaning": "التاني فشل صغير ومش مقنع، والتالت لوم."}),
  T("ci09.s8.a2", "type_sentence", "obj.iv.star", "writing", "اكتب بالإنجليزي: وريت العميل الخطر بدري.",
    ["I told the client about the risk early"], ["I told the client about the risk early.", "i told the client about the risk earlier"],
    "told + about", "صح.", {"verb-form": "told."}, ["verb-form"]),
  T("ci09.s8.a3", "transform", "obj.iv.result", "writing", "حوّل للدرس: I did not tell the client early.",
    ["I would tell the client earlier"], ["I would tell the client earlier.", "i would tell the client about the risk earlier"],
    "I would + الفعل", "صح.", {"verb-form": "I would tell."}, ["verb-form"]),
  B("ci09.s8.a4", "obj.iv.star", "speaking", "رتّب المسؤولية",
    ["I", "took", "the", "blame", "in", "the", "meeting"], "I took the blame in the meeting",
    "took the blame", "صح.", {"word-order": "I took the blame in the meeting."}),
  P("ci09.s8.a5", "obj.iv.result", "speaking", "«وإيه اللي اتعلمته؟» — أي رد؟",
    ["I learned to say the real status early, even when it is bad news.",
     "I learned that clients are difficult.",
     "I learned nothing, it was a normal mistake."],
    "I learned to say the real status early, even when it is bad news.",
    "درس في سلوك", "صح.", {"meaning": "التاني والتالت مش دروس."})
 ]
}),
]

LESSONS += [
lesson({
 "id": "ci10", "week": 2, "day": 4, "family": "role",
 "title": "«إنت عرفت منين إنه اتحسن؟» — الأرقام تحت السؤال",
 "outcome": "تدافع عن رقم في الـ CV: مين قاسه، وإزاي، وفي أي فترة",
 "objective": "تشرح رقم شغل بمصدره وفترته، من غير ما تبالغ",
 "scene": "مقابلة، والمسؤول بيسأل عن رقم في الـ CV",
 "dialogue": [
  ("You say you cut handling time by two minutes. How do you know?", "بتقول إنك قللت وقت المكالمة دقيقتين. عرفت منين؟"),
  ("The system report, every week for three months.", "تقرير السيستم، كل أسبوع لمدة 3 شهور."),
  ("Was it your change, or the volume?", "كان تغييرك انت، ولا حجم الشغل؟"),
  ("The volume was the same. What changed was the script we used for billing calls.", "حجم الشغل زي ما هو. اللي اتغير السكربت اللي استخدمناه لمكالمات الفواتير."),
  ("Who else was involved?", "مين تاني كان معاك؟"),
  ("Two agents helped me test it. I did not do it alone.", "اتنين ساعدوني في التجربة. معملتهاش لوحدي.")
 ],
 "situation_activities": [P("ci10.s2.a1", "obj.iv.numbers", "listening",
  "«عرفت منين؟» — أي رد بيثبت الرقم؟",
  ["The system report, every week for three months.", "Everyone told me it got faster.", "I felt it was better."],
  "The system report, every week for three months.",
  "مصدر + فترة", "صح. الرقم من غير مصدر بيتحول لمبالغة.",
  {"meaning": "الإحساس وكلام الناس مش قياس."})],
 "input_intro": "خمس جمل بتدافع عن رقم.",
 "items": [
  ("The system report, every week for three months.", "تقرير السيستم، كل أسبوع 3 شهور.", "the system report"),
  ("The volume was the same.", "حجم الشغل زي ما هو.", "the volume was the same"),
  ("What changed was the script.", "اللي اتغير كان السكربت.", "what changed was"),
  ("Two agents helped me test it.", "اتنين ساعدوني في التجربة.", "helped me test it"),
  ("I did not do it alone.", "معملتهاش لوحدي.", "not alone")
 ],
 "notes": [
  {"id": "note.iv.source", "title": "كل رقم محتاج مصدر وفترة",
   "rule": "رقم من غير مصدر بيتحول لمبالغة. «The system report, every week for three months» بيخلي الرقم حقيقي في دماغ اللي بيسمع.",
   "pair": [{"en": "The system report, every week for three months.", "ar": "تقرير السيستم، كل أسبوع 3 شهور."},
            {"en": "I think it got much faster.", "ar": "أظن إنه بقى أسرع بكتير."}],
   "arabic": "المصدر بيسند الرقم.",
   "error": "الغلط الشائع: رقم كبير من غير أي مصدر."},
  {"id": "note.iv.credit", "title": "شارك الفريق من غير ما تشيل اسمك",
   "rule": "«Two agents helped me test it» بتوريك إنك بتشتغل مع ناس. بس متقولش «كلنا عملناه» لأن كده اسمك بيختفي. الصيغة: أنا عملت كذا، وفريق ساعدني في كذا.",
   "pair": [{"en": "Two agents helped me test it. I wrote the script.", "ar": "اتنين ساعدوني في التجربة. أنا كتبت السكربت."},
            {"en": "We all did it together.", "ar": "كلنا عملناه مع بعض."}],
   "arabic": "اسمك في الجملة، والفريق معاك.",
   "error": "الغلط الشائع: «we did it» طول الوقت، فمحدش يعرف انت عملت إيه."}
 ],
 "guided": [
  T("ci10.s5.a1", "type_sentence", "obj.iv.numbers", "writing", "اكتب بالإنجليزي: الرقم من تقرير السيستم.",
    ["The number comes from the system report"], ["The number comes from the system report.", "the figure is from the system report"],
    "comes from", "صح.", {"word-order": "The number comes from the system report."}, ["word-order"]),
  B("ci10.s5.a2", "obj.iv.role", "speaking", "رتّب جملة التغيير",
    ["what", "changed", "was", "the", "script", "we", "used"], "what changed was the script we used",
    "What changed was…", "صح.", {"word-order": "What changed was the script we used."}),
  P("ci10.s5.a3", "obj.iv.role", "speaking", "«كان تغييرك ولا حجم الشغل؟» — أي رد؟",
    ["The volume was the same. What changed was the script.", "I think it was my change.", "Both, probably."],
    "The volume was the same. What changed was the script.",
    "عزل السبب", "صح.", {"meaning": "«أظن» و«يمكن» بتخلي الرقم مش مسؤول."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("ci10.s6.a1", "type_sentence", "obj.iv.numbers", "writing", "اكتب بالإنجليزي: حجم الشغل كان زي ما هو.",
    ["The volume was the same"], ["The volume was the same.", "the call volume was the same"],
    "the same", "صح.", {"verb-form": "was the same."}, ["verb-form"]),
  T("ci10.s6.a2", "type_sentence", "obj.iv.role", "writing", "اكتب بالإنجليزي: اتنين ساعدوني.",
    ["Two agents helped me"], ["Two agents helped me.", "two colleagues helped me"],
    "helped me", "صح.", {"verb-form": "helped."}, ["verb-form"])
 ],
 "write": {
  "prompt": "اكتب 40-80 كلمة: رقم من شغلك، ومصدره، وفترته، واللي اتغير بالظبط، ومين ساعدك.",
  "model": "On my queue we cut handling time from seven minutes to five. The number comes from the system report, every week for three months. The volume was the same; what changed was the billing script, which I rewrote with two agents who helped me test it.",
  "rubric": {"objectiveId": "obj.iv.numbers", "minWords": 40, "maxWords": 80,
    "requiredPhrases": ["the"],
    "linkers": ["and", "because", "which", "so"],
    "structures": [{"re": "\\b(from \\w+ to \\w+|cut|reduced|went down)\\b", "label": "قبل/بعد"},
                   {"re": "\\b(report|system|week|month|same)\\b", "label": "مصدر"}]},
  "checklist": ["رقم قبل ورقم بعد", "المصدر", "الفترة", "مين شارك"]
 },
 "mastery": [
  P("ci10.s8.a1", "obj.iv.numbers", "speaking", "أي إجابة بتخلي الرقم مصدّق؟",
    ["It comes from the weekly system report over three months.", "I am sure it was about two minutes.", "My manager told me it was better."],
    "It comes from the weekly system report over three months.",
    "مصدر + فترة", "صح.", {"meaning": "«أظن» وكلام المدير مش قياس."}),
  T("ci10.s8.a2", "type_sentence", "obj.iv.numbers", "writing", "اكتب بالإنجليزي: الرقم من التقرير الأسبوعي.",
    ["The number comes from the weekly report"], ["The number comes from the weekly report.", "the figure comes from the weekly report"],
    "comes from", "صح.", {"verb-form": "comes from."}, ["verb-form"]),
  T("ci10.s8.a3", "transform", "obj.iv.role", "writing", "حوّل للصيغة اللي بتعزل السبب: I changed the script.",
    ["What changed was the script"], ["What changed was the script.", "what changed was the billing script"],
    "What changed was…", "صح.", {"word-order": "What changed was the script."}, ["word-order"]),
  B("ci10.s8.a4", "obj.iv.role", "speaking", "رتّب الجملة",
    ["two", "agents", "helped", "me", "test", "it"], "two agents helped me test it",
    "helped me + الفعل", "صح.", {"word-order": "two agents helped me test it."}),
  P("ci10.s8.a5", "obj.iv.numbers", "speaking", "المسؤول قال «الرقم ده كبير». أي رد أحسن؟",
    ["That is fair. It is the queue average, not my own number.", "No, it is correct.", "Maybe I remember it wrong."],
    "That is fair. It is the queue average, not my own number.",
    "قبول + توضيح", "صح.", {"meaning": "الدفاع أو التراجع بيضيّعوا الرقم."})
 ]
}),

lesson({
 "id": "ci11", "week": 2, "day": 5, "family": "close",
 "title": "لما العرض يبقى أقل من اللي طلبته",
 "outcome": "ترد على عرض أقل من غير ما تقفل الباب، وتطلب حاجة تانية بدل الفلوس",
 "objective": "تفاوض على عرض أقل بثلاث حركات: وضّح، اطلب بديل، اقفل بموعد",
 "scene": "مكالمة عرض عمل، الرقم أقل من اللي طلبته",
 "dialogue": [
  ("We can offer thirteen, not fifteen.", "نقدر نعرض 13، مش 15."),
  ("Thank you. Is there a night allowance on top of that?", "شكراً. فيه بدل ليل فوق ده؟"),
  ("Yes, about eight hundred.", "أيوه، حوالي 800."),
  ("So the total is close to fourteen. Can we review it after the probation?", "يبقى الإجمالي قريب من 14. ممكن نراجعه بعد فترة التجربة؟"),
  ("We review salaries at six months.", "بنراجع الرواتب بعد 6 شهور."),
  ("Then I am happy to accept, and I would like that in writing.", "يبقى أنا موافق، وحابب ده يكون مكتوب.")
 ],
 "situation_activities": [P("ci11.s2.a1", "obj.iv.close", "listening",
  "العرض 13 وانت طالب 15. أي رد بيسيب الباب مفتوح؟",
  ["Is there a night allowance on top of that?", "That is too low, I cannot accept.", "Okay, thirteen is fine."],
  "Is there a night allowance on top of that?",
  "سؤال بيوسّع الرقم قبل القرار",
  "صح. البدل والحوافز جزء من الرقم، ومحدش قالك عليه.",
  {"meaning": "«مرفوض» بيقفل، و«ماشي» بيبيع من غير ما تسأل."})],
 "input_intro": "خمس جمل من تفاوض على عرض.",
 "items": [
  ("Is there a night allowance on top of that?", "فيه بدل ليل فوق ده؟", "on top of that"),
  ("Can we review it after the probation?", "ممكن نراجعه بعد فترة التجربة؟", "review it"),
  ("I would like that in writing.", "حابب ده يكون مكتوب.", "in writing"),
  ("The total is close to fourteen.", "الإجمالي قريب من 14.", "the total"),
  ("I am happy to accept.", "أنا موافق.", "happy to accept")
 ],
 "notes": [
  {"id": "note.iv.total", "title": "الرقم مش الراتب: بدلات وحوافز",
   "rule": "العرض بيتقيّم بالإجمالي: راتب + بدل ليل + مواصلات + تأمين. اسأل عن البدلات قبل ما تقرر، لأنها بتغيّر الرقم من غير ما تتفاوض.",
   "pair": [{"en": "Is there a night allowance on top of that?", "ar": "فيه بدل ليل فوق ده؟"},
            {"en": "That is too low.", "ar": "ده قليل."}],
   "arabic": "اسأل عن البدل قبل ما ترفض.",
   "error": "الغلط الشائع: مقارنة الراتب الأساسي بس، ونسيان البدلات."},
  {"id": "note.iv.writing", "title": "in writing: اللي مش مكتوب مش اتفاق",
   "rule": "«I would like that in writing» جملة محترمة بتحمي الرقم اللي اتفقتوا عليه. في الشغل المصري ده مش وقاحة، ده احتراف.",
   "pair": [{"en": "I would like that in writing.", "ar": "حابب ده يكون مكتوب."},
            {"en": "Send me the offer and I will sign.", "ar": "ابعتلي العرض وأنا هوقع."}],
   "arabic": "الكتابة بتحمي الطرفين.",
   "error": "الغلط الشائع: الاتفاق على رقم في مكالمة من غير ورق."}
 ],
 "guided": [
  T("ci11.s5.a1", "type_sentence", "obj.iv.close", "writing", "اكتب بالإنجليزي: فيه بدل ليل فوق ده؟",
    ["Is there a night allowance on top of that"],
    ["Is there a night allowance on top of that?", "is there a night shift allowance on top of that"],
    "on top of that", "صح.", {"word-order": "Is there … on top of that?"}, ["word-order"]),
  B("ci11.s5.a2", "obj.iv.polite", "speaking", "رتّب الطلب المؤدب",
    ["can", "we", "review", "it", "after", "the", "probation"], "can we review it after the probation",
    "Can we…", "صح.", {"word-order": "Can we review it after the probation?"}),
  P("ci11.s5.a3", "obj.iv.close", "speaking", "أي جملة بتقفل الاتفاق؟",
    ["I am happy to accept, and I would like that in writing.", "I will think about it.", "Send me anything."],
    "I am happy to accept, and I would like that in writing.",
    "قبول + شرط واضح", "صح.", {"meaning": "«هفكر» بتسيب العرض في الهوا."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("ci11.s6.a1", "type_sentence", "obj.iv.close", "writing", "اكتب بالإنجليزي: أنا موافق.",
    ["I am happy to accept"], ["I am happy to accept.", "i am happy to accept the offer"],
    "happy to accept", "صح.", {"verb-form": "I am happy to…"}, ["verb-form"]),
  T("ci11.s6.a2", "type_sentence", "obj.iv.polite", "writing", "اكتب بالإنجليزي: حابب ده يكون مكتوب.",
    ["I would like that in writing"], ["I would like that in writing.", "i would like it in writing"],
    "I would like…", "صح.", {"word-order": "I would like that in writing."}, ["word-order"])
 ],
 "write": {
  "prompt": "اكتب 40-80 كلمة: عرض أقل من اللي طلبته. اسأل عن البدلات، اطلب مراجعة بموعد، واقفل بشرط مكتوب.",
  "model": "Thank you for the offer. Is there a night allowance on top of the thirteen? If the total is close to fourteen, can we review it after the probation? I am happy to accept at that point, and I would like the review date in writing.",
  "rubric": {"objectiveId": "obj.iv.close", "minWords": 40, "maxWords": 80,
    "requiredPhrases": ["?"],
    "linkers": ["and", "if", "so", "then"],
    "structures": [{"re": "\\b(can we|is there|i would like)\\b", "label": "طلب مؤدب"},
                   {"re": "\\b\\d+|thirteen|fourteen|fifteen\\b", "label": "رقم"}]},
  "checklist": ["سألت عن البدلات", "طلبت مراجعة بموعد", "قلت شرط مكتوب", "من غير تهديد ولا رفض فوري"]
 },
 "mastery": [
  P("ci11.s8.a1", "obj.iv.close", "speaking", "العرض 13 وطلبك 15. أي رد أحسن؟",
    ["Is there a night allowance on top of that?", "That is too low.", "Okay, I accept."],
    "Is there a night allowance on top of that?",
    "اسأل قبل ما تقرر", "صح.", {"meaning": "الرفض بيقفل، والقبول الفوري بيبيع."}),
  T("ci11.s8.a2", "type_sentence", "obj.iv.polite", "writing", "اكتب بالإنجليزي: ممكن نراجع الراتب بعد 6 شهور؟",
    ["Can we review the salary after six months"],
    ["Can we review the salary after six months?", "could we review the salary after 6 months"],
    "Can we…", "صح.", {"word-order": "Can we review the salary after six months?"}, ["word-order"]),
  T("ci11.s8.a3", "transform", "obj.iv.polite", "grammar", "حوّل لطلب مؤدب: Send me the offer.",
    ["Can you send me the offer"], ["Can you send me the offer?", "could you send me the offer"],
    "Send → Can you send", "صح.", {"word-order": "Can you send me the offer?"}, ["word-order"]),
  B("ci11.s8.a4", "obj.iv.close", "speaking", "رتّب الإقفال",
    ["I", "would", "like", "that", "in", "writing"], "I would like that in writing",
    "in writing", "صح.", {"word-order": "I would like that in writing."}),
  P("ci11.s8.a5", "obj.iv.polite", "speaking", "أي جملة بتحافظ على العلاقة؟",
    ["Thank you for the offer. Can we review the date?", "That is not what I asked for.", "You said fifteen before."],
    "Thank you for the offer. Can we review the date?",
    "شكر + سؤال", "صح.", {"meaning": "التاني والتالت بيتقروا هجوم."})
 ]
}),

lesson({
 "id": "ci12", "week": 2, "day": 6, "family": "repair",
 "title": "صلّح رقم قلته غلط",
 "outcome": "تصلّح معلومة قلتها غلط في المكالمة من غير ما تفقد الثقة",
 "objective": "تصلّح رقم أو معلومة في نص الكلام بجملة واحدة",
 "scene": "مكالمة، وانت لسه قايل رقم غلط",
 "dialogue": [
  ("So you handled sixty calls a day?", "يعني كنت بتشتغل 60 مكالمة في اليوم؟"),
  ("Sorry, let me correct that. It was forty, not sixty.", "معلش، خليني أصحح. كان 40، مش 60."),
  ("That is a big difference.", "ده فرق كبير."),
  ("It is. Forty a day, and sixty on the Monday shift.", "أيوه. 40 في اليوم، و60 في شيفت الاتنين."),
  ("Okay, that makes sense.", "تمام، ده منطقي.")
 ],
 "situation_activities": [P("ci12.s2.a1", "obj.iv.repair", "listening",
  "قلت 60 وانت كنت بتشتغل 40. تعمل إيه؟",
  ["Sorry, let me correct that. It was forty, not sixty.", "No, sixty is right.", "It does not matter."],
  "Sorry, let me correct that. It was forty, not sixty.",
  "تصحيح في سطر واحد",
  "صح. التصحيح السريع بيبني ثقة أكتر من رقم مثالي.",
  {"meaning": "السكوت أو التبرير بيخلّي الرقم الغلط يفضل في دماغ المسؤول."})],
 "input_intro": "أربع جمل لتصحيح معلومة.",
 "items": [
  ("Sorry, let me correct that.", "معلش، خليني أصحح.", "let me correct that"),
  ("It was forty, not sixty.", "كان 40، مش 60.", "not sixty"),
  ("Forty a day, and sixty on Mondays.", "40 في اليوم، و60 يوم الاتنين.", "on mondays"),
  ("That is a big difference, you are right.", "ده فرق كبير، معاك حق.", "you are right")
 ],
 "notes": [
  {"id": "note.iv.correct", "title": "التصحيح في سطر واحد",
   "rule": "«Sorry, let me correct that» + الرقم الصح. مفيش تبرير ومفيش قصة. التصحيح السريع بيقرأ دقة، والتبرير بيقرأ ارتباك.",
   "pair": [{"en": "Sorry, let me correct that. It was forty, not sixty.", "ar": "معلش، خليني أصحح. كان 40، مش 60."},
            {"en": "Actually I meant something else, because the system...", "ar": "في الحقيقة كنت أقصد حاجة تانية، عشان السيستم..."}],
   "arabic": "جملة تصحيح واحدة وبعدها الرقم الصح.",
   "error": "الغلط الشائع: تبرير طويل بعد الغلطة."},
  {"id": "note.iv.detail", "title": "بعد التصحيح، اده تفصيل يفسّر الفرق",
   "rule": "لو الفرق كبير، اشرحه في نص جملة: «forty a day, and sixty on Mondays». ده بيخلي الرقم الجديد مصدّق.",
   "pair": [{"en": "Forty a day, and sixty on the Monday shift.", "ar": "40 في اليوم، و60 في شيفت الاتنين."},
            {"en": "It depends on the day.", "ar": "بيختلف حسب اليوم."}],
   "arabic": "التفصيل بيسند التصحيح.",
   "error": "الغلط الشائع: تصحيح من غير تفسير، فيفضل الشك."}
 ],
 "guided": [
  B("ci12.s5.a1", "obj.iv.repair", "speaking", "رتّب جملة التصحيح",
    ["Sorry", "let", "me", "correct", "that", "it", "was", "forty"], "Sorry let me correct that it was forty",
    "Sorry, let me correct that…", "صح.", {"word-order": "Sorry, let me correct that. It was forty."}),
  T("ci12.s5.a2", "type_sentence", "obj.iv.repair", "writing", "اكتب بالإنجليزي: كان 40، مش 60.",
    ["It was forty, not sixty"], ["It was forty, not sixty.", "it was 40 not 60"],
    "not + الرقم الصح", "صح.", {"word-order": "It was forty, not sixty."}, ["word-order"]),
  P("ci12.s5.a3", "obj.iv.gap", "speaking", "بعد التصحيح، أي جملة بتقفل الموضوع؟",
    ["Forty a day, and sixty on the Monday shift.", "I am sorry, I am not good with numbers.", "Forget what I said."],
    "Forty a day, and sixty on the Monday shift.",
    "تفصيل يفسّر", "صح.", {"meaning": "الاعتذار عن نفسك بيسيب الشك، و«انسى اللي قلته» بيضيّع المعلومة."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("ci12.s6.a1", "type_sentence", "obj.iv.repair", "writing", "اكتب بالإنجليزي: خليني أصحح.",
    ["Let me correct that"], ["Let me correct that.", "let me correct myself"],
    "Let me correct that.", "صح.", {"vocabulary": "correct = يصحح."}, ["vocabulary"]),
  T("ci12.s6.a2", "type_sentence", "obj.iv.repair", "writing", "اكتب بالإنجليزي: معاك حق، ده فرق كبير.",
    ["You are right, that is a big difference"],
    ["You are right, that is a big difference.", "you are right that is a big difference"],
    "You are right", "صح.", {"word-order": "You are right, that is a big difference."}, ["word-order"])
 ],
 "write": {
  "prompt": "اكتب 30-60 كلمة: رقم قلته غلط، إزاي صححته، والتفصيل اللي فسّر الفرق.",
  "model": "I said sixty calls a day, and that was wrong. Sorry, let me correct that: it was forty a day, and sixty on the Monday shift. You are right that it is a big difference, so I wanted to fix it before we moved on.",
  "rubric": {"objectiveId": "obj.iv.repair", "minWords": 30, "maxWords": 60,
    "requiredPhrases": ["let me correct"],
    "linkers": ["and", "so", "but"],
    "structures": [{"re": "\\b(let me correct|i said .* wrong|not \\w+)\\b", "label": "تصحيح"},
                   {"re": "\\b\\d+\\b", "label": "رقم"}]},
  "checklist": ["التصحيح في سطر", "الرقم الصح", "تفصيل يفسّر الفرق", "من غير تبرير طويل"]
 },
 "mastery": [
  P("ci12.s8.a1", "obj.iv.repair", "speaking", "أي تصحيح أحسن؟",
    ["Sorry, let me correct that. It was forty, not sixty.", "No, I said forty, you heard wrong.", "It is not important."],
    "Sorry, let me correct that. It was forty, not sixty.",
    "تصحيح + رقم", "صح.", {"meaning": "لوم اللي بيسمع أو التقليل بيكسروا الثقة."}),
  T("ci12.s8.a2", "type_sentence", "obj.iv.repair", "writing", "اكتب بالإنجليزي: كان 30، مش 40.",
    ["It was thirty, not forty"], ["It was thirty, not forty.", "it was 30 not 40"],
    "not + الرقم الصح", "صح.", {"word-order": "It was thirty, not forty."}, ["word-order"]),
  T("ci12.s8.a3", "transform", "obj.iv.gap", "writing", "حوّل للتصحيح المؤدب: I said the wrong number.",
    ["Sorry, let me correct that, I said the wrong number"],
    ["Sorry, let me correct that, I said the wrong number.", "i said the wrong number let me correct that"],
    "Sorry + let me correct", "صح.", {"meaning": "الاعتذار القصير + التصحيح."}, ["meaning"]),
  B("ci12.s8.a4", "obj.iv.repair", "speaking", "رتّب التفصيل",
    ["forty", "a", "day", "and", "sixty", "on", "mondays"], "forty a day and sixty on mondays",
    "a day / on Mondays", "صح.", {"word-order": "forty a day and sixty on Mondays."}),
  P("ci12.s8.a5", "obj.iv.gap", "speaking", "المسؤول قال «ده فرق كبير». أي رد؟",
    ["You are right. It is forty a day, and sixty on the Monday shift.", "I am not good with numbers.", "It is close enough."],
    "You are right. It is forty a day, and sixty on the Monday shift.",
    "قبول + تفسير", "صح.", {"meaning": "«قريب كفاية» بتضيّع المصداقية."})
 ]
}),
]

LESSONS += [
lesson({
 "id": "ci13", "week": 3, "day": 1, "family": "role",
 "title": "مكالمة الفرصة الأولى: 12 دقيقة بسكربت",
 "outcome": "تعدّي مكالمة الفرصة الأولى: تعريف، أسئلة بسكربت، وقراءة بياناتك عليهم صح",
 "objective": "تعدّي مكالمة فرصة أولى منظمة من غير ما تضيّع معلومة",
 "scene": "مكالمة فرصة أولى في بي بي أو، والأسئلة بسكربت",
 "dialogue": [
  ("I will ask five questions and write the answers. Ready?", "هسأل خمس أسئلة وأكتب الإجابات. جاهز؟"),
  ("Ready.", "جاهز."),
  ("Can you confirm your full name and your area?", "تقدر تأكد اسمك الكامل ومنطقتك؟"),
  ("Ahmed Mostafa, El Hadara, Alexandria.", "أحمد مصطفى، الحضرة، إسكندرية."),
  ("Let me read that back: El Hadara, A-L-E-X-A-N-D-R-I-A.", "خليني أقرا عليك: الحضرة، إسكندرية."),
  ("That is correct.", "صح.")
 ],
 "situation_activities": [P("ci13.s2.a1", "obj.iv.numbers", "listening",
  "المسؤول بيقرا بياناتك عليه. تعمل إيه؟",
  ["I listen to the whole line, then say «that is correct» or correct the part that is wrong.",
   "I say yes before he finishes.",
   "I spell everything again from the start."],
  "I listen to the whole line, then say «that is correct» or correct the part that is wrong.",
  "اسمع للآخر، وبعدها أكد أو صحح",
  "صح. التأكيد قبل ما يخلّص بيضيّع غلطة في البيانات.",
  {"meaning": "«أيوه» بسرعة بتحوّل القراءة لإجراء شكلي، وده اللي بيعمل مشاكل في العقد بعدين."})],
 "input_intro": "خمس جمل من مكالمة فرصة أولى.",
 "items": [
  ("Can you confirm your full name and your area?", "تقدر تأكد اسمك الكامل ومنطقتك؟", "confirm"),
  ("Let me read that back.", "خليني أقرا عليك.", "read that back"),
  ("That is correct.", "ده صح.", "that is correct"),
  ("Sorry, the second part is wrong.", "معلش، الجزء التاني غلط.", "the second part is wrong"),
  ("I am available from the first of next month.", "أنا متاح من أول الشهر الجاي.", "available from")
 ],
 "notes": [
  {"id": "note.iv.confirm", "title": "confirm وread back: إجراء مش مجاملة",
   "rule": "المسؤول بيكتب اللي بتقوله. لو قال «let me read that back»، اسمع للآخر وبعدها «that is correct» أو صحّح الجزء الغلط بس.",
   "pair": [{"en": "That is correct.", "ar": "ده صح."},
            {"en": "Sorry, the second part is wrong: it is Hadara, not Hadayek.", "ar": "معلش، الجزء التاني غلط: الحضرة، مش الحدائق."}],
   "arabic": "زي ما بتأكد عنوان في طلب.",
   "error": "الغلط الشائع: «أيوه» قبل ما يخلّص، فتعدّي غلطة."},
  {"id": "note.iv.spell", "title": "الاسم والإيميل بيتّهجوا بالحرف الأول من كلمة",
   "rule": "لو قالك «can you spell that»، اتهجى بالكلمات: M for Mike, O for Oscar. الإيميل كمان: dot، underscore، at.",
   "pair": [{"en": "M for Mike, O for Oscar, S for Sierra.", "ar": "M لـ Mike، O لـ Oscar، S لـ Sierra."},
            {"en": "Ahmed dot mostafa at gmail dot com.", "ar": "ahmed.mostafa@gmail.com"}],
   "arabic": "الحرف لوحده بيتلخبط، والكلمة بتوضحه.",
   "error": "الغلط الشائع: تقول الحروف بسرعة من غير كلمات."}
 ],
 "guided": [
  T("ci13.s5.a1", "type_sentence", "obj.iv.numbers", "writing", "اكتب بالإنجليزي: خليني أقرا عليك البيانات.",
    ["Let me read that back"], ["Let me read that back.", "let me read the details back"],
    "read back", "صح.", {"word-order": "Let me read that back."}, ["word-order"]),
  B("ci13.s5.a2", "obj.iv.numbers", "speaking", "رتّب التأكيد",
    ["that", "is", "correct", "the", "area", "is", "right"], "that is correct the area is right",
    "that is correct", "صح.", {"word-order": "That is correct, the area is right."}),
  P("ci13.s5.a3", "obj.iv.numbers", "listening", "إزاي تتهجى الاسم في مكالمة؟",
    ["M for Mike, O for Oscar, S for Sierra.", "M, O, S.", "Em, oh, ess."],
    "M for Mike, O for Oscar, S for Sierra.",
    "حرف + كلمة", "صح.", {"meaning": "الحروف لوحدها بتتلخبط على الخط."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("ci13.s6.a1", "type_sentence", "obj.iv.numbers", "writing", "اكتب بالإنجليزي: أنا متاح من أول الشهر الجاي.",
    ["I am available from the first of next month"],
    ["I am available from the first of next month.", "i am available from the 1st of next month"],
    "available from", "صح.", {"word-order": "I am available from…"}, ["word-order"]),
  T("ci13.s6.a2", "type_sentence", "obj.iv.numbers", "writing", "اكتب بالإنجليزي: الجزء التاني غلط.",
    ["The second part is wrong"], ["The second part is wrong.", "the second part is not correct"],
    "the second part", "صح.", {"word-order": "The second part is wrong."}, ["word-order"])
 ],
 "write": {
  "prompt": "اكتب 40-70 كلمة: ردك على مكالمة فرصة أولى. أكد بياناتك، اتهجى اسمك، قول توفرك، واسأل سؤال واحد عن الخطوة الجاية.",
  "model": "Yes, I can confirm. My full name is Ahmed Mostafa, A for Alpha, and my area is El Hadara, Alexandria. That is correct. I am available from the first of next month. Can I ask what the next step is and when you will call?",
  "rubric": {"objectiveId": "obj.iv.role", "minWords": 40, "maxWords": 70,
    "requiredPhrases": ["?"],
    "linkers": ["and", "then", "so"],
    "structures": [{"re": "\\b(for [A-Z]|spell|confirm|available)\\b", "label": "تأكيد وتهجئة"},
                   {"re": "\\b(next step|when|time|month)\\b", "label": "سؤال عن الخطوة"}]},
  "checklist": ["أكدت الاسم والمنطقة", "تهجيت", "قلت توفرك", "سألت عن الخطوة الجاية"]
 },
 "mastery": [
  P("ci13.s8.a1", "obj.iv.numbers", "listening", "المسؤول قرا عنوانك غلط. أي رد؟",
    ["Sorry, the second part is wrong: it is Hadara, not Hadayek.", "Yes, correct.", "You wrote it wrong."],
    "Sorry, the second part is wrong: it is Hadara, not Hadayek.",
    "تصحيح الجزء الغلط", "صح.", {"meaning": "«أيوه» بتعدّي الغلطة، ولومه بيوقف التعاون."}),
  T("ci13.s8.a2", "type_sentence", "obj.iv.numbers", "writing", "اكتب بالإنجليزي: خليني أقرا الإيميل عليك.",
    ["Let me read the email back to you"], ["Let me read the email back to you.", "let me read the email back"],
    "read … back to you", "صح.", {"word-order": "Let me read the email back to you."}, ["word-order"]),
  T("ci13.s8.a3", "transform", "obj.iv.role", "writing", "حوّل لسؤال مؤدب: Tell me the next step.",
    ["Can you tell me the next step"], ["Can you tell me the next step?", "could you tell me the next step"],
    "Can you tell me…", "صح.", {"word-order": "Can you tell me the next step?"}, ["word-order"]),
  B("ci13.s8.a4", "obj.iv.numbers", "speaking", "رتّب التهجئة",
    ["A", "for", "Alpha", "H", "for", "Hotel"], "A for Alpha H for Hotel",
    "حرف + كلمة", "صح.", {"word-order": "A for Alpha, H for Hotel."}),
  P("ci13.s8.a5", "obj.iv.role", "speaking", "آخر سؤال في المكالمة. أي سؤال أحسن؟",
    ["What is the next step, and when will you call?", "Did I pass?", "How much is the salary?"],
    "What is the next step, and when will you call?",
    "سؤال عن الإجراء", "صح.", {"meaning": "«عدّيت؟» بيحط المسؤول في موقف محرج، والراتب مكانه مكالمة تانية."})
 ]
}),

lesson({
 "id": "ci14", "week": 3, "day": 2, "family": "role",
 "title": "تفهم اللي بيتقال بسرعة طبيعية وبأكسنت مختلف",
 "outcome": "تفهم أسئلة مقابلة بأكسنتات مختلفة وبسرعة طبيعية، وتلتقط التفاصيل (رقم، وقت، اسم)",
 "objective": "تفهم كلام مقابلة حقيقي بسرعة طبيعية، مش كلام مسجّل واضح",
 "scene": "تلات مكالمات بأكسنتات مختلفة",
 "dialogue": [
  ("So where d'you see yourself in a couple years?", "فين شايف نفسك بعد سنتين؟ (أكسنت بريطاني)"),
  ("On the same account, as a senior agent.", "على نفس الحساب، كأجنت سينيور."),
  ("And you're okay with the rota, yeah? Nights and weekends.", "ومعاك الجدول، أيوه؟ ليالي وآخر الأسبوع. (أكسنت بريطاني)"),
  ("Yes, I am fine with nights. I need the rota two weeks early.", "أيوه، الليالي تمام. محتاج الجدول قبلها بأسبوعين."),
  ("Okay. One last thing, what's your notice period?", "تمام. آخر حاجة، فترة إخطارك قد إيه؟"),
  ("One month.", "شهر.")
 ],
 "situation_activities": [P("ci14.s2.a1", "obj.iv.listen", "listening",
  "المتصل قال «d'you see yourself». يعني إيه؟",
  ["Where do you see yourself", "Do you see yourself", "What do you see yourself"],
  "Where do you see yourself",
  "«d'you» = do you، وفي السؤال ده بتبقى where do you…",
  "صح. الأكسنت بيبلع الحروف، والسؤال نفسه هو اللي بيفضل.",
  {"meaning": "لو مسكت الكلمة اللي بلعها الأكسنت، بتفقد السؤال. امسك شكل السؤال."})],
 "input_intro": "خمس جمل زي ما بتتقال على الخط فعلاً.",
 "items": [
  ("Where d'you see yourself in a couple years?", "فين شايف نفسك بعد سنتين؟", "d'you see yourself"),
  ("You're okay with the rota, yeah?", "معاك الجدول، أيوه؟", "the rota"),
  ("What's your notice period?", "فترة إخطارك قد إيه؟", "notice period"),
  ("I need the rota two weeks early.", "محتاج الجدول قبلها بأسبوعين.", "two weeks early"),
  ("One last thing.", "آخر حاجة.", "one last thing")
 ],
 "notes": [
  {"id": "note.iv.listen", "title": "الأكسنت بيبلع الحروف، والسؤال بيفضل",
   "rule": "«d'you» و«what's» و«you're» بتتقال مدموجة. امسك شكل السؤال: where / what / are you okay with. التفاصيل بتيجي بعد كده.",
   "pair": [{"en": "Where d'you see yourself?", "ar": "فين شايف نفسك؟"},
            {"en": "You're okay with nights, yeah?", "ar": "الليالي تمام معاك؟"}],
   "arabic": "زي ما بنقول «إنت شايف نفسك فين» بسرعة.",
   "error": "الغلط الشائع: توقف عند كلمة مش مفهومة وتفقد السؤال كله."},
  {"id": "note.iv.askagain", "title": "اطلب التكرار بطريقة محترمة",
   "rule": "لو مش سامع: «Sorry, could you say that again?» أو «Do you mean the night shift?». السؤال المحدد أحسن من «معلش إيه؟».",
   "pair": [{"en": "Sorry, could you say that again a bit slower?", "ar": "معلش، تقدر تقولها تاني أهدى؟"},
            {"en": "Do you mean the night shift or the weekend shift?", "ar": "تقصد شيفت الليل ولا آخر الأسبوع؟"}],
   "arabic": "الطلب المحدد بيوضح إنك سمعت، مش إنك ضايع.",
   "error": "الغلط الشائع: تقول «أيوه» وانت مش فاهم."}
 ],
 "guided": [
  P("ci14.s5.a1", "obj.iv.listen", "listening", "«You're okay with the rota, yeah?» — بيسأل عن إيه؟",
    ["The shift schedule", "The salary", "The training"],
    "The shift schedule", "rota = الجدول", "صح. rota هي جدول الشيفتات.",
    {"meaning": "rota كلمة شغل بمعنى جدول."}),
  T("ci14.s5.a2", "type_sentence", "obj.iv.listen", "writing", "اكتب بالإنجليزي: معلش، تقدر تقولها تاني أهدى؟",
    ["Sorry, could you say that again a bit slower"],
    ["Sorry, could you say that again a bit slower?", "sorry can you say that again more slowly"],
    "could you say that again", "صح.", {"word-order": "Sorry, could you say that again?"}, ["word-order"]),
  B("ci14.s5.a3", "obj.iv.role", "speaking", "رتّب جملة الجدول",
    ["I", "need", "the", "rota", "two", "weeks", "early"], "I need the rota two weeks early",
    "two weeks early", "صح.", {"word-order": "I need the rota two weeks early."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("ci14.s6.a1", "type_sentence", "obj.iv.listen", "writing", "اكتب بالإنجليزي: تقصد شيفت الليل؟",
    ["Do you mean the night shift"], ["Do you mean the night shift?", "do you mean the night shift or the weekend"],
    "Do you mean…", "صح.", {"word-order": "Do you mean the night shift?"}, ["word-order"]),
  T("ci14.s6.a2", "type_sentence", "obj.iv.role", "writing", "اكتب بالإنجليزي: الليالي تمام معايا.",
    ["I am fine with nights"], ["I am fine with nights.", "i am okay with nights"],
    "fine with + اسم", "صح.", {"word-form": "fine with nights."}, ["word-form"])
 ],
 "write": {
  "prompt": "اكتب 40-70 كلمة: رد على متصل قال «you're okay with the rota, yeah?». وضّح موقفك، واطلب حاجة واحدة، واسأل سؤال عن الجدول.",
  "model": "Yes, I am fine with the rota, including nights. I need the rota two weeks early so I can plan my transport. Do you mean the night shift starts at ten or at midnight?",
  "rubric": {"objectiveId": "obj.iv.listen", "minWords": 40, "maxWords": 70,
    "requiredPhrases": ["?"],
    "linkers": ["and", "so", "or", "because"],
    "structures": [{"re": "\\b(do you mean|rota|night|fine with)\\b", "label": "مصطلح الشغل"},
                   {"re": "\\b(\\d+|two weeks|ten|midnight)\\b", "label": "تفصيل"}]},
  "checklist": ["رديت على الجدول", "طلبت حاجة واحدة", "سألت سؤال يوضّح", "من غير «أيوه» من غير فهم"]
 },
 "mastery": [
  P("ci14.s8.a1", "obj.iv.listen", "listening", "«One last thing, what's your notice period?» — بيسأل عن إيه؟",
    ["How long you must work after you resign", "How long the training is", "When you can start"],
    "How long you must work after you resign", "notice period", "صح. فترة الإخطار.",
    {"meaning": "notice period = الفترة اللي لازم تشتغلها بعد الاستقالة."}),
  T("ci14.s8.a2", "type_sentence", "obj.iv.listen", "writing", "اكتب بالإنجليزي: ممكن تقولها تاني؟",
    ["Could you say that again"], ["Could you say that again?", "can you say that again"],
    "Could you…", "صح.", {"word-order": "Could you say that again?"}, ["word-order"]),
  T("ci14.s8.a3", "transform", "obj.iv.role", "writing", "حوّل لسؤال محدد: I did not hear the time.",
    ["Do you mean ten or midnight"], ["Do you mean ten or midnight?", "do you mean ten or twelve"],
    "Do you mean… or…?", "صح.", {"meaning": "السؤال المحدد أحسن من «إيه؟»."}, ["meaning"]),
  B("ci14.s8.a4", "obj.iv.role", "speaking", "رتّب جملة التوفر",
    ["I", "am", "fine", "with", "nights", "and", "weekends"], "I am fine with nights and weekends",
    "fine with + اسمين", "صح.", {"word-order": "I am fine with nights and weekends."}),
  P("ci14.s8.a5", "obj.iv.listen", "listening", "مش فاهم كلمة في نص السؤال. تعمل إيه؟",
    ["I ask about the part I understood: «Do you mean the night shift?»", "I say yes and hope it is right.", "I stop talking."],
    "I ask about the part I understood: «Do you mean the night shift?»",
    "اسأل عن الجزء اللي فهمته", "صح.", {"meaning": "السؤال عن الجزء المفهوم بيوصلك للسؤال كله."})
 ]
}),

lesson({
 "id": "ci15", "week": 3, "day": 3, "family": "star",
 "title": "«ليه ناخدك انت؟» والأسئلة العدائية",
 "outcome": "ترد على سؤال المقارنة والأسئلة العدائية من غير دفاع ومن غير تقليل من حد",
 "objective": "تجاوب على سؤال «ليه انت» وأسئلة هجومية بثبات وبدليل",
 "scene": "مقابلة، والمسؤول بيضغط",
 "dialogue": [
  ("Why should we hire you and not the other candidate?", "ليه ناخدك انت مش المتقدم التاني؟"),
  ("Because I have done this queue for two years, and I can start on the phones in week two.", "عشان أنا عملت الطابور ده سنتين، وأقدر أبدأ على التليفون في الأسبوع التاني."),
  ("You are young. Why would we trust you with a UK client?", "انت صغير. ليه نثق فيك مع عميل بريطاني؟"),
  ("I have handled UK billing calls for a year, and my quality score was ninety-two.", "اشتغلت على مكالمات فواتير UK سنة، ودرجة الجودة بتاعتي كانت 92."),
  ("And if the client complains about your accent?", "ولو العميل اشتكى من الأكسنت؟"),
  ("Then I slow down and read the numbers back. Understanding is the job.", "يبقى أهدى وأقرا الأرقام عليه. الفهم هو الشغل.")
 ],
 "situation_activities": [P("ci15.s2.a1", "obj.iv.star", "listening",
  "«ليه ناخدك انت؟» — أي رد بيقنع؟",
  ["Because I have done this queue for two years, and I can start on the phones in week two.",
   "Because I am better than the other candidates.",
   "I do not know, that is your decision."],
  "Because I have done this queue for two years, and I can start on the phones in week two.",
  "دليل عنك + وعد واقعي",
  "صح. المقارنة بتبقى مع الشغل نفسه، مش مع ناس مش عارفهم.",
  {"meaning": "التقليل من التانيين بيتقرأ ضعف، و«قرارك» بتسيب السؤال."})],
 "input_intro": "خمس جمل بتقف في وجه الضغط.",
 "items": [
  ("I can start on the phones in week two.", "أقدر أبدأ على التليفون في الأسبوع التاني.", "start on the phones"),
  ("My quality score was ninety-two.", "درجة الجودة بتاعتي كانت 92.", "quality score"),
  ("I slow down and read the numbers back.", "أهدى وأقرا الأرقام عليه.", "slow down"),
  ("Understanding is the job.", "الفهم هو الشغل.", "understanding is the job"),
  ("That is fair. What I can prove is my score.", "كلامك صح. اللي أقدر أثبته درجتي.", "what i can prove")
 ],
 "notes": [
  {"id": "note.iv.compare", "title": "المقارنة بالشغل، مش بالناس",
   "rule": "«أنا أحسن منه» مش قابلة للتصديق لأنك مش عارف التاني. «I have done this queue for two years» مقارنة بالشغل نفسه، ودي بتتصدق.",
   "pair": [{"en": "I have done this queue for two years.", "ar": "أنا عملت الطابور ده سنتين."},
            {"en": "I am better than the others.", "ar": "أنا أحسن من التانيين."}],
   "arabic": "قارن نفسك بالشغل مش بالمتقدمين.",
   "error": "الغلط الشائع: التقليل من المتقدمين التانيين."},
  {"id": "note.iv.hostile", "title": "السؤال العدائي: ثبات + دليل",
   "rule": "السؤال العدائي (سنك، أكسنتك، خبرتك) بيختبر ثباتك مش معلوماتك. رد بجملة قصيرة فيها دليل، ومتعتذرش ومتتحداش.",
   "pair": [{"en": "I have handled UK billing calls for a year, and my quality score was ninety-two.", "ar": "اشتغلت على مكالمات UK سنة، ودرجتي 92."},
            {"en": "I am young but I am very motivated.", "ar": "أنا صغير بس متحمس جداً."}],
   "arabic": "الدليل بيسكت السؤال، والدفاع بيفتحه.",
   "error": "الغلط الشائع: ترد على «انت صغير» بـ«لأ مش صغير»."}
 ],
 "guided": [
  T("ci15.s5.a1", "type_sentence", "obj.iv.star", "writing", "اكتب بالإنجليزي: درجة الجودة بتاعتي كانت 92.",
    ["My quality score was ninety-two"], ["My quality score was ninety-two.", "my quality score was 92"],
    "quality score", "صح.", {"verb-form": "was ninety-two."}, ["verb-form"]),
  B("ci15.s5.a2", "obj.iv.repair", "speaking", "رتّب الرد على الأكسنت",
    ["I", "slow", "down", "and", "read", "the", "numbers", "back"], "I slow down and read the numbers back",
    "slow down + read back", "صح.", {"word-order": "I slow down and read the numbers back."}),
  P("ci15.s5.a3", "obj.iv.repair", "speaking", "«انت صغير» — أي رد؟",
    ["I have handled UK billing calls for a year, and my quality score was ninety-two.",
     "I am not young, I am 24.",
     "Age is just a number."],
    "I have handled UK billing calls for a year, and my quality score was ninety-two.",
    "دليل بدل جدال", "صح.", {"meaning": "الجدال في السن بيخلي السؤال هو الموضوع، والدليل بيقفله."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("ci15.s6.a1", "type_sentence", "obj.iv.star", "writing", "اكتب بالإنجليزي: أقدر أبدأ في الأسبوع التاني.",
    ["I can start in week two"], ["I can start in week two.", "i can start on the phones in week two"],
    "start in week two", "صح.", {"word-order": "I can start in week two."}, ["word-order"]),
  T("ci15.s6.a2", "type_sentence", "obj.iv.repair", "writing", "اكتب بالإنجليزي: الفهم هو الشغل.",
    ["Understanding is the job"], ["Understanding is the job.", "understanding is the job itself"],
    "Understanding is the job.", "صح.", {"word-order": "Understanding is the job."}, ["word-order"])
 ],
 "write": {
  "prompt": "اكتب 50-90 كلمة: رد على «ليه ناخدك انت؟» و«انت صغير» بدليل واحد على الأقل، ومن غير تقليل من حد.",
  "model": "You should hire me because I have done this queue for two years and I can start on the phones in week two. I am young, and I have handled UK billing calls for a year with a quality score of ninety-two. If a client finds my accent hard, I slow down and read the numbers back, because understanding is the job.",
  "rubric": {"objectiveId": "obj.iv.star", "minWords": 50, "maxWords": 90,
    "requiredPhrases": ["i"],
    "linkers": ["because", "and", "if", "so"],
    "structures": [{"re": "\\b(i have done|i have handled|i can start)\\b", "label": "دليل"},
                   {"re": "\\b\\d+|two years|ninety-two\\b", "label": "رقم"}]},
  "checklist": ["مقارنة بالشغل", "دليل واحد على الأقل", "من غير تقليل من حد", "من غير اعتذار"]
 },
 "mastery": [
  P("ci15.s8.a1", "obj.iv.star", "speaking", "أي رد على «ليه انت؟» بيثبت حاجة؟",
    ["I have done this queue for two years and I can start in week two.", "I am the best candidate.", "I need the job more than they do."],
    "I have done this queue for two years and I can start in week two.",
    "دليل + وعد", "صح.", {"meaning": "الأول والتاني مش قابلين للتصديق."}),
  T("ci15.s8.a2", "type_sentence", "obj.iv.star", "writing", "اكتب بالإنجليزي: اشتغلت على مكالمات UK سنة.",
    ["I have handled UK calls for one year"], ["I have handled UK calls for one year.", "i handled uk calls for a year"],
    "have handled + for", "صح.", {"verb-form": "have handled."}, ["verb-form"]),
  T("ci15.s8.a3", "transform", "obj.iv.repair", "writing", "حوّل للرد بالدليل: I am young.",
    ["I am young, and I have handled UK calls for a year"],
    ["I am young, and I have handled UK calls for a year.", "i am young but i have handled uk calls for a year"],
    "قبول + دليل", "صح.", {"meaning": "اقبل الصفة واده دليل."}, ["meaning"]),
  B("ci15.s8.a4", "obj.iv.repair", "speaking", "رتّب جملة الفهم",
    ["understanding", "is", "the", "job"], "understanding is the job",
    "Understanding is the job.", "صح.", {"word-order": "Understanding is the job."}),
  P("ci15.s8.a5", "obj.iv.star", "speaking", "«العميل مش فاهمك» — أي رد؟",
    ["Then I slow down and read the numbers back.", "My English is not perfect, sorry.", "The client should listen more."],
    "Then I slow down and read the numbers back.",
    "فعل بيحل", "صح.", {"meaning": "الاعتذار بيسيب المشكلة، ولوم العميل بيخسر الشغل."})
 ]
}),
]

LESSONS += [
lesson({
 "id": "ci16", "week": 3, "day": 4, "family": "role",
 "title": "السؤال اللي مش جاهز له",
 "outcome": "تجاوب على سؤال في الشغل انت مش متأكد منه: تقول اللي تعرفه، وتقول إزاي هتعرفه",
 "objective": "تتعامل مع سؤال تقني أو شغل مش جاهز له من غير ما تخترع",
 "scene": "مقابلة داخلية، سؤال تقني عن النظام",
 "dialogue": [
  ("Do you know our CRM? It is Zendesk.", "تعرف الـ CRM بتاعنا؟ اسمه Zendesk."),
  ("I have not used Zendesk. I used two other ticketing systems.", "مشتغلتش على Zendesk. اشتغلت على نظامين تانيين للتيكتات."),
  ("How different can it be?", "إيه الفرق الكبير؟"),
  ("The fields change. The queue, the SLA clock and the wrap-up note are the same.", "الحقول بتختلف. الطابور وساعة الـ SLA وملاحظة الإغلاق نفس الحاجة."),
  ("So you could learn it in a week?", "يعني تقدر تتعلمه في أسبوع؟"),
  ("I learned the last one in four days, and I trained two agents on it.", "اتعلمت الأخير في 4 أيام، ودرّبت عليه اتنين.")
 ],
 "situation_activities": [P("ci16.s2.a1", "obj.iv.gap", "listening",
  "مش عارف النظام. أي رد أحسن؟",
  ["I have not used Zendesk. I used two other ticketing systems.",
   "Yes, I know Zendesk very well.",
   "I can learn anything fast."],
  "I have not used Zendesk. I used two other ticketing systems.",
  "قبول + اللي تعرفه",
  "صح. القبول بيفتح باب المقارنة، والاختراع بيتكشف في أول يوم شغل.",
  {"meaning": "«أعرف أي حاجة بسرعة» وعد من غير دليل، والاختراع أخطر حاجة في مقابلة."})],
 "input_intro": "أربع جمل بتحوّل «معرفش» لإجابة شغل.",
 "items": [
  ("I have not used Zendesk.", "مشتغلتش على Zendesk.", "i have not used"),
  ("I used two other ticketing systems.", "اشتغلت على نظامين تانيين.", "ticketing systems"),
  ("The queue and the SLA clock are the same.", "الطابور وساعة الـ SLA نفس الحاجة.", "sla"),
  ("I learned the last one in four days.", "اتعلمت الأخير في 4 أيام.", "learned the last one")
 ],
 "notes": [
  {"id": "note.iv.unknown", "title": "«معرفش» + اللي تعرفه + إزاي هتعرفه",
   "rule": "أي سؤال مش جاهز له بيتجاوب في تلات حركات: قول إنك مش عارف، قول أقرب حاجة تعرفها، وقول إزاي هتعرف الجديدة (بدليل من قبل).",
   "pair": [{"en": "I have not used Zendesk, but I learned the last system in four days.", "ar": "مشتغلتش على Zendesk، بس اتعلمت الأخير في 4 أيام."},
            {"en": "I do not know that system.", "ar": "مش عارف النظام ده."}],
   "arabic": "«معرفش» لوحدها ناقصة، ومعاها بديل بتبقى قوية.",
   "error": "الغلط الشائع: الاختراع، أو «معرفش» من غير أي إضافة."},
  {"id": "note.iv.terms", "title": "مصطلحات الشغل بتحكي إنك شفت شغل",
   "rule": "SLA، queue، wrap-up note، escalation. لو استخدمت واحد صح في سياقه، بتبان إنك شفت شغل قبل كده.",
   "pair": [{"en": "The SLA clock starts when the ticket opens.", "ar": "ساعة الـ SLA بتبدأ لما التيكت يتفتح."},
            {"en": "I write the wrap-up note before the next call.", "ar": "بكتب ملاحظة الإغلاق قبل المكالمة اللي بعدها."}],
   "arabic": "مصطلح في مكانه = خبرة.",
   "error": "الغلط الشائع: تحشو مصطلحات مش فاهمها، فيبان في السؤال اللي بعدها."}
 ],
 "guided": [
  T("ci16.s5.a1", "type_sentence", "obj.iv.gap", "writing", "اكتب بالإنجليزي: مشتغلتش على النظام ده.",
    ["I have not used this system"], ["I have not used this system.", "i have not worked with this system"],
    "have not used", "صح.", {"verb-form": "have not used."}, ["verb-form"]),
  B("ci16.s5.a2", "obj.iv.gap", "speaking", "رتّب الإجابة",
    ["I", "have", "not", "used", "it", "but", "I", "learned", "the", "last", "one", "fast"],
    "I have not used it but I learned the last one fast", "قبول + but + دليل", "صح.",
    {"word-order": "I have not used it, but I learned the last one fast."}),
  P("ci16.s5.a3", "obj.iv.role", "speaking", "أي مصطلح في مكانه؟",
    ["The SLA clock starts when the ticket opens.", "I like SLA very much.", "SLA is a good system."],
    "The SLA clock starts when the ticket opens.",
    "مصطلح في سياقه", "صح.", {"meaning": "التاني والتالت حشو، وبيبان في السؤال اللي بعده."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("ci16.s6.a1", "type_sentence", "obj.iv.gap", "writing", "اكتب بالإنجليزي: اتعلمت النظام الأخير في 4 أيام.",
    ["I learned the last system in four days"], ["I learned the last system in four days.", "i learned the last one in 4 days"],
    "learned … in four days", "صح.", {"verb-form": "learned."}, ["verb-form"]),
  T("ci16.s6.a2", "type_sentence", "obj.iv.role", "writing", "اكتب بالإنجليزي: بكتب ملاحظة الإغلاق قبل المكالمة اللي بعدها.",
    ["I write the wrap-up note before the next call"],
    ["I write the wrap-up note before the next call.", "i write the wrap up note before the next call"],
    "wrap-up note", "صح.", {"vocabulary": "wrap-up note = ملاحظة الإغلاق."}, ["vocabulary"])
 ],
 "write": {
  "prompt": "اكتب 40-80 كلمة: سؤال في الشغل انت مش متأكد منه. جاوب بالثلاث حركات: مش عارف، اللي تعرفه، وإزاي هتعرف.",
  "model": "I have not used Zendesk. I used two other ticketing systems, and the queue and the SLA clock work the same way. I learned the last one in four days and trained two agents on it, so I can be ready on this one inside a week.",
  "rubric": {"objectiveId": "obj.iv.gap", "minWords": 40, "maxWords": 80,
    "requiredPhrases": ["i"],
    "linkers": ["and", "but", "so", "because"],
    "structures": [{"re": "\\b(i have not|i have never|i do not know)\\b", "label": "قبول"},
                   {"re": "\\b(i learned|i can|i will)\\b", "label": "إزاي هتعرف"}]},
  "checklist": ["قلت إنك مش عارف", "قلت أقرب حاجة تعرفها", "قلت إزاي هتعرف بدليل", "من غير اختراع"]
 },
 "mastery": [
  P("ci16.s8.a1", "obj.iv.gap", "speaking", "مش عارف النظام. أي رد أحسن؟",
    ["I have not used it. I learned the last system in four days.", "I know it well.", "I can learn anything fast."],
    "I have not used it. I learned the last system in four days.",
    "قبول + دليل", "صح.", {"meaning": "الاختراع بيتكشف، والوعد من غير دليل مش مقنع."}),
  T("ci16.s8.a2", "type_sentence", "obj.iv.gap", "writing", "اكتب بالإنجليزي: مشتغلتش على النظام ده، بس أقدر أتعلمه.",
    ["I have not used this system, but I can learn it"],
    ["I have not used this system, but I can learn it.", "i have not used it but i can learn it"],
    "but I can…", "صح.", {"word-order": "I have not used this system, but I can learn it."}, ["word-order"]),
  T("ci16.s8.a3", "transform", "obj.iv.role", "writing", "حوّل لسؤال يوضّح: I do not understand the SLA.",
    ["Can you explain how the SLA works here"],
    ["Can you explain how the SLA works here?", "could you explain how the sla works"],
    "Can you explain…", "صح.", {"word-order": "Can you explain how the SLA works here?"}, ["word-order"]),
  B("ci16.s8.a4", "obj.iv.role", "speaking", "رتّب المصطلح",
    ["the", "sla", "clock", "starts", "when", "the", "ticket", "opens"], "the sla clock starts when the ticket opens",
    "SLA clock", "صح.", {"word-order": "The SLA clock starts when the ticket opens."}),
  P("ci16.s8.a5", "obj.iv.role", "speaking", "المسؤول قال «تقدر تتعلمه في أسبوع؟» — أي رد؟",
    ["I learned the last one in four days, and I trained two agents on it.", "Yes, easily.", "I think so, maybe."],
    "I learned the last one in four days, and I trained two agents on it.",
    "دليل من قبل", "صح.", {"meaning": "«easily» و«maybe» مش دليل."})
 ]
}),

lesson({
 "id": "ci17", "week": 3, "day": 5, "family": "repair",
 "title": "لجنة من اتنين: واحد بيسأل وواحد ساكت",
 "outcome": "تتكلم مع لجنة: تبص للاتنين، تجاوب السؤال الصح، وتشيل الساكت في الحساب",
 "objective": "تتعامل مع لجنة مقابلة من غير ما تنسى اللي ساكت",
 "scene": "قاعة اجتماعات، اتنين بيسألوا",
 "dialogue": [
  ("This is my colleague from quality. She will listen today.", "دي زميلتي من الجودة. هتسمع النهارده."),
  ("Nice to meet you.", "تشرّفت."),
  ("How do you handle a caller who refuses verification?", "بتتعامل إزاي مع متصل بيرفض التحقق؟"),
  ("I explain why we verify, then I offer another way: a call-back to the registered number.", "بشرح ليه بنتحقق، وبعدها بعرض طريقة تانية: نتصل بيه على الرقم المسجل."),
  ("And if he still refuses?", "ولو فضل رافض؟"),
  ("Then I do not open the account. That is the policy, and I say it kindly.", "يبقى مش بفتح الحساب. دي السياسة، وبقولها بلطف.")
 ],
 "situation_activities": [P("ci17.s2.a1", "obj.iv.polite", "listening",
  "اللجنة فيها واحد ساكت. أي رد أحسن؟",
  ["Nice to meet you. I will look at you both as I answer.", "Nice to meet you. (وتبص للمسؤول بس)", "Just ask the questions."],
  "Nice to meet you. I will look at you both as I answer.",
  "شيل الاتنين في الحساب",
  "صح. اللي ساكت بيقيّم برضه، وكلامه بيوصل بعدين.",
  {"meaning": "لو بصّيت لواحد بس، التاني بيحس إنه مش موجود، وتقييمه بيبقى أهدى."})],
 "input_intro": "أربع جمل من مقابلة لجنة.",
 "items": [
  ("I will look at you both as I answer.", "هبص للاتنين وانا بجاوب.", "look at you both"),
  ("I explain why we verify.", "بشرح ليه بنتحقق.", "why we verify"),
  ("I offer another way: a call-back.", "بعرض طريقة تانية: نتصل بيه.", "call-back"),
  ("That is the policy, and I say it kindly.", "دي السياسة، وبقولها بلطف.", "say it kindly")
 ],
 "notes": [
  {"id": "note.iv.panel", "title": "اللجنة: جاوب اللي سأل، وارجع للاتنين",
   "rule": "في لجنة، السؤال ليه صاحب. جاوبه لصاحبه، وبعدها ارجع تبص للاتنين وانت بتكمّل. اللي ساكت بياخد انطباع من غير ما يتكلم.",
   "pair": [{"en": "I explain why we verify, then I offer a call-back.", "ar": "بشرح ليه بنتحقق، وبعدها بعرض مكالمة تانية."},
            {"en": "I just do what the system says.", "ar": "بعمل اللي السيستم بيقوله."}],
   "arabic": "السؤال لصاحبه، والإجابة للاتنين.",
   "error": "الغلط الشائع: تبص لواحد بس، أو تجاوب من غير ما تعرف مين سأل."},
  {"id": "note.iv.policy", "title": "السياسة بلطف: الرفض المشروع",
   "rule": "«I do not open the account. That is the policy» رفض مشروع. اللطف في الشكل («I say it kindly»)، والحد واضح.",
   "pair": [{"en": "I cannot open the account without verification.", "ar": "مش بقدر أفتح الحساب من غير تحقق."},
            {"en": "No, impossible.", "ar": "لأ، مستحيل."}],
   "arabic": "حد واضح بصيغة محترمة.",
   "error": "الغلط الشائع: «مستحيل» أو التنازل عن السياسة عشان ترضي."}
 ],
 "guided": [
  T("ci17.s5.a1", "type_sentence", "obj.iv.polite", "writing", "اكتب بالإنجليزي: مش بقدر أفتح الحساب من غير تحقق.",
    ["I cannot open the account without verification"],
    ["I cannot open the account without verification.", "i can not open the account without verification"],
    "cannot … without", "صح.", {"verb-form": "cannot open."}, ["verb-form"]),
  B("ci17.s5.a2", "obj.iv.polite", "speaking", "رتّب الطريقة التانية",
    ["I", "can", "call", "you", "back", "on", "the", "registered", "number"],
    "I can call you back on the registered number", "call back on the number", "صح.",
    {"word-order": "I can call you back on the registered number."}),
  P("ci17.s5.a3", "obj.iv.repair", "speaking", "«ولو فضل رافض؟» — أي رد؟",
    ["Then I do not open the account. That is the policy, and I say it kindly.",
     "Then I open it anyway to help him.",
     "I shout for my supervisor."],
    "Then I do not open the account. That is the policy, and I say it kindly.",
    "حد واضح + لطف", "صح.", {"meaning": "التنازل بيكسر السياسة، والصياح بيوصفك مش محترف."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("ci17.s6.a1", "type_sentence", "obj.iv.polite", "writing", "اكتب بالإنجليزي: بشرح ليه بنتحقق.",
    ["I explain why we verify"], ["I explain why we verify.", "i explain why we need to verify"],
    "explain why", "صح.", {"word-order": "I explain why we verify."}, ["word-order"]),
  T("ci17.s6.a2", "type_sentence", "obj.iv.polite", "writing", "اكتب بالإنجليزي: هتصل بيك على الرقم المسجل.",
    ["I will call you back on the registered number"],
    ["I will call you back on the registered number.", "i can call you back on the registered number"],
    "call back on", "صح.", {"word-order": "I will call you back on the registered number."}, ["word-order"])
 ],
 "write": {
  "prompt": "اكتب 40-70 كلمة: متصل بيرفض التحقق، وفي اللجنة اتنين. اشرح اللي هتعمله، والحد اللي مش هتعديه، وإزاي هتقوله بلطف.",
  "model": "I explain why we verify, and then I offer another way: a call-back on the registered number. If he still refuses, I do not open the account, because that is the policy. I say it kindly, and I tell him what I can do instead of what I cannot.",
  "rubric": {"objectiveId": "obj.iv.polite", "minWords": 40, "maxWords": 70,
    "requiredPhrases": ["i"],
    "linkers": ["and", "if", "then", "because"],
    "structures": [{"re": "\\b(i cannot|i can not|i do not open)\\b", "label": "حد واضح"},
                   {"re": "\\b(i explain|i offer|i can call|kindly)\\b", "label": "لطف"}]},
  "checklist": ["شرحت ليه", "عرضت بديل", "قلت الحد", "قلت بلطف"]
 },
 "mastery": [
  P("ci17.s8.a1", "obj.iv.polite", "speaking", "أي جملة رفض مشروع؟",
    ["I cannot open the account without verification.", "No, impossible.", "Okay, I will open it this time."],
    "I cannot open the account without verification.",
    "حد + سبب", "صح.", {"meaning": "«مستحيل» قاسي، والتنازل بيكسر السياسة."}),
  T("ci17.s8.a2", "type_sentence", "obj.iv.polite", "writing", "اكتب بالإنجليزي: هتصل بيك تاني بعد ساعة.",
    ["I will call you back in an hour"], ["I will call you back in an hour.", "i can call you back in one hour"],
    "call back in", "صح.", {"word-order": "I will call you back in an hour."}, ["word-order"]),
  T("ci17.s8.a3", "transform", "obj.iv.repair", "writing", "حوّل للطف مع الحد: You cannot do that.",
    ["I am sorry, I cannot do that, but I can offer a call-back"],
    ["I am sorry, I cannot do that, but I can offer a call-back.", "i cannot do that but i can offer a call back"],
    "sorry + but + بديل", "صح.", {"meaning": "اعتذار قصير + بديل."}, ["meaning"]),
  B("ci17.s8.a4", "obj.iv.polite", "speaking", "رتّب الشرح",
    ["I", "explain", "why", "we", "verify", "before", "I", "ask", "again"],
    "I explain why we verify before I ask again", "before + الجملة", "صح.",
    {"word-order": "I explain why we verify before I ask again."}),
  P("ci17.s8.a5", "obj.iv.panel", "speaking", "اللي ساكت في اللجنة سأل سؤال. تعمل إيه؟",
    ["I turn to her, answer her question, then look at both again.", "I keep answering the first interviewer.", "I ask her to repeat it louder."],
    "I turn to her, answer her question, then look at both again.",
    "السؤال لصاحبه", "صح.", {"meaning": "تجاهلها بيضيّع نص التقييم."})
 ]
}),

lesson({
 "id": "ci18", "week": 3, "day": 6, "family": "star",
 "title": "المقابلة كاملة: سجّل صوتك على الأسئلة الستة",
 "outcome": "تعدّي الأسئلة الستة ورا بعض بصوت مسموع، وتسمع نفسك وتقيّم نفسك",
 "objective": "تنفّذ مقابلة كاملة بالترتيب، وتسمع تسجيلك وتلاقي حاجتين تصلحهم",
 "scene": "مقابلة كاملة، 6 أسئلة ورا بعض",
 "dialogue": [
  ("Tell me about yourself.", "عرّفني بنفسك."),
  ("I work in customer support now, and before that I spent two years on a billing queue.", "بشتغل في الدعم دلوقتي، وقبل كده قضيت سنتين على طابور الفواتير."),
  ("Tell me about a difficult customer.", "احكيلي عن عميل صعب."),
  ("A customer called about a double charge and he was shouting.", "عميل اتصل بسبب خصم مكرر وكان بيزعق."),
  ("Why should we hire you?", "ليه ناخدك؟"),
  ("Because I have done this queue for two years, and I can start on the phones in week two.", "عشان عملت الطابور ده سنتين، وأقدر أبدأ على التليفون في الأسبوع التاني.")
 ],
 "situation_activities": [P("ci18.s2.a1", "obj.iv.intro", "listening",
  "إيه أول حاجة تعملها قبل ما تبدأ المقابلة الكاملة؟",
  ["I open the six questions, and I record one answer at a time.", "I read all six answers first.", "I write everything and read it out."],
  "I open the six questions, and I record one answer at a time.",
  "سؤال واحد في المرة",
  "صح. المقابلة الحقيقية سؤال ورا سؤال، والقراءة من الورق بتتسمع.",
  {"meaning": "قراءة إجابة مكتوبة بتتسمع من أول جملة، وهي أسرع حاجة بتضيّع الانطباع."})],
 "input_intro": "أربع جمل بتخليك ماسك المقابلة الكاملة.",
 "items": [
  ("I answer one question at a time.", "بجاوب سؤال واحد في المرة.", "one question at a time"),
  ("I keep each answer under ninety seconds.", "بخلي كل إجابة أقل من 90 ثانية.", "under ninety seconds"),
  ("I listen to my recording before the next one.", "بسمع تسجيلي قبل اللي بعده.", "listen to my recording"),
  ("I fix one thing, not everything.", "بصلّح حاجة واحدة، مش كل حاجة.", "one thing")
 ],
 "notes": [
  {"id": "note.iv.record", "title": "سجّل واسمعلك: أسرع تصحيح",
   "rule": "التسجيل بيوريك حاجتين مبيشوفهمش حد غيرك: السرعة والنبرة. اسمع إجابة واحدة، واختار حاجة واحدة تصلحها، وبعدها كمّل.",
   "pair": [{"en": "I listen to my recording before the next one.", "ar": "بسمع تسجيلي قبل اللي بعده."},
            {"en": "I fix everything at once.", "ar": "بصلح كل حاجة مرة واحدة."}],
   "arabic": "حاجة واحدة كل مرة بتثبت، وكل حاجة مرة واحدة بتبلخبط.",
   "error": "الغلط الشائع: تسجيل طويل وتصحيح كل حاجة، فمفيش حاجة بتتحسن."},
  {"id": "note.iv.length", "title": "90 ثانية كفاية",
   "rule": "إجابة أطول من دقيقتين بتخسر اللي بيسمع. 60-90 ثانية، وبعدها سكوت وسؤال. اللي عايز أكتر هيسأل.",
   "pair": [{"en": "I keep each answer under ninety seconds.", "ar": "بخلي كل إجابة أقل من 90 ثانية."},
            {"en": "I keep talking until he stops me.", "ar": "بفضل أتكلم لحد ما يوقفني."}],
   "arabic": "الوقت جزء من الإجابة.",
   "error": "الغلط الشائع: تحكي 4 دقايق في أول سؤال."}
 ],
 "guided": [
  T("ci18.s5.a1", "type_sentence", "obj.iv.intro", "writing", "اكتب بالإنجليزي: بجاوب سؤال واحد في المرة.",
    ["I answer one question at a time"], ["I answer one question at a time.", "i answer one question at a time"],
    "one … at a time", "صح.", {"word-order": "I answer one question at a time."}, ["word-order"]),
  B("ci18.s5.a2", "obj.iv.star", "speaking", "رتّب حكاية STAR",
    ["a", "customer", "called", "about", "a", "double", "charge"], "a customer called about a double charge",
    "الموقف الأول", "صح.", {"word-order": "A customer called about a double charge."}),
  P("ci18.s5.a3", "obj.iv.result", "speaking", "آخر سؤال: «ليه ناخدك؟» — أي رد؟",
    ["Because I have done this queue for two years, and I can start in week two.",
     "Because I am a hard worker.",
     "Because I need the job."],
    "Because I have done this queue for two years, and I can start in week two.",
    "دليل + وعد", "صح.", {"meaning": "الصفة والحاجة الشخصية مش إجابة مقارنة."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("ci18.s6.a1", "type_sentence", "obj.iv.star", "writing", "اكتب بالإنجليزي: في الآخر فضل على الحساب.",
    ["In the end he stayed on the account"], ["In the end he stayed on the account.", "in the end he stayed"],
    "In the end", "صح.", {"word-order": "In the end he stayed on the account."}, ["word-order"]),
  T("ci18.s6.a2", "type_sentence", "obj.iv.intro", "writing", "اكتب بالإنجليزي: أنا بشتغل في الدعم دلوقتي.",
    ["I work in customer support now"], ["I work in customer support now.", "i work in support now"],
    "حاضر للشغل الحالي", "صح.", {"verb-form": "I work."}, ["verb-form"])
 ],
 "write": {
  "prompt": "اكتب 70-110 كلمة: إجابتك على سؤالين من الستة ورا بعض، زي ما هتقولهم بصوت عالي: عرّف نفسك، وحكاية عميل صعب.",
  "model": "I work in customer support now, mostly chat, and I handle about forty tickets a day. Before that I spent two years on a billing queue. About the difficult customer: a customer called about a double charge and he was shouting. I let him finish, read the two charges back to him, and opened a refund. In the end he stayed on the account and renewed the next month.",
  "rubric": {"objectiveId": "obj.iv.star", "minWords": 70, "maxWords": 110,
    "requiredPhrases": ["i work", "in the end"],
    "linkers": ["and", "before that", "in the end", "then"],
    "structures": [{"re": "\\b(i work|i handle)\\b", "label": "حاضر"},
                   {"re": "\\b(i (let|read|opened|called)|he (stayed|renewed))\\b", "label": "أفعال الحكاية"}]},
  "checklist": ["تعريف بحاضر وماضي", "حكاية STAR كاملة", "النتيجة في الآخر", "كل إجابة تحت 90 ثانية"]
 },
 "mastery": [
  P("ci18.s8.a1", "obj.iv.intro", "speaking", "أي تعريف بيمشي في أول دقيقة؟",
    ["I work in support now, and before that I spent two years on a billing queue.",
     "I am 24 and I live in Alexandria.", "I am hard-working and motivated."],
    "I work in support now, and before that I spent two years on a billing queue.",
    "شغل + ترتيب", "صح.", {"meaning": "البطاقة والصفات مش تعريف شغل."}),
  T("ci18.s8.a2", "type_sentence", "obj.iv.star", "writing", "اكتب بالإنجليزي: قريت الخصمين عليه.",
    ["I read the two charges back to him"], ["I read the two charges back to him.", "i read the two charges back"],
    "read … back", "صح.", {"word-order": "I read the two charges back to him."}, ["word-order"]),
  T("ci18.s8.a3", "transform", "obj.iv.result", "writing", "حوّل لنتيجة: The customer was angry at first.",
    ["In the end the customer renewed"], ["In the end the customer renewed.", "in the end he renewed the account"],
    "النتيجة أثر", "صح.", {"meaning": "الغضب موقف مش نتيجة."}, ["meaning"]),
  B("ci18.s8.a4", "obj.iv.intro", "speaking", "رتّب الجملة",
    ["I", "can", "start", "on", "the", "phones", "in", "week", "two"],
    "I can start on the phones in week two", "can + الفعل", "صح.",
    {"word-order": "I can start on the phones in week two."}),
  P("ci18.s8.a5", "obj.iv.star", "speaking", "سمعت تسجيلك ولقيت إجابتك طويلة. تعمل إيه؟",
    ["I cut one sentence and record it again.", "I accept it, it is fine.", "I write the answer and read it next time."],
    "I cut one sentence and record it again.",
    "تصحيح واحد", "صح.", {"meaning": "القراءة من الورق بتتسمع، والقبول بيسيب المشكلة."})
 ]
}),
]

def main():
    ids = [l["unitId"] for l in LESSONS]
    assert len(ids) == len(set(ids)), "duplicate unit ids"
    for unit in LESSONS:
        path = os.path.join(OUT, unit["unitId"] + ".json")
        with open(path, "w", encoding="utf-8") as f:
            json.dump(unit, f, ensure_ascii=False, indent=1)
            f.write("\n")
    print(f"wrote {len(LESSONS)} career lessons: {ids[0]}..{ids[-1]}")


if __name__ == "__main__":
    main()
