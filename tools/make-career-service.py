#!/usr/bin/env python3
"""Builds the 12 shared service lessons (content/units/sv01..sv12.json).

These are the core both service tracks use: the same opening, verification, clarifying, empathy,
refusal, escalation, closing, numbers, register, logging, queue control and self-check. Customer
service and call centres then add their own channel-specific lessons on top.

Run: python3 tools/make-career-service.py
"""
import importlib.util, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('career_units', os.path.join(HERE, 'make-career-units.py'))
base = importlib.util.module_from_spec(spec)
spec.loader.exec_module(base)
lesson, T, P, B = base.lesson, base.typed, base.pick, base.build

base.OBJECTIVES.update({
    "obj.sv.open": ("فتح المحادثة: تعرّف، توضّح، وتاخد موافقة", "speaking"),
    "obj.sv.verify": ("التحقق: الأسئلة الثلاثة واللي ممنوع تعمله", "speaking"),
    "obj.sv.clarify": ("توضيح مشكلة مش واضحة بأسئلة بتضيّق", "speaking"),
    "obj.sv.empathy": ("التعاطف من غير اعتذار زيادة", "speaking"),
    "obj.sv.refuse": ("رفض سياسة بطريقتين، من غير ما تخسر العميل", "speaking"),
    "obj.sv.escalate": ("تصعيد بتسليم بيوصل كامل", "writing"),
    "obj.sv.close": ("إقفال: تأكيد، الخطوة الجاية، والاحتياطي", "speaking"),
    "obj.sv.numbers": ("الأرقام والإيميلات: قراءة عليهم وتهجئة", "speaking"),
    "obj.sv.register": ("المستوى حسب القناة: شات قصير، إيميل منظم، رد عام", "writing"),
    "obj.sv.log": ("ملاحظة الإغلاق: خمس سطور بتكفي اللي بعدك", "writing"),
    "obj.sv.queue": ("الطابور: hold، تحويل، ومعاودة", "speaking"),
    "obj.sv.selfcheck": ("تقييم نفسك على فورم الجودة", "writing"),
})

OUT = os.path.join(HERE, '..', 'content', 'units')
LESSONS = []

LESSONS += [
lesson({
 "id": "sv01", "week": 1, "day": 1, "family": "open", "level": "B1", "minutes": 11,
 "title": "أول 20 ثانية: تعرّف، توضّح، وتاخد موافقة",
 "outcome": "تفتح أي مكالمة أو تيكت بتعرّف بنفسك، وتوضّح اللي هتعمله، وتاخد موافقة العميل",
 "objective": "تفتح محادثة خدمة بالشكل اللي بيطمّن العميل من أول سطر",
 "scene": "مكالمة خدمة عملاء، عميل مستعجل",
 "dialogue": [
  ("Yes? Hello?", "أيوه؟ ألو؟"),
  ("Good morning, this is Hana from support. Am I speaking with Mr Adel?", "صباح الخير، أنا هناء من الدعم. معايا أستاذ عادل؟"),
  ("Yes, quickly please.", "أيوه، بسرعة لو سمحت."),
  ("I understand. I will check your account and I need about two minutes. Is that okay?", "فاهمك. هبص على حسابك ومحتاج دقيقتين. تمام؟"),
  ("Fine, go ahead.", "تمام، اتفضل.")
 ],
 "situation_activities": [P("sv01.s2.a1", "obj.sv.open", "listening",
  "أول رد على «ألو؟». أي واحد بيفتح صح؟",
  ["Good morning, this is Hana from support. Am I speaking with Mr Adel?",
   "What is your problem?",
   "Please hold."],
  "Good morning, this is Hana from support. Am I speaking with Mr Adel?",
  "اسمك + الشركة + تأكيد الشخص",
  "صح. تلات معلومة في سطر واحد، والعميل عرف هو بيتكلم مع مين.",
  {"meaning": "«إيه مشكلتك» بتبدأ بمواجهة، و«Please hold» من غير سبب بتقرأ قطع."})],
 "input_intro": "خمس جمل من فتح محادثة خدمة.",
 "items": [
  ("This is Hana from support.", "أنا هناء من الدعم.", "this is"),
  ("Am I speaking with Mr Adel?", "معايا أستاذ عادل؟", "am i speaking with"),
  ("I need about two minutes to check.", "محتاج دقيقتين أشوف.", "i need about"),
  ("Is that okay?", "تمام كده؟", "is that okay"),
  ("Thank you for waiting.", "شكراً على انتظارك.", "thank you for waiting")
 ],
 "notes": [
  {"id": "note.sv.open", "title": "الفتح: اسمك، الشركة، وتأكيد الشخص",
   "rule": "أول سطر لازم يقول تلات حاجة: اسمك، الشركة، وإنك بتتكلم مع مين. ده بيطمّن العميل وبيقلل «مين معايا» في نص المكالمة.",
   "pair": [{"en": "This is Hana from support. Am I speaking with Mr Adel?", "ar": "أنا هناء من الدعم. معايا أستاذ عادل؟"},
            {"en": "Hello, tell me.", "ar": "ألو، قول."}],
   "arabic": "زي ما بترد على تليفون شغل.",
   "error": "الغلط الشائع: تبدأ بـ«إيه مشكلتك» من غير ما تعرّف نفسك."},
  {"id": "note.sv.expect", "title": "وضّح اللي هتعمله وكم هياخد",
   "rule": "«I need about two minutes to check. Is that okay?» بتدي العميل توقع، والموافقة بتخليه يستنى من غير ما يتعصب.",
   "pair": [{"en": "I need about two minutes to check. Is that okay?", "ar": "محتاج دقيقتين أشوف. تمام؟"},
            {"en": "Wait.", "ar": "استنى."}],
   "arabic": "التوقع + الموافقة = انتظار هادي.",
   "error": "الغلط الشائع: تسيب العميل على الخط من غير وقت ولا سبب."}
 ],
 "guided": [
  B("sv01.s5.a1", "obj.sv.open", "speaking", "رتّب الفتح",
    ["This", "is", "Hana", "from", "support", "am", "I", "speaking", "with", "Mr", "Adel"],
    "This is Hana from support am I speaking with Mr Adel", "اسمك ثم الشركة ثم تأكيد الشخص", "صح.",
    {"word-order": "This is Hana from support. Am I speaking with Mr Adel?"}),
  T("sv01.s5.a2", "type_sentence", "obj.sv.open", "writing", "اكتب بالإنجليزي: محتاج دقيقتين أشوف الحساب.",
    ["I need about two minutes to check the account"],
    ["I need about two minutes to check the account.", "i need two minutes to check your account"],
    "I need about … to …", "صح.", {"word-order": "I need about two minutes to check the account."}, ["word-order"]),
  P("sv01.s5.a3", "obj.sv.open", "speaking", "العميل مستعجل وقال «quickly please». أي رد؟",
    ["I understand. It will take about two minutes, and then I will tell you what I found.",
     "It takes as long as it takes.",
     "Why are you in a hurry?"],
    "I understand. It will take about two minutes, and then I will tell you what I found.",
    "قبول + وقت + وعد", "صح.", {"meaning": "التاني والتالت بيردوا على الاستعجال بالاستعجال."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("sv01.s6.a1", "type_sentence", "obj.sv.open", "writing", "اكتب بالإنجليزي: شكراً على انتظارك.",
    ["Thank you for waiting"], ["Thank you for waiting.", "thanks for waiting"], "Thank you for waiting.",
    "صح.", {"vocabulary": "waiting = الانتظار."}, ["vocabulary"]),
  T("sv01.s6.a2", "type_sentence", "obj.sv.open", "writing", "اكتب بالإنجليزي: معايا أستاذ عادل؟",
    ["Am I speaking with Mr Adel"], ["Am I speaking with Mr Adel?", "am i speaking to mr adel"],
    "Am I speaking with…", "صح.", {"word-order": "Am I speaking with Mr Adel?"}, ["word-order"])
 ],
 "write": {
  "prompt": "اكتب 40-70 كلمة: افتتاحيتك في مكالمة خدمة. اسمك، الشركة، تأكيد الشخص، اللي هتعمله، وكم هياخد، وموافقة.",
  "model": "Good morning, this is Hana from support. Am I speaking with Mr Adel? Thank you. I can see your account here, and I need about two minutes to check the last payment. Is that okay? Thank you for waiting, I will tell you what I find.",
  "rubric": {"objectiveId": "obj.sv.open", "minWords": 40, "maxWords": 70,
    "requiredPhrases": ["this is", "?"],
    "linkers": ["and", "then", "so"],
    "structures": [{"re": "\\b(this is|am i speaking)\\b", "label": "تعريف"},
                   {"re": "\\b(two minutes|minutes|check)\\b", "label": "توقع"}]},
  "checklist": ["اسمك والشركة", "أكدت الشخص", "قلت هتعمل إيه وكم هياخد", "خدت موافقة"]
 },
 "mastery": [
  P("sv01.s8.a1", "obj.sv.open", "speaking", "أي فتح بيطمّن؟",
    ["This is Hana from support. Am I speaking with Mr Adel?", "Support here. What is your problem?", "Hello, hold on."],
    "This is Hana from support. Am I speaking with Mr Adel?",
    "اسم + شركة + تأكيد", "صح.", {"meaning": "التاني والتالت من غير تعريف ولا توقع."}),
  T("sv01.s8.a2", "type_sentence", "obj.sv.open", "writing", "اكتب بالإنجليزي: تمام كده؟",
    ["Is that okay"], ["Is that okay?", "is that ok"], "Is that okay?", "صح.",
    {"word-order": "Is that okay?"}, ["word-order"]),
  T("sv01.s8.a3", "transform", "obj.sv.open", "speaking", "حوّل للفتح المؤدب: I check your account now.",
    ["I will check your account now, is that okay"],
    ["I will check your account now, is that okay?", "i can check your account now is that okay"],
    "I will … + سؤال موافقة", "صح.", {"word-order": "I will check your account now, is that okay?"}, ["word-order"]),
  B("sv01.s8.a4", "obj.sv.open", "speaking", "رتّب التوقع",
    ["I", "need", "about", "two", "minutes", "to", "check"], "I need about two minutes to check",
    "need + about + وقت", "صح.", {"word-order": "I need about two minutes to check."}),
  P("sv01.s8.a5", "obj.sv.open", "speaking", "العميل قال «أنا مش فاضي». أي رد؟",
    ["I understand. I can call you back at six. Which number is better?", "Then call us later.", "It will only take a minute, please."],
    "I understand. I can call you back at six. Which number is better?",
    "بديل بدل إصرار", "صح.", {"meaning": "الإصرار بيخسر العميل، و«اتصل انت بعدين» بيسيب الشغل معلّق."})
 ]
}),

lesson({
 "id": "sv02", "week": 1, "day": 2, "family": "verify", "level": "B1", "minutes": 11,
 "title": "التحقق: تلات أسئلة، وحد مش بتعديه",
 "outcome": "تتحقق من هوية العميل وتحمي الحساب، وتقول لأ من غير ما تخسره",
 "objective": "تتحقق من المتصل صح، وتقف عند الحد لما يرفض",
 "scene": "مكالمة خدمة، والعميل مش عايز يتحقق",
 "dialogue": [
  ("I need to check my balance.", "محتاج أشوف رصيدي."),
  ("Of course. To open the account I need your full name and the last three digits of your ID.", "أكيد. عشان أفتح الحساب محتاج اسمك الكامل وآخر تلات أرقام من البطاقة."),
  ("Why do you need that? I just want the balance.", "ليه عايز ده؟ أنا عايز الرصيد بس."),
  ("Because the balance is private. I ask everyone, and I never share it without it.", "عشان الرصيد خصوصي. بسأل كل الناس، ومش بقوله من غير كده."),
  ("Okay, fine.", "طيب، ماشي.")
 ],
 "situation_activities": [P("sv02.s2.a1", "obj.sv.verify", "listening",
  "العميل بيرفض التحقق. أي رد بيمشي؟",
  ["Because the balance is private. I ask everyone, and I never share it without it.",
   "It is the system, I cannot do anything.",
   "Okay, I will tell you the balance this time."],
  "Because the balance is private. I ask everyone, and I never share it without it.",
  "سبب + إنه للكل",
  "صح. السبب بيحوّل الرفض من عقبة لحماية.",
  {"meaning": "«السيستم» بيسيب العميل غضبان، والتنازل بيكسر الحماية."})],
 "input_intro": "خمس جمل من التحقق.",
 "items": [
  ("I need your full name and the last three digits of your ID.", "محتاج اسمك الكامل وآخر 3 أرقام من البطاقة.", "the last three digits"),
  ("I ask everyone, including my own colleagues.", "بسأل كل الناس، حتى زمايلي.", "i ask everyone"),
  ("I cannot open the account without it.", "مش بقدر أفتح الحساب من غيره.", "without it"),
  ("I can send a code to the registered number instead.", "أقدر أبعت كود على الرقم المسجل بدل كده.", "a code"),
  ("Thank you, that is verified.", "شكراً، ده اتأكد.", "that is verified")
 ],
 "notes": [
  {"id": "note.sv.verify", "title": "التحقق محتاج سبب، مش سلطة",
   "rule": "«I cannot open the account without it» بيقفل الباب، و«because the balance is private, and I ask everyone» بيفتحه: سبب + مساواة.",
   "pair": [{"en": "Because the balance is private. I ask everyone.", "ar": "عشان الرصيد خصوصي. بسأل كل الناس."},
            {"en": "It is the system.", "ar": "ده السيستم."}],
   "arabic": "السبب بيخلي الرفض مفهوم.",
   "error": "الغلط الشائع: «مش بقدر أساعدك» من غير سبب."},
  {"id": "note.sv.alternative", "title": "لما يرفض: بديل مش تنازل",
   "rule": "لو رفض البيانات، اده طريق تاني مشروع: كود على الرقم المسجل، أو معاودة على الرقم المسجل. مش تنازل عن التحقق.",
   "pair": [{"en": "I can send a code to the registered number instead.", "ar": "أقدر أبعت كود على الرقم المسجل بدل كده."},
            {"en": "Okay, I will tell you the balance.", "ar": "ماشي، هقولك الرصيد."}],
   "arabic": "بديل بيحمي الحساب ويخدم العميل.",
   "error": "الغلط الشائع: تكسر السياسة عشان تخلص المكالمة."}
 ],
 "guided": [
  T("sv02.s5.a1", "type_sentence", "obj.sv.verify", "writing", "اكتب بالإنجليزي: مش بقدر أفتح الحساب من غير التحقق.",
    ["I cannot open the account without verification"],
    ["I cannot open the account without verification.", "i can not open the account without verification"],
    "cannot … without", "صح.", {"verb-form": "cannot open."}, ["verb-form"]),
  B("sv02.s5.a2", "obj.sv.verify", "speaking", "رتّب السبب",
    ["the", "balance", "is", "private", "and", "I", "ask", "everyone"], "the balance is private and I ask everyone",
    "سبب + مساواة", "صح.", {"word-order": "the balance is private and I ask everyone."}),
  P("sv02.s5.a3", "obj.sv.verify", "speaking", "العميل قال «مش هديك بياناتي». أي رد؟",
    ["I understand. I can send a code to the registered number instead.", "Then I cannot help you.", "Everyone gives it, why not you?"],
    "I understand. I can send a code to the registered number instead.",
    "بديل مشروع", "صح.", {"meaning": "«مش بقدر أساعدك» بيقفل، و«كل الناس بتدي» بيضغط."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("sv02.s6.a1", "type_sentence", "obj.sv.verify", "writing", "اكتب بالإنجليزي: محتاج آخر تلات أرقام من البطاقة.",
    ["I need the last three digits of your ID"],
    ["I need the last three digits of your ID.", "i need the last 3 digits of your id"],
    "the last three digits", "صح.", {"word-order": "the last three digits of your ID."}, ["word-order"]),
  T("sv02.s6.a2", "type_sentence", "obj.sv.verify", "writing", "اكتب بالإنجليزي: أقدر أبعت كود على الرقم المسجل.",
    ["I can send a code to the registered number"],
    ["I can send a code to the registered number.", "i can send a code to your registered number"],
    "send a code to", "صح.", {"word-order": "I can send a code to the registered number."}, ["word-order"])
 ],
 "write": {
  "prompt": "اكتب 40-70 كلمة: عميل رفض التحقق. اشرح ليه لازم، واده بديل واحد، ووضّح الحد اللي مش هتعديه.",
  "model": "I need your full name and the last three digits of your ID before I open the account, because the balance is private and I ask everyone. If you prefer, I can send a code to the registered number instead. I cannot open the account without one of the two.",
  "rubric": {"objectiveId": "obj.sv.verify", "minWords": 40, "maxWords": 70,
    "requiredPhrases": ["i"],
    "linkers": ["because", "if", "and", "instead"],
    "structures": [{"re": "\\b(i need|i cannot|i can send)\\b", "label": "حد وبديل"},
                   {"re": "\\b(because|instead|without)\\b", "label": "سبب"}]},
  "checklist": ["قلت إيه اللي محتاجه", "شرحت ليه", "عرضت بديل", "قلت الحد"]
 },
 "mastery": [
  P("sv02.s8.a1", "obj.sv.verify", "speaking", "أي رد بيحمي الحساب ويخدم العميل؟",
    ["I can send a code to the registered number instead.", "Okay, I will tell you the balance.", "It is the system, I cannot do anything."],
    "I can send a code to the registered number instead.",
    "بديل مشروع", "صح.", {"meaning": "التنازل بيكسر الحماية، و«السيستم» بيسيب العميل غضبان."}),
  T("sv02.s8.a2", "type_sentence", "obj.sv.verify", "writing", "اكتب بالإنجليزي: بسأل كل الناس.",
    ["I ask everyone"], ["I ask everyone.", "i ask everybody"], "I ask everyone.", "صح.",
    {"verb-form": "ask = بسأل."}, ["verb-form"]),
  T("sv02.s8.a3", "transform", "obj.sv.verify", "writing", "حوّل لصيغة السبب: You must verify.",
    ["I need to verify because the balance is private"],
    ["I need to verify because the balance is private.", "i need to verify it because the balance is private"],
    "because + السبب", "صح.", {"meaning": "السبب جزء من الجملة."}, ["meaning"]),
  B("sv02.s8.a4", "obj.sv.verify", "speaking", "رتّب الطلب",
    ["can", "you", "confirm", "your", "full", "name"], "can you confirm your full name",
    "Can you confirm…", "صح.", {"word-order": "Can you confirm your full name?"}),
  P("sv02.s8.a5", "obj.sv.verify", "speaking", "عميل قال «أنا صاحب الحساب، صدقني». أي رد؟",
    ["I believe you. I still need one check, and then I can help.", "I cannot believe anyone.", "Okay, I trust you this time."],
    "I believe you. I still need one check, and then I can help.",
    "احترام + حد", "صح.", {"meaning": "«مش بصدق حد» بيهين، والتنازل بيكسر السياسة."})
 ]
}),
]

LESSONS += [
lesson({
 "id": "sv03", "week": 1, "day": 3, "family": "clarify", "level": "B1", "minutes": 11,
 "title": "مشكلة مش واضحة: أسئلة بتضيّق",
 "outcome": "تحوّل شكوى عامة لمشكلة محددة بأسئلة قصيرة، وتتأكد من اللي فهمته",
 "objective": "تضيّق مشكلة مبهمة بأسئلة محددة وتأكيد",
 "scene": "مكالمة، والعميل بيوصف مشكلة مبهمة",
 "dialogue": [
  ("The app is not working.", "التطبيق مش شغال."),
  ("I can help with that. Does it open and stop, or does it open and something specific fails?", "أقدر أساعد. بيفتح ويقف، ولا بيفتح وحاجة معينة بتبوظ؟"),
  ("It opens. Then the payment page is white.", "بيفتح. وبعدها صفحة الدفع بتبقى بيضا."),
  ("So the app opens and the payment page is blank. Does that happen every time?", "يعني التطبيق بيفتح وصفحة الدفع فاضية. ده بيحصل كل مرة؟"),
  ("Yes, since yesterday.", "أيوه، من امبارح.")
 ],
 "situation_activities": [P("sv03.s2.a1", "obj.sv.clarify", "listening",
  "«التطبيق مش شغال» — أي سؤال بيضيّق؟",
  ["Does it open and stop, or does it open and something specific fails?",
   "What exactly is the problem?",
   "Try reinstalling the app."],
  "Does it open and stop, or does it open and something specific fails?",
  "سؤال فيه اختيارين",
  "صح. السؤال اللي فيه اختيارين بيخلي العميل يختار بدل ما يوصف من الأول.",
  {"meaning": "«إيه المشكلة بالظبط» بترجّع نفس الكلام، والحل قبل التشخيص بيضيّع وقت."})],
 "input_intro": "خمس جمل بتضيّق المشكلة.",
 "items": [
  ("Does it open and stop, or does it open and something fails?", "بيفتح ويقف، ولا بيفتح وحاجة بتبوظ؟", "or"),
  ("Does that happen every time?", "ده بيحصل كل مرة؟", "every time"),
  ("So the app opens and the payment page is blank.", "يعني التطبيق بيفتح وصفحة الدفع فاضية.", "so"),
  ("Since when?", "من امتى؟", "since when"),
  ("Let me make sure I have this right.", "خليني أتأكد إني فاهم صح.", "make sure")
 ],
 "notes": [
  {"id": "note.sv.clarify", "title": "سؤال باختيارين أسرع من سؤال مفتوح",
   "rule": "«Is it A or B?» بتخلي العميل يختار، وده أسرع من «وصفلي». السؤال المفتوح بيجيب نفس الشكوى بصيغة تانية.",
   "pair": [{"en": "Does it open and stop, or does it open and something fails?", "ar": "بيفتح ويقف، ولا بيفتح وحاجة بتبوظ؟"},
            {"en": "What exactly is the problem?", "ar": "إيه المشكلة بالظبط؟"}],
   "arabic": "اختيارين بيضيّقوا أسرع من سؤال مفتوح.",
   "error": "الغلط الشائع: تسأل «وصفلي المشكلة» تاني، فيعيد نفس الجملة."},
  {"id": "note.sv.confirm", "title": "قول اللي فهمته بصوتك",
   "rule": "«So the app opens and the payment page is blank» بتتأكد من الفهم قبل أي حل. لو غلط، العميل بيصحح قبل ما تضيّع وقت في حل مش مشكلته.",
   "pair": [{"en": "So the app opens and the payment page is blank.", "ar": "يعني التطبيق بيفتح وصفحة الدفع فاضية."},
            {"en": "Okay, I understand.", "ar": "طيب، فهمت."}],
   "arabic": "إعادة الصياغة بتأكد الفهم.",
   "error": "الغلط الشائع: تقول «فهمت» وتشتغل على مشكلة تانية."}
 ],
 "guided": [
  B("sv03.s5.a1", "obj.sv.clarify", "speaking", "رتّب السؤال اللي بضيّق",
    ["does", "it", "open", "and", "stop", "or", "something", "fails"],
    "does it open and stop or something fails", "اختيارين + or", "صح.",
    {"word-order": "Does it open and stop, or does something fail?"}),
  T("sv03.s5.a2", "type_sentence", "obj.sv.clarify", "writing", "اكتب بالإنجليزي: ده بيحصل كل مرة؟",
    ["Does that happen every time"], ["Does that happen every time?", "does it happen every time"],
    "every time", "صح.", {"word-order": "Does that happen every time?"}, ["word-order"]),
  P("sv03.s5.a3", "obj.sv.clarify", "speaking", "بعد ما فهمت، أي جملة بتأكد؟",
    ["So the app opens and the payment page is blank. Is that right?",
     "Okay, I will fix it.",
     "That is a known problem."],
    "So the app opens and the payment page is blank. Is that right?",
    "إعادة صياغة + تأكيد", "صح.", {"meaning": "الحل قبل التأكيد بيشتغل على مشكلة مش مؤكدة."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("sv03.s6.a1", "type_sentence", "obj.sv.clarify", "writing", "اكتب بالإنجليزي: من امتى ده بيحصل؟",
    ["Since when does that happen"], ["Since when does that happen?", "since when has this happened"],
    "Since when…", "صح.", {"word-order": "Since when does that happen?"}, ["word-order"]),
  T("sv03.s6.a2", "type_sentence", "obj.sv.clarify", "writing", "اكتب بالإنجليزي: خليني أتأكد إني فاهم صح.",
    ["Let me make sure I have this right"], ["Let me make sure I have this right.", "let me check i understand"],
    "make sure", "صح.", {"word-order": "Let me make sure I have this right."}, ["word-order"])
 ],
 "write": {
  "prompt": "اكتب 40-70 كلمة: شكوى مبهمة. اسأل سؤالين يضيّقوا، وأعد صياغة اللي فهمته، واسأل «صح؟».",
  "model": "I can help with that. Does the app open and stop, or does it open and something specific fails? So the app opens and the payment page is blank, and it started yesterday. Does that happen every time, or only on one card? Let me make sure I have this right before I check the account.",
  "rubric": {"objectiveId": "obj.sv.clarify", "minWords": 40, "maxWords": 70,
    "requiredPhrases": ["?"],
    "linkers": ["or", "so", "and", "before"],
    "structures": [{"re": "\\b(does|is it|or)\\b", "label": "سؤال باختيارين"},
                   {"re": "\\b(so |let me make sure|is that right)\\b", "label": "تأكيد"}]},
  "checklist": ["سؤالين بيضيّقوا", "إعادة صياغة", "سؤال تأكيد", "من غير حل قبل الفهم"]
 },
 "mastery": [
  P("sv03.s8.a1", "obj.sv.clarify", "speaking", "أي سؤال أسرع في التشخيص؟",
    ["Does it fail on the payment page or on the login page?", "Describe the problem please.", "Is the app updated?"],
    "Does it fail on the payment page or on the login page?",
    "اختيارين", "صح.", {"meaning": "السؤال المفتوح بيعيد نفس الشكوى، وسؤال الحل بدري."}),
  T("sv03.s8.a2", "type_sentence", "obj.sv.clarify", "writing", "اكتب بالإنجليزي: ده بيحصل كل مرة ولا مرة واحدة؟",
    ["Does that happen every time or once"], ["Does that happen every time or once?", "does it happen every time or just once"],
    "every time or once", "صح.", {"word-order": "Does that happen every time or once?"}, ["word-order"]),
  T("sv03.s8.a3", "transform", "obj.sv.clarify", "writing", "حوّل لإعادة الصياغة: The payment page is blank.",
    ["So the payment page is blank"], ["So the payment page is blank.", "so the payment page is blank is that right"],
    "So + إعادة الصياغة", "صح.", {"meaning": "«So» بتعلن إنك بتعيد اللي فهمته."}, ["meaning"]),
  B("sv03.s8.a4", "obj.sv.clarify", "speaking", "رتّب التأكيد",
    ["let", "me", "make", "sure", "I", "have", "this", "right"], "let me make sure I have this right",
    "make sure", "صح.", {"word-order": "Let me make sure I have this right."}),
  P("sv03.s8.a5", "obj.sv.clarify", "speaking", "العميل قال «إنت مش فاهم». أي رد؟",
    ["You are right, let me start again. When did it stop working?", "I understand very well.", "I will transfer you."],
    "You are right, let me start again. When did it stop working?",
    "قبول + سؤال جديد", "صح.", {"meaning": "الدفاع أو التحويل بيخسروا العميل."})
 ]
}),

lesson({
 "id": "sv04", "week": 1, "day": 4, "family": "empathy", "level": "B1", "minutes": 10,
 "title": "التعاطف من غير اعتذار زيادة",
 "outcome": "تعترف بمشكلة العميل وإحساسه، وتوعد بحاجة تقدر تعملها، من غير «آسف» خمس مرات",
 "objective": "تعبّر عن التعاطف بجملة واحدة وبوعد محدد",
 "scene": "مكالمة، عميل متضايق من تأخير",
 "dialogue": [
  ("This is the third time I call. Nobody fixed it.", "دي تالت مرة أتصل. محدش صلّح حاجة."),
  ("I can see that, and I am sorry you had to call three times.", "شايف ده، وآسف إنك اتصلت تلات مرات."),
  ("So what are you going to do?", "طيب هتعمل إيه؟"),
  ("I will open a priority case now and call you back today before six.", "هفتح حالة بأولوية دلوقتي، وهتصل بيك النهارده قبل 6."),
  ("Okay. That is the first clear answer.", "تمام. ده أول رد واضح.")
 ],
 "situation_activities": [P("sv04.s2.a1", "obj.sv.empathy", "listening",
  "العميل قال «دي تالت مرة». أي رد؟",
  ["I can see that, and I am sorry you had to call three times.",
   "I am so sorry, I am really very sorry about this, sorry.",
   "That is not my department."],
  "I can see that, and I am sorry you had to call three times.",
  "اعتراف + اعتذار واحد",
  "صح. الاعتراف بيقول إنك شفت السجل، والاعتذار مرة واحدة بيفضل معتبر.",
  {"meaning": "الاعتذار المتكرر بيبان شكلي، والتحويل بيسيب العميل في نفس المكان."})],
 "input_intro": "خمس جمل تعاطف بتشتغل.",
 "items": [
  ("I can see that you called three times.", "شايف إنك اتصلت تلات مرات.", "i can see that"),
  ("I am sorry you had to call again.", "آسف إنك اضطريت تتصل تاني.", "i am sorry"),
  ("I understand why that is frustrating.", "فاهم ليه ده بيضايق.", "i understand why"),
  ("I will open a priority case now.", "هفتح حالة بأولوية دلوقتي.", "priority case"),
  ("I will call you back today before six.", "هتصل بيك النهارده قبل 6.", "call you back")
 ],
 "notes": [
  {"id": "note.sv.empathy", "title": "اعتراف + اعتذار واحد + وعد",
   "rule": "التعاطف تلات حاجات: قول إنك شفت اللي حصل، اعتذر مرة، ووعد بحاجة تقدر تعملها. «آسف» من غير وعد بتقرأ فراغ.",
   "pair": [{"en": "I can see that, and I am sorry you had to call three times. I will open a priority case now.", "ar": "شايف ده، وآسف إنك اتصلت تلات مرات. هفتح حالة بأولوية دلوقتي."},
            {"en": "I am very sorry, sorry about that.", "ar": "آسف جداً، آسف على ده."}],
   "arabic": "الوعد هو اللي بيحوّل الاعتذار لفعل.",
   "error": "الغلط الشائع: اعتذار متكرر من غير خطوة."},
  {"id": "note.sv.promise", "title": "وعد محدد بوقت، مش «هنحلها»",
   "rule": "«I will call you back today before six» وعد قابل للتحقق. «We will look into it» مش وعد، ومش بيطمّن.",
   "pair": [{"en": "I will call you back today before six.", "ar": "هتصل بيك النهارده قبل 6."},
            {"en": "We will look into it.", "ar": "هنبص فيها."}],
   "arabic": "الوقت بيفرق بين وعد وكلام.",
   "error": "الغلط الشائع: وعد من غير وقت، فالعميل بيفضل معلّق."}
 ],
 "guided": [
  T("sv04.s5.a1", "type_sentence", "obj.sv.empathy", "writing", "اكتب بالإنجليزي: فاهم ليه ده بيضايق.",
    ["I understand why that is frustrating"], ["I understand why that is frustrating.", "i understand why this is frustrating"],
    "I understand why…", "صح.", {"word-order": "I understand why that is frustrating."}, ["word-order"]),
  B("sv04.s5.a2", "obj.sv.empathy", "speaking", "رتّب الوعد",
    ["I", "will", "call", "you", "back", "today", "before", "six"], "I will call you back today before six",
    "will + وقت", "صح.", {"word-order": "I will call you back today before six."}),
  P("sv04.s5.a3", "obj.sv.empathy", "speaking", "أي جملة تعاطف بتعدّي؟",
    ["I am sorry you had to call again. I will open a priority case now.", "Sorry, sorry, really sorry.", "That is not my department."],
    "I am sorry you had to call again. I will open a priority case now.",
    "اعتذار + فعل", "صح.", {"meaning": "التكرار بيسيب الفراغ، والتحويل بيسيب العميل."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("sv04.s6.a1", "type_sentence", "obj.sv.empathy", "writing", "اكتب بالإنجليزي: هفتح حالة بأولوية.",
    ["I will open a priority case"], ["I will open a priority case.", "i am opening a priority case"],
    "priority case", "صح.", {"word-order": "I will open a priority case."}, ["word-order"]),
  T("sv04.s6.a2", "type_sentence", "obj.sv.empathy", "writing", "اكتب بالإنجليزي: شايف إنك اتصلت تلات مرات.",
    ["I can see that you called three times"], ["I can see that you called three times.", "i see you called 3 times"],
    "I can see that…", "صح.", {"word-order": "I can see that you called three times."}, ["word-order"])
 ],
 "write": {
  "prompt": "اكتب 40-70 كلمة: عميل اتصل تالت مرة. اعترف، اعتذر مرة، ووعد بخطوة بوقت، وقول إيه اللي هيحصل بعد كده.",
  "model": "I can see that you called three times, and I am sorry you had to. I understand why that is frustrating. I will open a priority case now and call you back today before six. If I cannot reach you, I will write to the email on the account.",
  "rubric": {"objectiveId": "obj.sv.empathy", "minWords": 40, "maxWords": 70,
    "requiredPhrases": ["i"],
    "linkers": ["and", "if", "so"],
    "structures": [{"re": "\\b(i am sorry|i understand|i can see)\\b", "label": "تعاطف"},
                   {"re": "\\b(i will|today|before|by)\\b", "label": "وعد بوقت"}]},
  "checklist": ["اعترفت باللي حصل", "اعتذار مرة واحدة", "وعد بوقت", "خطة لو مقدرتش"]
 },
 "mastery": [
  P("sv04.s8.a1", "obj.sv.empathy", "speaking", "أي رد بيهدّي عميل غضبان؟",
    ["I can see that you called three times, and I will open a priority case now.", "Calm down please.", "I am sorry, sorry, sorry."],
    "I can see that you called three times, and I will open a priority case now.",
    "اعتراف + فعل", "صح.", {"meaning": "«اهدى» بترفع الغضب، والتكرار بيسيب فراغ."}),
  T("sv04.s8.a2", "type_sentence", "obj.sv.empathy", "writing", "اكتب بالإنجليزي: آسف إنك اضطريت تتصل تاني.",
    ["I am sorry you had to call again"], ["I am sorry you had to call again.", "i am sorry that you had to call again"],
    "sorry you had to", "صح.", {"word-order": "I am sorry you had to call again."}, ["word-order"]),
  T("sv04.s8.a3", "transform", "obj.sv.empathy", "writing", "حوّل لوعد بوقت: We will look into it.",
    ["I will check it and call you back before six"],
    ["I will check it and call you back before six.", "i will check it today and call you back"],
    "فعل + وقت", "صح.", {"meaning": "الوعد محتاج وقت."}, ["meaning"]),
  B("sv04.s8.a4", "obj.sv.empathy", "speaking", "رتّب الاعتراف",
    ["I", "can", "see", "that", "you", "called", "three", "times"], "I can see that you called three times",
    "I can see that…", "صح.", {"word-order": "I can see that you called three times."}),
  P("sv04.s8.a5", "obj.sv.empathy", "speaking", "العميل قال «كلامك مش مقنع». أي رد؟",
    ["That is fair. Here is exactly what I will do, and when.", "I promise it will be fixed.", "You have to understand our process."],
    "That is fair. Here is exactly what I will do, and when.",
    "قبول + تفاصيل", "صح.", {"meaning": "الوعود العامة و«افهم إجراءاتنا» بيزيدوا الغضب."})
 ]
}),
]

LESSONS += [
lesson({
 "id": "sv05", "week": 1, "day": 5, "family": "refuse", "level": "B1", "minutes": 11,
 "title": "رفض سياسة: طريقتين تقول لأ",
 "outcome": "ترفض طلب مرفوض بالسياسة، وتفضل محتفظ بالعميل، وتعرض بديل مشروع",
 "objective": "ترفض بحد واضح وبديل، من غير «لأ» جافة",
 "scene": "مكالمة، العميل عايز استرداد بعد المدة",
 "dialogue": [
  ("I want my money back. I bought it five months ago.", "عايز فلوسي ترجع. اشتريته من 5 شهور."),
  ("I can see the order. The refund window is thirty days, so I cannot refund it now.", "شايف الطلب. مدة الاسترداد 30 يوم، فمش بقدر أرجّع الفلوس دلوقتي."),
  ("So you are saying no.", "يعني بتقول لأ."),
  ("Yes, for the refund. What I can do is a repair under warranty, or a credit note.", "أيوه، للاسترداد. اللي أقدر أعمله إصلاح تحت الضمان، أو رصيد."),
  ("The repair is better.", "الإصلاح أحسن.")
 ],
 "situation_activities": [P("sv05.s2.a1", "obj.sv.refuse", "listening",
  "لازم ترفض الاسترداد. أي رد أحسن؟",
  ["I cannot refund it now. What I can do is a repair under warranty, or a credit note.",
   "No, that is not possible.",
   "I will ask my manager, maybe he says yes."],
  "I cannot refund it now. What I can do is a repair under warranty, or a credit note.",
  "حد + بديل",
  "صح. الرفض اللي معاه بديل بيتقرأ خدمة، مش رفض.",
  {"meaning": "«لأ» لوحدها بتقفل، و«هسأل المدير» بتوعد بحاجة مش مضمونة."})],
 "input_intro": "خمس جمل من رفض محترم.",
 "items": [
  ("The refund window is thirty days.", "مدة الاسترداد 30 يوم.", "the refund window"),
  ("I cannot refund it now.", "مش بقدر أرجّع الفلوس دلوقتي.", "i cannot"),
  ("What I can do is a repair under warranty.", "اللي أقدر أعمله إصلاح تحت الضمان.", "what i can do"),
  ("I can offer a credit note instead.", "أقدر أعرض رصيد بدل كده.", "credit note"),
  ("Which of the two works better for you?", "أنهي واحد يناسبك أكتر؟", "which of the two")
 ],
 "notes": [
  {"id": "note.sv.refuse", "title": "رفض بحد + بديل + اختيار",
   "rule": "الرفض تلات حاجات: الحد («the window is thirty days»)، البديل («what I can do is…»)، والاختيار («which works better?»). الاختيار بيرجّع للعميل إحساس إنه ماسك حاجة.",
   "pair": [{"en": "I cannot refund it now. What I can do is a repair under warranty.", "ar": "مش بقدر أرجّع الفلوس دلوقتي. اللي أقدر أعمله إصلاح تحت الضمان."},
            {"en": "No, that is not possible.", "ar": "لأ، ده مش ممكن."}],
   "arabic": "حد + بديل + اختيار.",
   "error": "الغلط الشائع: «لأ» من غير بديل، أو وعد بموافقة المدير."},
  {"id": "note.sv.cannot", "title": "cannot أحسن من «we do not»",
   "rule": "«I cannot refund it» عن إجراء، و«we do not refund» عن سياسة قاسية. الأول بيخليك انت اللي بتحاول، والتاني بيخلي الشركة هي الحاجز.",
   "pair": [{"en": "I cannot refund it now.", "ar": "مش بقدر أرجّع الفلوس دلوقتي."},
            {"en": "We do not refund anything.", "ar": "إحنا مش بنرجّع فلوس."}],
   "arabic": "«مش بقدر» ألطف من «إحنا مش بنعمل».",
   "error": "الغلط الشائع: صيغة الشركة الجافة."}
 ],
 "guided": [
  T("sv05.s5.a1", "type_sentence", "obj.sv.refuse", "writing", "اكتب بالإنجليزي: اللي أقدر أعمله إصلاح تحت الضمان.",
    ["What I can do is a repair under warranty"],
    ["What I can do is a repair under warranty.", "what i can do is repair it under warranty"],
    "What I can do is…", "صح.", {"word-order": "What I can do is a repair under warranty."}, ["word-order"]),
  B("sv05.s5.a2", "obj.sv.refuse", "speaking", "رتّب الحد",
    ["the", "refund", "window", "is", "thirty", "days"], "the refund window is thirty days",
    "the window is…", "صح.", {"word-order": "the refund window is thirty days."}),
  P("sv05.s5.a3", "obj.sv.refuse", "speaking", "أي جملة بتقفل الرفض صح؟",
    ["I cannot refund it, but I can offer a repair or a credit note. Which works better?",
     "We do not refund anything.",
     "I will see what I can do, call us next week."],
    "I cannot refund it, but I can offer a repair or a credit note. Which works better?",
    "حد + بديل + اختيار", "صح.", {"meaning": "التانية جافة، والتالتة بتسيب العميل معلّق."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("sv05.s6.a1", "type_sentence", "obj.sv.refuse", "writing", "اكتب بالإنجليزي: مش بقدر أرجّع الفلوس دلوقتي.",
    ["I cannot refund it now"], ["I cannot refund it now.", "i can not refund it now"],
    "cannot … now", "صح.", {"verb-form": "cannot refund."}, ["verb-form"]),
  T("sv05.s6.a2", "type_sentence", "obj.sv.refuse", "writing", "اكتب بالإنجليزي: أنهي واحد يناسبك أكتر؟",
    ["Which of the two works better for you"], ["Which of the two works better for you?", "which one works better for you"],
    "Which works better?", "صح.", {"word-order": "Which of the two works better for you?"}, ["word-order"])
 ],
 "write": {
  "prompt": "اكتب 40-70 كلمة: عميل طالب استرداد بعد المدة. ارفض بحد، اده بديلين، واطلب منه يختار.",
  "model": "I can see the order. The refund window is thirty days, so I cannot refund it now. What I can do is a repair under warranty, or a credit note for the same amount. Which of the two works better for you?",
  "rubric": {"objectiveId": "obj.sv.refuse", "minWords": 40, "maxWords": 70,
    "requiredPhrases": ["?"],
    "linkers": ["so", "or", "but", "and"],
    "structures": [{"re": "\\b(i cannot|cannot refund|window)\\b", "label": "حد"},
                   {"re": "\\b(what i can do|i can offer|instead)\\b", "label": "بديل"}]},
  "checklist": ["حد واضح", "بديلين", "طلب اختيار", "من غير «لأ» جافة"]
 },
 "mastery": [
  P("sv05.s8.a1", "obj.sv.refuse", "speaking", "أي رفض بيحافظ على العميل؟",
    ["I cannot refund it, but I can offer a repair. Which works better?", "We do not refund.", "I will ask my manager and call you."],
    "I cannot refund it, but I can offer a repair. Which works better?",
    "حد + بديل + اختيار", "صح.", {"meaning": "التانية جافة، والتالتة وعد مش مضمون."}),
  T("sv05.s8.a2", "type_sentence", "obj.sv.refuse", "writing", "اكتب بالإنجليزي: أقدر أعرض رصيد بدل كده.",
    ["I can offer a credit note instead"], ["I can offer a credit note instead.", "i can offer a credit instead"],
    "instead", "صح.", {"word-order": "I can offer a credit note instead."}, ["word-order"]),
  T("sv05.s8.a3", "transform", "obj.sv.refuse", "writing", "حوّل للصيغة اللي فيها بديل: No refund.",
    ["I cannot refund it, but I can repair it"],
    ["I cannot refund it, but I can repair it.", "i cannot refund it but i can offer a repair"],
    "cannot … but I can…", "صح.", {"meaning": "الرفض لازم معاه بديل."}, ["meaning"]),
  B("sv05.s8.a4", "obj.sv.refuse", "speaking", "رتّب البديل",
    ["what", "I", "can", "do", "is", "a", "repair"], "what I can do is a repair",
    "What I can do is…", "صح.", {"word-order": "What I can do is a repair."}),
  P("sv05.s8.a5", "obj.sv.refuse", "speaking", "العميل قال «عايز أكلم مديرك». أي رد؟",
    ["Of course. I will ask my team lead to review it, and I will call you today with the answer.", "My manager will say the same.", "There is no manager."],
    "Of course. I will ask my team lead to review it, and I will call you today with the answer.",
    "قبول + خطوة بوقت", "صح.", {"meaning": "الرفض والتقليل بيصعّبوا الموقف."})
 ]
}),

lesson({
 "id": "sv06", "week": 2, "day": 1, "family": "escalate", "level": "B1", "minutes": 11,
 "title": "تصعيد بتسليم بيوصل كامل",
 "outcome": "تصعّد حالة لمستوى تاني بتسليم خمس سطور: المشكلة، اللي اتعمل، اللي محتاج، والموعد",
 "objective": "تكتب تسليم تصعيد كامل عشان اللي بعدك يكمّل من غير ما يبدأ من الأول",
 "scene": "شاشة تيكت، وبتحوّله لفريق تاني",
 "dialogue": [
  ("This needs L2. Can you pass it?", "دي محتاجة فريق تاني. تقدر تحوّلها؟"),
  ("Yes. I will write the handover now: what the customer wants, what I checked, and what L2 needs to do.", "أيوه. هكتب التسليم دلوقتي: العميل عايز إيه، أنا شيكت على إيه، والفريق التاني يعمل إيه."),
  ("Include the reference and the deadline.", "حط الرقم المرجعي والموعد."),
  ("Done: reference 402-719, and the customer needs an answer by tomorrow noon.", "تمام: المرجع 402-719، والعميل محتاج رد بكرة الضهر.")
 ],
 "situation_activities": [P("sv06.s2.a1", "obj.sv.escalate", "listening",
  "أي تسليم بيمنع اللي بعده من إنه يبدأ من الأول؟",
  ["The customer wants X, I checked Y and Z, L2 needs to do W by tomorrow noon.",
   "Please help this customer, he is angry.",
   "See previous notes."],
  "The customer wants X, I checked Y and Z, L2 needs to do W by tomorrow noon.",
  "المطلوب + اللي اتعمل + المطلوب من اللي بعده + الموعد",
  "صح. ده التسليم اللي بيوصل كامل.",
  {"meaning": "«ساعده» و«شوف الملاحظات» بيخلّوا اللي بعده يعيد كل الشغل."})],
 "input_intro": "خمس جمل من تسليم تصعيد.",
 "items": [
  ("The customer wants a refund for order 402.", "العميل عايز استرداد لطلب 402.", "the customer wants"),
  ("I checked the payment and the delivery date.", "شيكت على الدفع وتاريخ التسليم.", "i checked"),
  ("L2 needs to approve the refund manually.", "الفريق التاني محتاج يوافق على الاسترداد يدوي.", "l2 needs to"),
  ("The customer needs an answer by tomorrow noon.", "العميل محتاج رد بكرة الضهر.", "by tomorrow noon"),
  ("Everything is in the notes below.", "كل حاجة في الملاحظات تحت.", "in the notes")
 ],
 "notes": [
  {"id": "note.sv.handover", "title": "التسليم خمس سطور",
   "rule": "العميل عايز إيه، اللي عملته، اللي لقيته، اللي محتاج من الفريق التاني، والموعد. أي سطر ناقص بيرجّع الشغل خطوة.",
   "pair": [{"en": "The customer wants a refund for order 402. I checked the payment and the delivery date. L2 needs to approve it manually by tomorrow noon.", "ar": "العميل عايز استرداد لطلب 402. شيكت على الدفع والتسليم. الفريق التاني يوافق يدوي بكرة الضهر."},
            {"en": "Please help, customer is angry.", "ar": "ساعد لو سمحت، العميل غضبان."}],
   "arabic": "خمس سطور بتوفر نص ساعة على اللي بعدك.",
   "error": "الغلط الشائع: تسليم فيه الإحساس من غير المعلومات."},
  {"id": "note.sv.reference", "title": "الرقم المرجعي والموعد",
   "rule": "أي تصعيد بيحتاج رقم مرجعي وموعد. من غيرهم الحالة بتدخل الطابور وتتنسى.",
   "pair": [{"en": "Reference 402-719, answer needed by tomorrow noon.", "ar": "المرجع 402-719، الرد مطلوب بكرة الضهر."},
            {"en": "As soon as possible.", "ar": "في أقرب وقت."}],
   "arabic": "رقم + وقت = حالة مش هتتنسى.",
   "error": "الغلط الشائع: «ASAP» من غير تاريخ."}
 ],
 "guided": [
  T("sv06.s5.a1", "type_sentence", "obj.sv.escalate", "writing", "اكتب بالإنجليزي: الفريق التاني محتاج يوافق على الاسترداد.",
    ["L2 needs to approve the refund"], ["L2 needs to approve the refund.", "the team needs to approve the refund"],
    "needs to + الفعل", "صح.", {"word-order": "L2 needs to approve the refund."}, ["word-order"]),
  B("sv06.s5.a2", "obj.sv.escalate", "writing", "رتّب الموعد",
    ["the", "customer", "needs", "an", "answer", "by", "tomorrow", "noon"], "the customer needs an answer by tomorrow noon",
    "by + وقت", "صح.", {"word-order": "the customer needs an answer by tomorrow noon."}),
  P("sv06.s5.a3", "obj.sv.escalate", "writing", "أي تسليم بيشتغل؟",
    ["Wants: refund. Checked: payment, delivery. Needed: manual approval. By: tomorrow noon.",
     "Customer is very angry, please call him.",
     "Same as before, see notes."],
    "Wants: refund. Checked: payment, delivery. Needed: manual approval. By: tomorrow noon.",
    "أربع معلومات", "صح.", {"meaning": "الإحساس من غير معلومات بيضيّع وقت."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("sv06.s6.a1", "type_sentence", "obj.sv.escalate", "writing", "اكتب بالإنجليزي: شيكت على الدفع وتاريخ التسليم.",
    ["I checked the payment and the delivery date"], ["I checked the payment and the delivery date.", "i checked the payment and delivery date"],
    "I checked…", "صح.", {"verb-form": "checked."}, ["verb-form"]),
  T("sv06.s6.a2", "type_sentence", "obj.sv.escalate", "writing", "اكتب بالإنجليزي: كل حاجة في الملاحظات.",
    ["Everything is in the notes"], ["Everything is in the notes.", "everything is in the notes below"],
    "Everything is in…", "صح.", {"word-order": "Everything is in the notes."}, ["word-order"])
 ],
 "write": {
  "prompt": "اكتب 40-70 كلمة: تسليم تصعيد لطلب استرداد. خمس سطور: المطلوب، اللي شيكت عليه، اللي محتاجه، الرقم المرجعي، والموعد.",
  "model": "The customer wants a refund for order 402-719. I checked the payment and the delivery date, and both are correct. L2 needs to approve the refund manually. The customer needs an answer by tomorrow noon, and he asked to be called, not emailed.",
  "rubric": {"objectiveId": "obj.sv.escalate", "minWords": 40, "maxWords": 70,
    "requiredPhrases": ["i checked"],
    "linkers": ["and", "but", "so"],
    "structures": [{"re": "\\b(needs to|i checked|wants)\\b", "label": "معلومات"},
                   {"re": "\\b(\\d{2,}|by tomorrow|noon|monday)\\b", "label": "مرجع وموعد"}]},
  "checklist": ["المطلوب", "اللي شيكت عليه", "المطلوب من الفريق التاني", "رقم مرجعي وموعد"]
 },
 "mastery": [
  P("sv06.s8.a1", "obj.sv.escalate", "writing", "أي تسليم بيمنع إعادة الشغل؟",
    ["Checked: payment ok, delivery late. Needed: manual refund. By: tomorrow noon.", "Please handle this customer.", "Customer angry, urgent."],
    "Checked: payment ok, delivery late. Needed: manual refund. By: tomorrow noon.",
    "معلومات + موعد", "صح.", {"meaning": "التاني والتالت إحساس من غير معلومات."}),
  T("sv06.s8.a2", "type_sentence", "obj.sv.escalate", "writing", "اكتب بالإنجليزي: محتاج رد بكرة الضهر.",
    ["I need an answer by tomorrow noon"], ["I need an answer by tomorrow noon.", "i need the answer by tomorrow noon"],
    "by + وقت", "صح.", {"word-order": "I need an answer by tomorrow noon."}, ["word-order"]),
  T("sv06.s8.a3", "transform", "obj.sv.escalate", "writing", "حوّل لصيغة التسليم: The customer is angry.",
    ["The customer is angry and needs a refund decision by tomorrow"],
    ["The customer is angry and needs a refund decision by tomorrow.", "the customer is angry and wants a refund by tomorrow"],
    "الحالة + المطلوب + الوقت", "صح.", {"meaning": "الإحساس لوحده مش تسليم."}, ["meaning"]),
  B("sv06.s8.a4", "obj.sv.escalate", "writing", "رتّب التسليم",
    ["L2", "needs", "to", "approve", "the", "refund"], "L2 needs to approve the refund",
    "needs to", "صح.", {"word-order": "L2 needs to approve the refund."}),
  P("sv06.s8.a5", "obj.sv.escalate", "writing", "الحالة اتأخرت والعميل بيتصل تاني. أي تسليم صح؟",
    ["Re-opened: same order, second call today. Checked again, still waiting for L2. Promised a call at 5.", "Customer called again, angry.", "No new information."],
    "Re-opened: same order, second call today. Checked again, still waiting for L2. Promised a call at 5.",
    "جديد + موعد", "صح.", {"meaning": "«مفيش جديد» مش تسليم، والغضب مش معلومة."})
 ]
}),

lesson({
 "id": "sv07", "week": 2, "day": 2, "family": "close", "level": "B1", "minutes": 10,
 "title": "الإقفال: تأكيد، خطوة جاية، واحتياطي",
 "outcome": "تقفل المحادثة بتأكيد اللي اتفق عليه، والخطوة الجاية، وإيه اللي يحصل لو ما حصلش",
 "objective": "تقفل بثلاث حاجات: اللي اتفقنا عليه، الخطوة الجاية، والاحتياطي",
 "scene": "آخر 30 ثانية في المكالمة",
 "dialogue": [
  ("So it is fixed?", "يعني اتحلت؟"),
  ("Yes. I applied the credit, and it shows on the account now.", "أيوه. طبّقت الرصيد، وباين على الحساب دلوقتي."),
  ("And if it does not show tomorrow?", "ولو مبانش بكرة؟"),
  ("Then call us and ask for me, Hana, with this reference: 402-719.", "يبقى اتصل بينا واطلب هناء، بالرقم ده: 402-719."),
  ("Good. Thank you.", "تمام. شكراً.")
 ],
 "situation_activities": [P("sv07.s2.a1", "obj.sv.close", "listening",
  "العميل سأل «ولو مبانش؟». أي رد بيسدّ؟",
  ["Then call us and ask for me with this reference: 402-719.", "It will show.", "I do not know."],
  "Then call us and ask for me with this reference: 402-719.",
  "احتياطي برقم واسم",
  "صح. الاحتياطي هو اللي بيخلي العميل مطمّن.",
  {"meaning": "«هيظهر» وعد من غير خطة، و«معرفش» بتسيب المكالمة معلّقة."})],
 "input_intro": "أربع جمل من إقفال محترف.",
 "items": [
  ("I applied the credit and it shows now.", "طبّقت الرصيد وباين دلوقتي.", "i applied"),
  ("So the balance is correct now.", "يعني الرصيد صح دلوقتي.", "the balance is correct"),
  ("If it does not show by tomorrow, call us.", "لو مبانش بكرة، اتصل بينا.", "if it does not show"),
  ("Ask for me with this reference.", "اطلبني بالرقم ده.", "ask for me")
 ],
 "notes": [
  {"id": "note.sv.close", "title": "الإقفال: تأكيد + خطوة + احتياطي",
   "rule": "التأكيد («the balance is correct now»)، الخطوة الجاية («the email arrives today»)، والاحتياطي («if it does not arrive, call us with this reference»). التلاتة مع بعض بيقفلوا المكالمة.",
   "pair": [{"en": "If it does not show by tomorrow, call us and ask for me.", "ar": "لو مبانش بكرة، اتصل بينا واطلبني."},
            {"en": "It should be fine.", "ar": "المفروض يبقى تمام."}],
   "arabic": "الاحتياطي بيحوّل الثقة لخطة.",
   "error": "الغلط الشائع: تقفل بـ«أي حاجة تانية؟» من غير تأكيد."},
  {"id": "note.sv.anything", "title": "«أي حاجة تانية؟» آخر سؤال، مش الأول",
   "rule": "السؤال ده بيتسأل بعد التأكيد والخطوة. لو اتسأل بدري، العميل بيرد «لأ» وبعدها يفتكر حاجة.",
   "pair": [{"en": "So the balance is correct now. Anything else I can check?", "ar": "يعني الرصيد صح دلوقتي. فيه حاجة تانية أشوفها؟"},
            {"en": "Anything else?", "ar": "حاجة تانية؟"}],
   "arabic": "التأكيد الأول، وبعدها السؤال.",
   "error": "الغلط الشائع: «أي حاجة تانية؟» وانت لسه مش قافل الأساسي."}
 ],
 "guided": [
  T("sv07.s5.a1", "type_sentence", "obj.sv.close", "writing", "اكتب بالإنجليزي: لو مبانش بكرة، اتصل بينا.",
    ["If it does not show by tomorrow, call us"],
    ["If it does not show by tomorrow, call us.", "if it does not appear by tomorrow call us"],
    "If + حاضر، الأمر", "صح.", {"word-order": "If it does not show by tomorrow, call us."}, ["word-order"]),
  B("sv07.s5.a2", "obj.sv.close", "speaking", "رتّب التأكيد",
    ["so", "the", "balance", "is", "correct", "now"], "so the balance is correct now",
    "So + التأكيد", "صح.", {"word-order": "So the balance is correct now."}),
  P("sv07.s5.a3", "obj.sv.close", "speaking", "أي إقفال كامل؟",
    ["The credit shows now. If it does not show by tomorrow, call us with this reference.", "It is fixed. Anything else?", "I think it works now."],
    "The credit shows now. If it does not show by tomorrow, call us with this reference.",
    "تأكيد + احتياطي", "صح.", {"meaning": "«أظن» و«اتحلت» من غير تأكيد بيخلّوا العميل مش متأكد."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("sv07.s6.a1", "type_sentence", "obj.sv.close", "writing", "اكتب بالإنجليزي: طبّقت الرصيد.",
    ["I applied the credit"], ["I applied the credit.", "i have applied the credit"], "applied", "صح.",
    {"verb-form": "applied."}, ["verb-form"]),
  T("sv07.s6.a2", "type_sentence", "obj.sv.close", "writing", "اكتب بالإنجليزي: اطلبني بالرقم ده.",
    ["Ask for me with this reference"], ["Ask for me with this reference.", "ask for me and give this reference"],
    "ask for me", "صح.", {"word-order": "Ask for me with this reference."}, ["word-order"])
 ],
 "write": {
  "prompt": "اكتب 40-70 كلمة: إقفال مكالمة. أكد اللي اتعمل، قول الخطوة الجاية، والاحتياطي لو ما حصلش.",
  "model": "So the credit is on the account now and the balance is correct. The confirmation email arrives today. If it does not show by tomorrow, call us and ask for me, Hana, with this reference: 402-719. Anything else I can check for you?",
  "rubric": {"objectiveId": "obj.sv.close", "minWords": 40, "maxWords": 70,
    "requiredPhrases": ["if"],
    "linkers": ["so", "if", "and", "then"],
    "structures": [{"re": "\\b(is correct|applied|shows now)\\b", "label": "تأكيد"},
                   {"re": "\\b(if it does not|reference|call us)\\b", "label": "احتياطي"}]},
  "checklist": ["تأكيد", "خطوة جاية", "احتياطي", "سؤال أخير في مكانه"]
 },
 "mastery": [
  P("sv07.s8.a1", "obj.sv.close", "speaking", "أي إقفال بيطمّن؟",
    ["It shows now. If it does not appear by tomorrow, call us with this reference.", "I think it is fixed.", "Anything else? Bye."],
    "It shows now. If it does not appear by tomorrow, call us with this reference.",
    "تأكيد + احتياطي", "صح.", {"meaning": "«أظن» مش تأكيد، و«حاجة تانية» من غير تأكيد بتقفل ناقص."}),
  T("sv07.s8.a2", "type_sentence", "obj.sv.close", "writing", "اكتب بالإنجليزي: الرصيد صح دلوقتي.",
    ["The balance is correct now"], ["The balance is correct now.", "the balance is right now"],
    "is correct", "صح.", {"verb-form": "is correct."}, ["verb-form"]),
  T("sv07.s8.a3", "transform", "obj.sv.close", "writing", "حوّل لاحتياطي: The email will arrive.",
    ["If the email does not arrive by tomorrow, call us"],
    ["If the email does not arrive by tomorrow, call us.", "if the email does not arrive tomorrow call us"],
    "If + does not…", "صح.", {"word-order": "If the email does not arrive by tomorrow, call us."}, ["word-order"]),
  B("sv07.s8.a4", "obj.sv.close", "speaking", "رتّب الخطوة الجاية",
    ["the", "email", "arrives", "today"], "the email arrives today", "خطوة بوقت", "صح.",
    {"word-order": "The email arrives today."}),
  P("sv07.s8.a5", "obj.sv.close", "speaking", "العميل قال «أنا مش مطمّن». أي رد؟",
    ["That is fair. Let me read the credit back to you, and here is what to do if it does not show.", "It will be fine.", "You can trust us."],
    "That is fair. Let me read the credit back to you, and here is what to do if it does not show.",
    "تأكيد + احتياطي", "صح.", {"meaning": "طمأنة بالكلام مش طمأنة."})
 ]
}),

lesson({
 "id": "sv08", "week": 2, "day": 3, "family": "numbers", "level": "B1", "minutes": 11,
 "title": "الأرقام والإيميلات: اقرا عليهم واتهجّى",
 "outcome": "تقرا رقم أو إيميل أو مرجع على العميل صح، وتتهجى بالكلمات، وتتأكد",
 "objective": "تنقل رقم أو إيميل بدون غلطة، وتتأكد منه",
 "scene": "مكالمة، وانت بتاخد بيانات",
 "dialogue": [
  ("The order number is four-oh-two, seven-one-nine.", "رقم الطلب أربعة-صفر-اتنين، سبعة-واحد-تسعة."),
  ("Let me read that back: four-oh-two, seven-one-nine. Is that right?", "خليني أقرا عليك: 402، 719. صح؟"),
  ("Yes. And the email is adel dot hassan at gmail dot com.", "أيوه. والإيميل adel.hassan@gmail.com."),
  ("A for Alpha, D for Delta, E for Echo, L for Lima? Or A-D-E-L?", "A لـ Alpha، D لـ Delta، E لـ Echo، L لـ Lima؟ ولا A-D-E-L؟"),
  ("Just A-D-E-L.", "A-D-E-L بس.")
 ],
 "situation_activities": [P("sv08.s2.a1", "obj.sv.numbers", "listening",
  "خدت رقم على التليفون. أي خطوة بعدها؟",
  ["I read it back in groups: four-oh-two, seven-one-nine.", "I write it and move on.", "I ask him to repeat it three times."],
  "I read it back in groups: four-oh-two, seven-one-nine.",
  "قراءة عليهم بعد الكتابة",
  "صح. القراءة في مجموعات بتخلي الغلطة تبان قبل ما تفوت.",
  {"meaning": "الكتابة من غير تأكيد هي أكتر سبب لغلطة بيانات، والتكرار من غير مجموعات بيضايق."})],
 "input_intro": "أربع جمل لنقل بيانات.",
 "items": [
  ("Let me read that back.", "خليني أقرا عليك.", "read that back"),
  ("Four-oh-two, seven-one-nine.", "أربعة-صفر-اتنين، سبعة-واحد-تسعة.", "four-oh-two"),
  ("Is that right?", "صح كده؟", "is that right"),
  ("A for Alpha, D for Delta.", "A لـ Alpha، D لـ Delta.", "for alpha")
 ],
 "notes": [
  {"id": "note.sv.groups", "title": "الرقم بيتقري مجموعات",
   "rule": "الرقم الطويل بيتقري تلاتات أو اتنين: four-oh-two، seven-one-nine. الرقم كله في نفس واحد بيتلخبط.",
   "pair": [{"en": "Four-oh-two, seven-one-nine.", "ar": "أربعة-صفر-اتنين، سبعة-واحد-تسعة."},
            {"en": "Four hundred and two thousand seven hundred and nineteen.", "ar": "أربعمية واتنين ألف وسبعمية وتسعتاشر."}],
   "arabic": "مجموعات صغيرة = اللي بيكتب يلحق.",
   "error": "الغلط الشائع: قراءة الرقم كرقم كبير."},
  {"id": "note.sv.spell", "title": "التهجئة بالكلمات، والتأكيد بعدها",
   "rule": "«A for Alpha» بتفصل الحروف المتشابهة (B/P، M/N). وبعد التهجئة اقرا اللي كتبته للتأكيد.",
   "pair": [{"en": "B for Bravo, P for Papa.", "ar": "B لـ Bravo، P لـ Papa."},
            {"en": "B, P.", "ar": "B، P."}],
   "arabic": "الحرف لوحده بيتلخبط على الخط.",
   "error": "الغلط الشائع: تقول الحروف من غير كلمات."}
 ],
 "guided": [
  T("sv08.s5.a1", "type_sentence", "obj.sv.numbers", "writing", "اكتب بالإنجليزي: خليني أقرا عليك.",
    ["Let me read that back"], ["Let me read that back.", "let me read it back to you"], "read back", "صح.",
    {"word-order": "Let me read that back."}, ["word-order"]),
  B("sv08.s5.a2", "obj.sv.numbers", "speaking", "رتّب التهجئة",
    ["B", "for", "Bravo", "P", "for", "Papa"], "B for Bravo P for Papa", "حرف + كلمة", "صح.",
    {"word-order": "B for Bravo, P for Papa."}),
  P("sv08.s5.a3", "obj.sv.numbers", "listening", "إزاي تقرا 615 407؟",
    ["six-one-five, four-oh-seven", "six hundred and fifteen thousand four hundred and seven", "six, one, five, four, oh, seven"],
    "six-one-five, four-oh-seven", "مجموعات", "صح.", {"meaning": "المجموعات هي اللي بتتلحق وتتكتب صح."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("sv08.s6.a1", "type_sentence", "obj.sv.numbers", "writing", "اكتب بالإنجليزي: صح كده؟",
    ["Is that right"], ["Is that right?", "is that correct"], "Is that right?", "صح.",
    {"word-order": "Is that right?"}, ["word-order"]),
  T("sv08.s6.a2", "type_sentence", "obj.sv.numbers", "writing", "اكتب بالإنجليزي: الإيميل adel.hassan@gmail.com.",
    ["adel dot hassan at gmail dot com"], ["adel dot hassan at gmail dot com.", "adel.hassan at gmail dot com"],
    "dot / at", "صح.", {"vocabulary": "dot = نقطة، at = آت."}, ["vocabulary"])
 ],
 "write": {
  "prompt": "اكتب 40-70 كلمة: خدت رقم مرجعي وإيميل. اقراهم عليهم بمجموعات، اتهجى الاسم، واسأل «صح؟».",
  "model": "Let me read that back: the reference is four-oh-two, seven-one-nine. The email is adel dot hassan at gmail dot com. Is that right? And the name is A for Alpha, D for Delta, E for Echo, L for Lima. Thank you, I have it.",
  "rubric": {"objectiveId": "obj.sv.numbers", "minWords": 40, "maxWords": 70,
    "requiredPhrases": ["?"],
    "linkers": ["and", "so", "then"],
    "structures": [{"re": "\\b(read that back|for alpha|for delta|dot|at)\\b", "label": "نقل بيانات"},
                   {"re": "\\b(is that right|correct)\\b", "label": "تأكيد"}]},
  "checklist": ["قرأت الرقم بمجموعات", "تهجيت بالكلمات", "قلت الإيميل بالحروف", "سألت صح؟"]
 },
 "mastery": [
  P("sv08.s8.a1", "obj.sv.numbers", "listening", "أي قراءة للرقم 402719 صح؟",
    ["four-oh-two, seven-one-nine", "four hundred two thousand seven hundred nineteen", "four, zero, two, seven, one, nine"],
    "four-oh-two, seven-one-nine", "مجموعات", "صح.", {"meaning": "الرقم الكبير أو الحروف المنفردة بيتلخبطوا على الخط."}),
  T("sv08.s8.a2", "type_sentence", "obj.sv.numbers", "writing", "اكتب بالإنجليزي: A لـ Alpha، B لـ Bravo.",
    ["A for Alpha, B for Bravo"], ["A for Alpha, B for Bravo.", "a for alpha b for bravo"],
    "for + كلمة", "صح.", {"word-order": "A for Alpha, B for Bravo."}, ["word-order"]),
  T("sv08.s8.a3", "transform", "obj.sv.numbers", "writing", "حوّل للقراءة الصحيحة: 719",
    ["seven-one-nine"], ["seven-one-nine.", "seven one nine"], "رقم رقم", "صح.",
    {"meaning": "الرقم بيتقري أرقام."}, ["meaning"]),
  B("sv08.s8.a4", "obj.sv.numbers", "speaking", "رتّب التأكيد",
    ["let", "me", "read", "the", "email", "back", "to", "you"], "let me read the email back to you",
    "read back to you", "صح.", {"word-order": "Let me read the email back to you."}),
  P("sv08.s8.a5", "obj.sv.numbers", "speaking", "العميل قال «إنت كتبت غلط». أي رد؟",
    ["Thank you for checking. Let me read it again slowly, piece by piece.", "No, I wrote it correctly.", "It is the system."],
    "Thank you for checking. Let me read it again slowly, piece by piece.",
    "شكر + إعادة بطيئة", "صح.", {"meaning": "الدفاع بيسيب الغلطة، والنظام مش عذر."})
 ]
}),
]

LESSONS += [
lesson({
 "id": "sv09", "week": 2, "day": 4, "family": "register", "level": "B1", "minutes": 11,
 "title": "نفس الكلام في تلات قنوات: شات، إيميل، ورد عام",
 "outcome": "تكتب نفس الرد بثلاث مستويات: شات قصير، إيميل منظم، ورد عام على تقييم",
 "objective": "تغيّر شكل الرد حسب القناة، من غير ما تغيّر المعنى",
 "scene": "تلات قنوات لنفس الحالة",
 "dialogue": [
  ("Chat: the customer wants to know where the order is.", "شات: العميل عايز يعرف طلبه فين."),
  ("Shipped yesterday, arrives Thursday.", "اتشحن امبارح، بيوصل الخميس."),
  ("Same thing as an email?", "نفس الحاجة في إيميل؟"),
  ("Subject, two sentences, and the tracking reference.", "عنوان، جملتين، والرقم المرجعي للتتبع."),
  ("And as a public reply to a review?", "ورد عام على تقييم؟"),
  ("Acknowledge, fix, and invite them back. No order details in public.", "اعترف، صلّح، وادعوهم تاني. مفيش تفاصيل طلب في العلن.")
 ],
 "situation_activities": [P("sv09.s2.a1", "obj.sv.register", "listening",
  "الرد العام على تقييم — إيه اللي ممنوع فيه؟",
  ["Order numbers and personal details", "A thank you", "An invitation to come back"],
  "Order numbers and personal details",
  "الرد العام بيتقرأ من الكل",
  "صح. أي تفصيل شخصي في العلن بيبقى مشكلة أكبر من الشكوى.",
  {"meaning": "الشكر والدعوة جزء من الرد، لكن البيانات لأ."})],
 "input_intro": "أربع جمل من قنوات مختلفة.",
 "items": [
  ("Your order shipped yesterday and arrives Thursday.", "طلبك اتشحن امبارح وبيوصل الخميس.", "shipped"),
  ("Subject: your order 402-719", "الموضوع: طلبك 402-719", "subject"),
  ("Thank you for your review.", "شكراً على تقييمك.", "thank you for your review"),
  ("Please contact us privately so we can help.", "كلمنا على الخاص عشان نساعد.", "privately")
 ],
 "notes": [
  {"id": "note.sv.register", "title": "الشات قصير، الإيميل منظم، العام محترم",
   "rule": "الشات: جملة أو اتنين بلا تحيات. الإيميل: عنوان + جملتين + مرجع. الرد العام: شكر + حل + دعوة، ومن غير تفاصيل. المعنى واحد والشكل بيتغير.",
   "pair": [{"en": "Shipped yesterday, arrives Thursday.", "ar": "اتشحن امبارح، بيوصل الخميس."},
            {"en": "Dear customer, we are pleased to inform you that your order has been dispatched.", "ar": "عزيزي العميل، يسعدنا إبلاغك بأن طلبك تم شحنه."}],
   "arabic": "نفس المعلومة، شكل على قد القناة.",
   "error": "الغلط الشائع: إيميل رسمي في الشات، أو تفاصيل في رد عام."},
  {"id": "note.sv.public", "title": "الرد العام مش للعميل بس",
   "rule": "الرد العام بيقراه 500 واحد. لازم يقول إنكم بتخدموا، ويسيب التفاصيل للخاص.",
   "pair": [{"en": "Thank you for your review. Please contact us privately so we can help.", "ar": "شكراً على تقييمك. كلمنا على الخاص عشان نساعد."},
            {"en": "You ordered on the 3rd and the driver was late.", "ar": "انت طلبت يوم 3 والسواق اتأخر."}],
   "arabic": "العلن للشكل، والخاص للتفاصيل.",
   "error": "الغلط الشائع: الرد بالتفاصيل الشخصية في العلن."}
 ],
 "guided": [
  T("sv09.s5.a1", "type_sentence", "obj.sv.register", "writing", "اكتب بالإنجليزي (شات): اتشحن امبارح، بيوصل الخميس.",
    ["Shipped yesterday, arrives Thursday"], ["Shipped yesterday, arrives Thursday.", "it shipped yesterday and arrives thursday"],
    "قصير بلا تحيات", "صح.", {"word-order": "Shipped yesterday, arrives Thursday."}, ["word-order"]),
  B("sv09.s5.a2", "obj.sv.register", "writing", "رتّب جملة الرد العام",
    ["please", "contact", "us", "privately", "so", "we", "can", "help"], "please contact us privately so we can help",
    "خصوصية + مساعدة", "صح.", {"word-order": "Please contact us privately so we can help."}),
  P("sv09.s5.a3", "obj.sv.register", "writing", "أي رد مناسب لقناة الشات؟",
    ["Shipped yesterday, arrives Thursday. Reference 402-719.", "Dear Sir, we acknowledge receipt of your enquiry.", "We will look into your request in due course."],
    "Shipped yesterday, arrives Thursday. Reference 402-719.",
    "قصير + مرجع", "صح.", {"meaning": "الرسمي الزيادة في الشات بيبطّأ وبيقرأ آلي."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("sv09.s6.a1", "type_sentence", "obj.sv.register", "writing", "اكتب بالإنجليزي: شكراً على تقييمك.",
    ["Thank you for your review"], ["Thank you for your review.", "thanks for your review"],
    "review = تقييم", "صح.", {"vocabulary": "review."}, ["vocabulary"]),
  T("sv09.s6.a2", "type_sentence", "obj.sv.register", "writing", "اكتب بالإنجليزي: كلمنا على الخاص.",
    ["Please contact us privately"], ["Please contact us privately.", "contact us privately please"],
    "privately", "صح.", {"word-order": "Please contact us privately."}, ["word-order"])
 ],
 "write": {
  "prompt": "اكتب 50-90 كلمة: نفس الرد على تلات قنوات (شات، إيميل، رد عام) لطلب اتشحن وبيوصل الخميس.",
  "model": "Chat: Shipped yesterday, arrives Thursday. Reference 402-719. Email: Subject: your order 402-719. Your order shipped yesterday and arrives on Thursday. The tracking reference is 402-719. Public reply: Thank you for your review. We are sorry about the wait. Please contact us privately so we can help you today.",
  "rubric": {"objectiveId": "obj.sv.register", "minWords": 50, "maxWords": 90,
    "requiredPhrases": ["reference"],
    "linkers": ["and", "so", "because"],
    "structures": [{"re": "\\b(chat|email|public|subject)\\b", "label": "تلات قنوات"},
                   {"re": "\\b(privately|thank you for your review)\\b", "label": "الرد العام"}]},
  "checklist": ["شات قصير", "إيميل بعنوان ومرجع", "رد عام من غير تفاصيل", "المعنى واحد في التلاتة"]
 },
 "mastery": [
  P("sv09.s8.a1", "obj.sv.register", "writing", "أي رد مناسب للعلن؟",
    ["Thank you for your review. Please contact us privately so we can help.", "Your order 402-719 was late because the driver forgot it.", "We do not discuss reviews."],
    "Thank you for your review. Please contact us privately so we can help.",
    "شكر + خاص", "صح.", {"meaning": "التفاصيل بتضر، والرفض بيضر أكتر."}),
  T("sv09.s8.a2", "type_sentence", "obj.sv.register", "writing", "اكتب بالإنجليزي: طلبك بيوصل الخميس.",
    ["Your order arrives on Thursday"], ["Your order arrives on Thursday.", "your order will arrive on thursday"],
    "arrives on + يوم", "صح.", {"word-order": "Your order arrives on Thursday."}, ["word-order"]),
  T("sv09.s8.a3", "transform", "obj.sv.register", "writing", "حوّل لصيغة الشات القصيرة: We are pleased to inform you that the order has shipped.",
    ["Shipped yesterday, arrives Thursday"], ["Shipped yesterday, arrives Thursday.", "the order shipped yesterday and arrives thursday"],
    "قصير", "صح.", {"meaning": "الشات مش خطاب."}, ["meaning"]),
  B("sv09.s8.a4", "obj.sv.register", "writing", "رتّب عنوان الإيميل",
    ["subject", "your", "order", "four", "oh", "two"], "subject your order four oh two",
    "Subject:", "صح.", {"word-order": "Subject: your order 402."}),
  P("sv09.s8.a5", "obj.sv.register", "writing", "العميل كتب تقييم غاضب. أي رد أحسن؟",
    ["Thank you for telling us. We are sorry, and we would like to fix it. Please message us privately.", "The review is unfair.", "We cannot comment."],
    "Thank you for telling us. We are sorry, and we would like to fix it. Please message us privately.",
    "شكر + اعتذار + دعوة", "صح.", {"meaning": "الدفاع والرفض في العلن بيضاعفوا المشكلة."})
 ]
}),

lesson({
 "id": "sv10", "week": 2, "day": 5, "family": "log", "level": "B1", "minutes": 10,
 "title": "ملاحظة الإغلاق: خمس سطور تكفي اللي بعدك",
 "outcome": "تكتب ملاحظة إغلاق فيها المشكلة، اللي اتعمل، النتيجة، والخطوة الجاية",
 "objective": "تكتب ملاحظة تمنع إعادة الشغل",
 "scene": "آخر خطوة قبل ما تقفل التيكت",
 "dialogue": [
  ("You can close it now. Write the note first.", "تقدر تقفلها دلوقتي. اكتب الملاحظة الأول."),
  ("Caller said the card was charged twice. I found two charges and refunded the second.", "المتصل قال البطاقة اتخصمت مرتين. لقيت خصمين وارتجعت التاني."),
  ("Refund reference and date?", "رقم الاسترداد والتاريخ؟"),
  ("REF-8821, today. He will see it in three working days.", "REF-8821، النهارده. هيشوفه في 3 أيام عمل.")
 ],
 "situation_activities": [P("sv10.s2.a1", "obj.sv.log", "writing",
  "أي ملاحظة بتكفي اللي بعدك؟",
  ["Double charge found; refunded the second (REF-8821); customer sees it in three working days.",
   "Customer called about a problem, fixed.",
   "Angry customer, handled."],
  "Double charge found; refunded the second (REF-8821); customer sees it in three working days.",
  "المشكلة + الفعل + المرجع + المدة",
  "صح. أربع معلومات في سطرين.",
  {"meaning": "«اتحلت» و«اتعاملت معاه» مش معلومات، واللي بعدك هيعيد الشغل."})],
 "input_intro": "أربع جمل من ملاحظة إغلاق.",
 "items": [
  ("Caller said the card was charged twice.", "المتصل قال البطاقة اتخصمت مرتين.", "the card was charged twice"),
  ("I found two charges and refunded the second.", "لقيت خصمين وارتجعت التاني.", "refunded"),
  ("Reference REF-8821.", "المرجع REF-8821.", "reference"),
  ("He will see it in three working days.", "هيشوفه في 3 أيام عمل.", "working days")
 ],
 "notes": [
  {"id": "note.sv.log", "title": "الملاحظة: مشكلة، فعل، مرجع، مدة",
   "rule": "أربع حاجات: المشكلة بكلمات العميل، اللي عملته، المرجع، والمدة. من غير الأربعة، الحالة هتترجعلك تاني.",
   "pair": [{"en": "Double charge found; refunded the second (REF-8821); visible in three working days.", "ar": "خصم مكرر؛ ارتجعت التاني (REF-8821)؛ يبان في 3 أيام عمل."},
            {"en": "Problem solved.", "ar": "المشكلة اتحلت."}],
   "arabic": "الملاحظة بتتكلم للي بعدك، مش ليك.",
   "error": "الغلط الشائع: ملاحظة من غير مرجع ولا مدة."},
  {"id": "note.sv.workingdays", "title": "working days مش days",
   "rule": "«Three working days» بتفصل أيام الشغل عن الويكند. الفرق ده بيمنع مكالمة تانية يوم الجمعة.",
   "pair": [{"en": "You will see it in three working days.", "ar": "هتشوفه في 3 أيام عمل."},
            {"en": "In three days.", "ar": "في 3 أيام."}],
   "arabic": "أيام العمل غير الأيام.",
   "error": "الغلط الشائع: «three days» فتوقع غلط."}
 ],
 "guided": [
  T("sv10.s5.a1", "type_sentence", "obj.sv.log", "writing", "اكتب بالإنجليزي: لقيت خصمين وارتجعت التاني.",
    ["I found two charges and refunded the second"], ["I found two charges and refunded the second.", "i found 2 charges and refunded the second"],
    "found + refunded", "صح.", {"verb-form": "الماضي في الملاحظة."}, ["verb-form"]),
  B("sv10.s5.a2", "obj.sv.log", "writing", "رتّب المدة",
    ["he", "will", "see", "it", "in", "three", "working", "days"], "he will see it in three working days",
    "in + مدة", "صح.", {"word-order": "He will see it in three working days."}),
  P("sv10.s5.a3", "obj.sv.log", "writing", "أي ملاحظة تمنع إعادة الشغل؟",
    ["Refunded the second charge, REF-8821, visible in three working days.", "Fixed for the customer.", "Called back, all good."],
    "Refunded the second charge, REF-8821, visible in three working days.",
    "فعل + مرجع + مدة", "صح.", {"meaning": "التانية والتالتة مش فيهم مرجع."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("sv10.s6.a1", "type_sentence", "obj.sv.log", "writing", "اكتب بالإنجليزي: المرجع REF-8821.",
    ["The reference is REF-8821"], ["The reference is REF-8821.", "reference ref-8821"], "reference", "صح.",
    {"word-order": "The reference is REF-8821."}, ["word-order"]),
  T("sv10.s6.a2", "type_sentence", "obj.sv.log", "writing", "اكتب بالإنجليزي: في تلات أيام عمل.",
    ["In three working days"], ["In three working days.", "in 3 working days"], "working days", "صح.",
    {"vocabulary": "working days."}, ["vocabulary"])
 ],
 "write": {
  "prompt": "اكتب 40-70 كلمة: ملاحظة إغلاق لتيكت خصم مكرر. المشكلة، اللي عملته، المرجع، والمدة.",
  "model": "Caller said the card was charged twice for order 402-719. I found two charges on the account and refunded the second one. Reference REF-8821. The customer will see it in three working days, and I told him to call back if it does not appear.",
  "rubric": {"objectiveId": "obj.sv.log", "minWords": 40, "maxWords": 70,
    "requiredPhrases": ["reference"],
    "linkers": ["and", "if", "so"],
    "structures": [{"re": "\\b(found|refunded|applied|checked)\\b", "label": "فعل"},
                   {"re": "\\b(working days|reference|ref-)\\b", "label": "مرجع ومدة"}]},
  "checklist": ["المشكلة بكلمات العميل", "اللي عملته", "مرجع", "مدة بأيام العمل"]
 },
 "mastery": [
  P("sv10.s8.a1", "obj.sv.log", "writing", "أي ملاحظة كاملة؟",
    ["Charged twice; refunded the second; REF-8821; three working days.", "Customer happy now.", "Handled the issue."],
    "Charged twice; refunded the second; REF-8821; three working days.",
    "أربع معلومات", "صح.", {"meaning": "التانية والتالتة مش معلومات."}),
  T("sv10.s8.a2", "type_sentence", "obj.sv.log", "writing", "اكتب بالإنجليزي: ارتجعت الخصم التاني.",
    ["I refunded the second charge"], ["I refunded the second charge.", "i refunded the second one"], "refunded", "صح.",
    {"verb-form": "refunded."}, ["verb-form"]),
  T("sv10.s8.a3", "transform", "obj.sv.log", "writing", "حوّل لملاحظة كاملة: It is fixed.",
    ["It is fixed, reference REF-8821, visible in three working days"],
    ["It is fixed, reference REF-8821, visible in three working days.", "fixed ref-8821 three working days"],
    "مرجع + مدة", "صح.", {"meaning": "«اتحلت» لوحدها ناقصة."}, ["meaning"]),
  B("sv10.s8.a4", "obj.sv.log", "writing", "رتّب الملاحظة",
    ["refunded", "the", "second", "charge", "today"], "refunded the second charge today",
    "فعل + وقت", "صح.", {"word-order": "Refunded the second charge today."}),
  P("sv10.s8.a5", "obj.sv.log", "writing", "العميل هيتصل تاني بعد يومين. أي ملاحظة تفيد اللي بعده؟",
    ["Told the customer to call back if the refund does not appear by Thursday; he may call early.", "Customer may call again.", "Nothing to add."],
    "Told the customer to call back if the refund does not appear by Thursday; he may call early.",
    "سياق + تاريخ", "صح.", {"meaning": "«قد يتصل تاني» مش معلومة."})
 ]
}),

lesson({
 "id": "sv11", "week": 3, "day": 1, "family": "queue", "level": "B1", "minutes": 11,
 "title": "الطابور: hold، تحويل، ومعاودة",
 "outcome": "تسيطر على المكالمة: تعلّق بسبب ووقت، تحوّل بتسليم، وتعاود بموعد",
 "objective": "تحافظ على الطابور من غير ما تسيب العميل معلّق",
 "scene": "مكالمة، والعميل عايز حاجة محتاجة وقت",
 "dialogue": [
  ("I need this sorted now.", "محتاج ده يتحل دلوقتي."),
  ("I will need about a minute to check the system. Can I put you on hold for one minute?", "محتاج حوالي دقيقة أشوف السيستم. أقدر أعلّقك دقيقة؟"),
  ("One minute, okay.", "دقيقة، ماشي."),
  ("Thank you. I am back. I need the billing team for this, and they open at nine.", "شكراً. رجعت. محتاج فريق الفواتير، وبيبدأوا الساعة 9."),
  ("So what do I do until nine?", "أعمل إيه لحد 9؟"),
  ("I will write the case now and call you back at ten with the answer.", "هكتب الحالة دلوقتي وهتصل بيك الساعة 10 بالرد.")
 ],
 "situation_activities": [P("sv11.s2.a1", "obj.sv.queue", "listening",
  "لازم تسيب الخط دقيقة. أي جملة أحسن؟",
  ["Can I put you on hold for one minute while I check?", "Hold on.", "Wait a second, wait, wait."],
  "Can I put you on hold for one minute while I check?",
  "طلب + سبب + وقت",
  "صح. الموافقة والوقت بيخلّوا الانتظار مقبول.",
  {"meaning": "«استنى» من غير وقت بيخلي العميل يعدّ الثواني ويغضب."})],
 "input_intro": "أربع جمل بتتحكم في الطابور.",
 "items": [
  ("Can I put you on hold for one minute?", "أقدر أعلّقك دقيقة؟", "on hold"),
  ("I am back, thank you for waiting.", "رجعت، شكراً على الانتظار.", "i am back"),
  ("I need the billing team for this.", "محتاج فريق الفواتير لده.", "the billing team"),
  ("I will call you back at ten.", "هتصل بيك الساعة 10.", "call you back at")
 ],
 "notes": [
  {"id": "note.sv.hold", "title": "hold بموافقة ووقت",
   "rule": "«Can I put you on hold for one minute?» طلب مش أمر. ولما ترجع قول «I am back» قبل أي حاجة.",
   "pair": [{"en": "Can I put you on hold for one minute while I check?", "ar": "أقدر أعلّقك دقيقة وأنا بشوف؟"},
            {"en": "Hold on.", "ar": "استنى."}],
   "arabic": "الطلب + الوقت = انتظار مقبول.",
   "error": "الغلط الشائع: تسيب الخط من غير موافقة ولا وقت."},
  {"id": "note.sv.callback", "title": "المعاودة بموعد، مش «هنكلمك»",
   "rule": "«I will call you back at ten» التزام. «We will call you» من غير وقت بيسيب العميل يفضل يتصل.",
   "pair": [{"en": "I will call you back at ten with the answer.", "ar": "هتصل بيك الساعة 10 بالرد."},
            {"en": "We will call you.", "ar": "هنكلمك."}],
   "arabic": "الموعد هو الفرق.",
   "error": "الغلط الشائع: معاودة بلا وقت."}
 ],
 "guided": [
  T("sv11.s5.a1", "type_sentence", "obj.sv.queue", "writing", "اكتب بالإنجليزي: أقدر أعلّقك دقيقة؟",
    ["Can I put you on hold for one minute"], ["Can I put you on hold for one minute?", "could i put you on hold for a minute"],
    "put you on hold", "صح.", {"word-order": "Can I put you on hold for one minute?"}, ["word-order"]),
  B("sv11.s5.a2", "obj.sv.queue", "speaking", "رتّب المعاودة",
    ["I", "will", "call", "you", "back", "at", "ten"], "I will call you back at ten",
    "call back at + وقت", "صح.", {"word-order": "I will call you back at ten."}),
  P("sv11.s5.a3", "obj.sv.queue", "speaking", "أي تحويل بيسيب العميل مطمّن؟",
    ["I will pass this to billing with the reference and the deadline, and call you at ten.", "I will transfer you now.", "Billing will contact you."],
    "I will pass this to billing with the reference and the deadline, and call you at ten.",
    "تحويل + متابعة", "صح.", {"meaning": "التحويل من غير متابعة بيسيب العميل يدور."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("sv11.s6.a1", "type_sentence", "obj.sv.queue", "writing", "اكتب بالإنجليزي: رجعت، شكراً على الانتظار.",
    ["I am back, thank you for waiting"], ["I am back, thank you for waiting.", "i am back thanks for waiting"],
    "I am back", "صح.", {"word-order": "I am back, thank you for waiting."}, ["word-order"]),
  T("sv11.s6.a2", "type_sentence", "obj.sv.queue", "writing", "اكتب بالإنجليزي: محتاج فريق الفواتير.",
    ["I need the billing team"], ["I need the billing team.", "i need the billing team for this"],
    "billing team", "صح.", {"vocabulary": "billing team."}, ["vocabulary"])
 ],
 "write": {
  "prompt": "اكتب 40-70 كلمة: مكالمة محتاجة وقت. اطلب hold بوقت، ارجع، حوّل بتسليم، وواعد بمعاودة.",
  "model": "I will need about a minute to check the system. Can I put you on hold for one minute? Thank you. I am back. I need the billing team for this, and they open at nine. I will write the case now with the reference and call you back at ten with the answer.",
  "rubric": {"objectiveId": "obj.sv.queue", "minWords": 40, "maxWords": 70,
    "requiredPhrases": ["?"],
    "linkers": ["and", "then", "so"],
    "structures": [{"re": "\\b(on hold|call you back|billing team)\\b", "label": "طابور"},
                   {"re": "\\b(\\d|ten|nine|minute)\\b", "label": "وقت"}]},
  "checklist": ["طلب hold بوقت", "رجعت وقولت", "تحويل بتسليم", "معاودة بموعد"]
 },
 "mastery": [
  P("sv11.s8.a1", "obj.sv.queue", "speaking", "أي hold محترم؟",
    ["Can I put you on hold for one minute while I check?", "Hold.", "Please wait, it may take a while."],
    "Can I put you on hold for one minute while I check?",
    "طلب + وقت", "صح.", {"meaning": "«استنى» و«ممكن تطول» بيخلّوا الانتظار أسوأ."}),
  T("sv11.s8.a2", "type_sentence", "obj.sv.queue", "writing", "اكتب بالإنجليزي: هتصل بيك الساعة 10.",
    ["I will call you back at ten"], ["I will call you back at ten.", "i will call you back at 10"],
    "call back at", "صح.", {"word-order": "I will call you back at ten."}, ["word-order"]),
  T("sv11.s8.a3", "transform", "obj.sv.queue", "writing", "حوّل لمعاودة بموعد: We will contact you.",
    ["I will call you back at ten today"], ["I will call you back at ten today.", "i will call you back today at ten"],
    "call back + وقت", "صح.", {"meaning": "الموعد هو الالتزام."}, ["meaning"]),
  B("sv11.s8.a4", "obj.sv.queue", "speaking", "رتّب الرجوع",
    ["I", "am", "back", "thank", "you", "for", "waiting"], "I am back thank you for waiting",
    "I am back", "صح.", {"word-order": "I am back, thank you for waiting."}),
  P("sv11.s8.a5", "obj.sv.queue", "speaking", "الطابور طويل والعميل بيستعجل. أي رد؟",
    ["I can see the queue is long. I will take your number and call you back within twenty minutes.", "You have to wait like everyone.", "Call again later."],
    "I can see the queue is long. I will take your number and call you back within twenty minutes.",
    "اعتراف + بديل", "صح.", {"meaning": "الإصرار أو التحويل للعميل بيخسره."})
 ]
}),

lesson({
 "id": "sv12", "week": 3, "day": 2, "family": "selfcheck", "level": "B1", "minutes": 10,
 "title": "قيّم نفسك على فورم الجودة",
 "outcome": "تقيّم مكالمة أو تيكت بنفسك على معايير الجودة، وتلاقي حاجتين تصلحهم",
 "objective": "تستخدم فورم الجودة كأداة تحسين، مش كدرجة",
 "scene": "بعد المكالمة، وفورم الجودة قدامك",
 "dialogue": [
  ("Score your last call.", "قيّم آخر مكالمة."),
  ("Opening: name and reason, yes. Verification: I asked for the ID. Empathy: I said sorry once.", "الفتح: الاسم والسبب، أيوه. التحقق: طلبت البطاقة. التعاطف: اعتذرت مرة."),
  ("Resolution and notes?", "الحل والملاحظات؟"),
  ("I resolved it, but my note has no reference. That is the one I would fix.", "حلّيتها، بس الملاحظة مفيهاش مرجع. دي الحاجة اللي هصلحها."),
  ("Good. Fix one thing per call.", "تمام. صلّح حاجة واحدة في كل مكالمة.")
 ],
 "situation_activities": [P("sv12.s2.a1", "obj.sv.selfcheck", "writing",
  "قيّمت مكالمتك ولقيت حاجتين ناقصين. تعمل إيه؟",
  ["I pick the one that costs the customer most, and I fix it in the next call.", "I write them down and move on.", "I score myself full marks and forget it."],
  "I pick the one that costs the customer most, and I fix it in the next call.",
  "حاجة واحدة، اللي بتكلّف أكتر",
  "صح. الإصلاح حاجة واحدة كل مرة بيثبت، وكل حاجة مرة واحدة بتبلخبط.",
  {"meaning": "الكتابة من غير تطبيق مش تحسين، والتقييم الكامل بيوقف التعلم."})],
 "input_intro": "أربع جمل من تقييم جودة.",
 "items": [
  ("I asked for the ID before I opened the account.", "طلبت البطاقة قبل ما أفتح الحساب.", "i asked for the id"),
  ("I said sorry once, and then I acted.", "اعتذرت مرة، وبعدها عملت حاجة.", "i said sorry once"),
  ("My note has no reference.", "ملاحظتي مفيهاش مرجع.", "no reference"),
  ("That is the one I would fix next call.", "دي اللي هصلحها في المكالمة الجاية.", "fix next call")
 ],
 "notes": [
  {"id": "note.sv.form", "title": "فورم الجودة: ستة معايير",
   "rule": "الفتح، التحقق، التعاطف، الحل، الامتثال، والملاحظة. كل واحد بيتقيّم لوحده، والنتيجة مش بتقول حاجة عن العميل، بتقول عن المكالمة.",
   "pair": [{"en": "Opening, verification, empathy, resolution, compliance, notes.", "ar": "الفتح، التحقق، التعاطف، الحل، الامتثال، الملاحظة."},
            {"en": "The call was good.", "ar": "المكالمة كانت كويسة."}],
   "arabic": "معيار معيار، مش إحساس عام.",
   "error": "الغلط الشائع: تقييم عام من غير معايير."},
  {"id": "note.sv.one", "title": "حاجة واحدة كل مكالمة",
   "rule": "اختيار حاجة واحدة تصلحها بيثبتها. محاولة إصلاح كل حاجة مرة واحدة بتخلي ولا حاجة تتحسن.",
   "pair": [{"en": "I will add the reference to every note this week.", "ar": "هحط المرجع في كل ملاحظة الأسبوع ده."},
            {"en": "I will improve everything.", "ar": "هحسّن كل حاجة."}],
   "arabic": "حاجة واحدة، أسبوع كامل.",
   "error": "الغلط الشائع: خطة إصلاح لكل حاجة."}
 ],
 "guided": [
  T("sv12.s5.a1", "type_sentence", "obj.sv.selfcheck", "writing", "اكتب بالإنجليزي: ملاحظتي مفيهاش مرجع.",
    ["My note has no reference"], ["My note has no reference.", "my notes have no reference"],
    "has no + اسم", "صح.", {"word-order": "My note has no reference."}, ["word-order"]),
  B("sv12.s5.a2", "obj.sv.selfcheck", "writing", "رتّب خطة الإصلاح",
    ["I", "will", "add", "the", "reference", "to", "every", "note"], "I will add the reference to every note",
    "خطة محددة", "صح.", {"word-order": "I will add the reference to every note."}),
  P("sv12.s5.a3", "obj.sv.selfcheck", "writing", "أي تقييم مفيد؟",
    ["Resolution ok, empathy once, notes missing a reference.", "Good call overall.", "I was excellent today."],
    "Resolution ok, empathy once, notes missing a reference.",
    "معيار معيار", "صح.", {"meaning": "التقييم العام مش بيفيد المكالمة اللي بعدها."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("sv12.s6.a1", "type_sentence", "obj.sv.selfcheck", "writing", "اكتب بالإنجليزي: طلبت البطاقة قبل ما أفتح الحساب.",
    ["I asked for the ID before I opened the account"],
    ["I asked for the ID before I opened the account.", "i asked for the id before opening the account"],
    "before + جملة", "صح.", {"word-order": "I asked for the ID before I opened the account."}, ["word-order"]),
  T("sv12.s6.a2", "type_sentence", "obj.sv.selfcheck", "writing", "اكتب بالإنجليزي: هصلح حاجة واحدة.",
    ["I will fix one thing"], ["I will fix one thing.", "i am going to fix one thing"],
    "one thing", "صح.", {"word-order": "I will fix one thing."}, ["word-order"])
 ],
 "write": {
  "prompt": "اكتب 40-70 كلمة: قيّم آخر مكالمة عملتها على ستة معايير، واختار حاجة واحدة تصلحها، وقول إزاي.",
  "model": "Opening was clear: name, company, reason. I verified the ID before opening the account. I said sorry once and then acted. The resolution worked, and the customer stayed. My note has no reference, and that is the one thing I will fix: from tomorrow every note carries the reference and the date.",
  "rubric": {"objectiveId": "obj.sv.selfcheck", "minWords": 40, "maxWords": 70,
    "requiredPhrases": ["i"],
    "linkers": ["and", "but", "then", "because"],
    "structures": [{"re": "\\b(verified|opening|resolution|notes)\\b", "label": "معيار"},
                   {"re": "\\b(i will fix|from tomorrow|one thing)\\b", "label": "إصلاح واحد"}]},
  "checklist": ["قيّمت بمعايير", "حاجة واحدة ناقصة", "خطة محددة", "من غير تقييم عام"]
 },
 "mastery": [
  P("sv12.s8.a1", "obj.sv.selfcheck", "writing", "أي تقييم بيبني مهارة؟",
    ["Verification ok, empathy ok, notes missing a reference. I will fix that this week.", "It was a good call.", "I did everything right."],
    "Verification ok, empathy ok, notes missing a reference. I will fix that this week.",
    "معيار + إصلاح", "صح.", {"meaning": "التقييم العام والتقييم الكامل بيوقفوا التعلم."}),
  T("sv12.s8.a2", "type_sentence", "obj.sv.selfcheck", "writing", "اكتب بالإنجليزي: هحط المرجع في كل ملاحظة.",
    ["I will add the reference to every note"], ["I will add the reference to every note.", "i will put the reference in every note"],
    "every note", "صح.", {"word-order": "I will add the reference to every note."}, ["word-order"]),
  T("sv12.s8.a3", "transform", "obj.sv.selfcheck", "writing", "حوّل للتقييم بمعيار: The call was fine.",
    ["Verification was fine, but the notes had no reference"],
    ["Verification was fine, but the notes had no reference.", "the verification was fine but my notes had no reference"],
    "معيار + ملاحظة", "صح.", {"meaning": "التقييم محتاج معيار."}, ["meaning"]),
  B("sv12.s8.a4", "obj.sv.selfcheck", "writing", "رتّب المعيار",
    ["I", "asked", "for", "the", "ID", "before", "I", "opened", "the", "account"],
    "I asked for the ID before I opened the account", "before + جملة", "صح.",
    {"word-order": "I asked for the ID before I opened the account."}),
  P("sv12.s8.a5", "obj.sv.selfcheck", "writing", "المشرف قال «ملاحظاتك ضعيفة». أي رد؟",
    ["That is fair. Can I see one good note as an example?", "My notes are fine.", "Nobody reads them."],
    "That is fair. Can I see one good note as an example?",
    "قبول + طلب مثال", "صح.", {"meaning": "الدفاع والاستهانة بيقفلوا التطوير."})
 ]
}),
]


def main():
    ids = [l['unitId'] for l in LESSONS]
    assert len(ids) == len(set(ids)), 'duplicate unit ids'
    for unit in LESSONS:
        path = os.path.join(OUT, unit['unitId'] + '.json')
        with open(path, 'w', encoding='utf-8') as f:
            json.dump(unit, f, ensure_ascii=False, indent=1)
            f.write('\n')
    print(f'wrote {len(LESSONS)} shared service lessons: {ids[0]}..{ids[-1]}')


if __name__ == '__main__':
    main()
