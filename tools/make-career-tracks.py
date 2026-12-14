#!/usr/bin/env python3
"""Builds the two service tracks on top of the shared core:
   customer service, written (content/units/cs01..cs13.json)
   call centres, voice     (content/units/cc01..cc18.json)

Same unit engine and schema as everything else. The shared core (sv01..sv12) is what both tracks
reuse; these lessons are the channel-specific work the core cannot teach.

Run: python3 tools/make-career-tracks.py
"""
import importlib.util, json, os

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('career_units', os.path.join(HERE, 'make-career-units.py'))
base = importlib.util.module_from_spec(spec)
spec.loader.exec_module(base)
lesson, T, P, B = base.lesson, base.typed, base.pick, base.build

base.OBJECTIVES.update({
    "obj.cs.read": ("قراءة التيكت: اللي اتكتب واللي محتاج فعلاً", "reading"),
    "obj.cs.moves": ("إيميل الخدمة بأربع حركات: اعتراف، شرح، فعل، إقفال", "writing"),
    "obj.cs.ask": ("طلب معلومات ناقصة من غير تحقيق", "writing"),
    "obj.cs.no": ("«لأ» مكتوبة بتحافظ على العميل", "writing"),
    "obj.cs.tone": ("النبرة: تخفيف الطلب والرفض في الكتابة", "writing"),
    "obj.cs.articles": ("أدوات التعريف والجمع في كتابة الخدمة", "grammar"),
    "obj.cs.perfect": ("I have checked مقابل I check: الفرق اللي العميل بيحسّه", "grammar"),
    "obj.cs.sentence": ("جملة واحدة لفعل واحد", "writing"),
    "obj.cs.structure": ("تنظيم الشرح الطويل بنقط وترتيب", "writing"),
    "obj.cs.public": ("الرد العام: الجمهور مش العميل", "writing"),
    "obj.cs.handover": ("تسليم خمس سطور لفريق تاني", "writing"),
    "obj.cs.chat": ("الشات: قصير، بلا تحيات، برابط واحد", "writing"),
    "obj.cs.queue": ("الكتابة تحت الساعة: ستة تيكتات", "writing"),
    "obj.cc.pb": ("/p/ و/b/ في الكلمات اللي بتكلّف", "speaking"),
    "obj.cc.r": ("الراء العربية مقابل الإنجليزية", "speaking"),
    "obj.cc.vowels": ("طول الحركة: sixteen وsixty", "speaking"),
    "obj.cc.final": ("نهايات الكلمات والماضي -ed", "speaking"),
    "obj.cc.stress": ("النبر في الأرقام والأسماء", "speaking"),
    "obj.cc.read": ("قراءة الأرقام والإيميلات بصوت عالي بسرعة", "speaking"),
    "obj.cc.listen": ("فهم الأكسنتات بسرعة طبيعية", "listening"),
    "obj.cc.repeat": ("«مش سامعك»: استراتيجيات التكرار", "speaking"),
    "obj.cc.calm": ("تهدئة متصل غضبان بالصوت والسرعة والسكوت", "speaking"),
    "obj.cc.empathy": ("تعاطف بصوت مسموع مش سكربت", "speaking"),
    "obj.cc.objection": ("اعتراض وبيع إضافي من غير سكربت", "speaking"),
    "obj.cc.diagnose": ("تشخيص مشكلة تقنية من وصف ملخبط", "speaking"),
    "obj.cc.metrics": ("المقاييس: AHT وFCR وجودة التسجيل", "listening"),
    "obj.cc.note": ("ملاحظة الإغلاق في وقت الطابور", "writing"),
    "obj.cc.structure": ("مكالمة 12 دقيقة من الأول للآخر", "speaking"),
    "obj.cc.curve": ("الكيرفات: أربع مفاجآت في مكالمة", "speaking"),
})

OUT = os.path.join(HERE, '..', 'content', 'units')
LESSONS = []

LESSONS += [
lesson({
 "id": "cs01", "week": 1, "day": 1, "family": "read", "level": "B1", "minutes": 11,
 "title": "اقرا التيكت: اللي اتكتب واللي محتاج فعلاً",
 "outcome": "تقرا تيكت وتطلع منه الطلب الحقيقي واللي العميل نسيه، قبل ما ترد",
 "objective": "تحدد اللي العميل محتاجه فعلاً من تيكت مكتوب",
 "scene": "تيكت واصل على الطابور، والعميل غضبان",
 "dialogue": [
  ("Subject: this is the third time!", "الموضوع: دي تالت مرة!"),
  ("Body: I paid on Monday and the app still says unpaid. Fix it.", "النص: دفعت يوم الاتنين والتطبيق لسه بيقول غير مدفوع. صلحوها."),
  ("What is he asking for, and what does he need?", "هو بيطلب إيه، ومحتاج إيه؟"),
  ("He asks for it to be fixed. He needs the payment matched to the order, and someone to say it is done.", "بيطلب إنها تتصلح. ومحتاج الدفعة تتربط بالطلب، وحد يقولّه إنها خلصت."),
  ("And what did he leave out?", "ونسي إيه؟"),
  ("The order number and the payment reference.", "رقم الطلب والمرجع."),
  ("So my first reply asks for those two, and says what I found.", "يبقى أول رد يطلب الاتنين، ويقول لقيت إيه.")
 ],
 "situation_activities": [P("cs01.s2.a1", "obj.cs.read", "reading",
  "العميل كتب «صلحوها». هو محتاج إيه زيادة على اللي طلبه؟",
  ["Someone to confirm the payment is matched and the order is moving", "A discount", "An apology only"],
  "Someone to confirm the payment is matched and the order is moving",
  "الطلب الحقيقي = الطلب + الطمأنة",
  "صح. التيكت بيطلب فعل، والعميل محتاج كمان يعرف إنه اتسمع وإن الحالة اتحركت.",
  {"meaning": "الاعتذار لوحده مش حل، والخصم مش طلب العميل."})],
 "input_intro": "أربع جمل من قراءة تيكت.",
 "items": [
  ("He asks for a fix, and he needs confirmation.", "بيطلب حل، ومحتاج تأكيد.", "asks for"),
  ("He left out the order number.", "نسي رقم الطلب.", "left out"),
  ("My first reply asks for the two references.", "أول رد بيطلب المرجعين.", "the two references"),
  ("This is the third time he has written.", "دي تالت مرة يكتب.", "the third time")
 ],
 "notes": [
  {"id": "note.cs.read", "title": "الطلب الحقيقي = الطلب + الطمأنة",
   "rule": "كل تيكت فيه طلب مكتوب وحاجة محتاجها. «صلحوها» طلب، «قولّي إنها اتصلحت» حاجة تانية. الرد اللي بيرد على الاتنين بيقفل التيكت من أول مرة.",
   "pair": [{"en": "I have matched the payment. Your order ships today.", "ar": "ربطت الدفعة. طلبك بيتشحن النهارده."},
            {"en": "We are working on it.", "ar": "إحنا شغالين عليها."}],
   "arabic": "الفعل + الطمأنة.",
   "error": "الغلط الشائع: رد بيشرح من غير ما يقول حصل إيه."},
  {"id": "note.cs.missing", "title": "اللي العميل نسيه هو أول سؤال",
   "rule": "قبل أي شرح، شوف التيكت ناقص إيه (رقم طلب، مرجع دفع، تاريخ). السؤال عن الناقص في أول رد بيوفر جولة كاملة.",
   "pair": [{"en": "Can you send the order number and the payment reference?", "ar": "تقدر تبعت رقم الطلب ومرجع الدفع؟"},
            {"en": "We need more information.", "ar": "محتاجين معلومات أكتر."}],
   "arabic": "السؤال المحدد بيجيب المعلومة من أول مرة.",
   "error": "الغلط الشائع: «محتاجين معلومات» من غير ما تقول إيه."}
 ],
 "guided": [
  T("cs01.s5.a1", "type_sentence", "obj.cs.read", "writing", "اكتب بالإنجليزي: ربطت الدفعة بالطلب.",
    ["I have matched the payment to the order"], ["I have matched the payment to the order.", "i matched the payment to the order"],
    "have matched", "صح.", {"verb-form": "have matched."}, ["verb-form"]),
  B("cs01.s5.a2", "obj.cs.read", "writing", "رتّب السؤال عن الناقص",
    ["can", "you", "send", "the", "order", "number"], "can you send the order number",
    "Can you send…", "صح.", {"word-order": "Can you send the order number?"}),
  P("cs01.s5.a3", "obj.cs.read", "reading", "أي رد بيسدّ التيكت من أول مرة؟",
    ["I found the payment and matched it. Your order ships today.", "Thanks for your message, we will reply soon.", "Please send more details."],
    "I found the payment and matched it. Your order ships today.",
    "فعل + نتيجة", "صح.", {"meaning": "التاني بيأجل، والتالت بيسأل من غير تحديد."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("cs01.s6.a1", "type_sentence", "obj.cs.read", "writing", "اكتب بالإنجليزي: نسي رقم الطلب.",
    ["He left out the order number"], ["He left out the order number.", "he did not include the order number"],
    "left out", "صح.", {"verb-form": "left out."}, ["verb-form"]),
  T("cs01.s6.a2", "type_sentence", "obj.cs.read", "writing", "اكتب بالإنجليزي: دي تالت مرة يكتب.",
    ["This is the third time he has written"], ["This is the third time he has written.", "this is the third time he wrote"],
    "the third time + have", "صح.", {"verb-form": "has written."}, ["verb-form"])
 ],
 "write": {
  "prompt": "اكتب 50-90 كلمة: رد على تيكت «دفعت والتطبيق بيقول غير مدفوع». قول لقيت إيه، اطلب المرجعين، وقول الخطوة الجاية.",
  "model": "I can see your payment on Monday, and I have matched it to the order. The app shows unpaid because the payment reference was not attached. Can you send the order number and the payment reference so I can close this today? Once I have them, I will confirm here.",
  "rubric": {"objectiveId": "obj.cs.read", "minWords": 50, "maxWords": 90,
    "requiredPhrases": ["?"],
    "linkers": ["and", "because", "so", "once"],
    "structures": [{"re": "\\b(i can see|i have matched|i found)\\b", "label": "لقيت إيه"},
                   {"re": "\\b(can you send|please send|reference)\\b", "label": "طلب الناقص"}]},
  "checklist": ["قلت لقيت إيه", "طلبت الناقص بالتحديد", "قلت الخطوة الجاية", "من غير «شغالين عليها»"]
 },
 "mastery": [
  P("cs01.s8.a1", "obj.cs.read", "reading", "العميل كتب «مش راضي». أي رد بيفتح؟",
    ["I can see the last three messages. Here is what I will check first, and when I will reply.", "Please explain your problem again.", "We are sorry for the delay."],
    "I can see the last three messages. Here is what I will check first, and when I will reply.",
    "دليل إنك قريت + خطة", "صح.", {"meaning": "السؤال المفتوح والاعتذار العام مش بيحركوا حاجة."}),
  T("cs01.s8.a2", "type_sentence", "obj.cs.read", "writing", "اكتب بالإنجليزي: طلبك بيتشحن النهارده.",
    ["Your order ships today"], ["Your order ships today.", "your order will ship today"], "ships today", "صح.",
    {"verb-form": "ships."}, ["verb-form"]),
  T("cs01.s8.a3", "transform", "obj.cs.read", "writing", "حوّل لطلب محدد: I need information.",
    ["I need the order number and the payment reference"],
    ["I need the order number and the payment reference.", "i need the order number and payment reference"],
    "معلومة محددة", "صح.", {"meaning": "«معلومات» مش طلب."}, ["meaning"]),
  B("cs01.s8.a4", "obj.cs.read", "writing", "رتّب النتيجة",
    ["I", "have", "matched", "the", "payment", "to", "the", "order"], "I have matched the payment to the order",
    "have matched", "صح.", {"word-order": "I have matched the payment to the order."}),
  P("cs01.s8.a5", "obj.cs.read", "reading", "تيكت فيه غضب شديد ومعلومة واحدة ناقصة. تبدأ بإيه؟",
    ["With the missing detail, and one line that says I read the whole message.", "With an apology.", "With the policy."],
    "With the missing detail, and one line that says I read the whole message.",
    "قريت + اطلب الناقص", "صح.", {"meaning": "الاعتذار والسياسة قبل الفهم بيزيدوا الغضب."})
 ]
}),

lesson({
 "id": "cs02", "week": 1, "day": 2, "family": "moves", "level": "B1", "minutes": 11,
 "title": "إيميل الخدمة بأربع حركات",
 "outcome": "تكتب رد بأربع حركات: اعتراف، شرح، فعل، إقفال — في أربع جمل",
 "objective": "تكتب رد خدمة كامل من غير حشو",
 "scene": "إيميل جاهز للرد على عميل",
 "dialogue": [
  ("Acknowledge, explain, action, close. Four sentences.", "اعتراف، شرح، فعل، إقفال. أربع جمل."),
  ("Thank you for reporting this. The charge was duplicated by a system error. I have refunded the second one, reference REF-8821. You will see it in three working days.", "شكراً إنك بلغتنا. الخصم اتكرر بسبب خطأ في النظام. ارتجعت التاني، المرجع REF-8821. هتشوفه في 3 أيام عمل."),
  ("That is it?", "خلاص كده؟"),
  ("That is it. Anything longer is me talking about myself.", "أيوه. أي زيادة بعد كده بيبقى كلام عن نفسي.")
 ],
 "situation_activities": [P("cs02.s2.a1", "obj.cs.moves", "writing",
  "أي رد فيه الأربع حركات؟",
  ["Thank you for reporting this. A system error duplicated the charge. I have refunded the second one, REF-8821. You will see it in three working days.",
   "We are very sorry for the inconvenience caused and we will look into it as soon as possible.",
   "Refunded. REF-8821."],
  "Thank you for reporting this. A system error duplicated the charge. I have refunded the second one, REF-8821. You will see it in three working days.",
  "اعتراف + شرح + فعل + إقفال",
  "صح. أربع جمل، وكل واحدة بتعمل حاجة.",
  {"meaning": "التاني كله اعتذار من غير فعل، والتالت فعل من غير اعتراف ولا شرح."})],
 "input_intro": "أربع حركات في أربع جمل.",
 "items": [
  ("Thank you for reporting this.", "شكراً إنك بلغتنا.", "thank you for reporting"),
  ("A system error duplicated the charge.", "خطأ في النظام كرر الخصم.", "a system error"),
  ("I have refunded the second one.", "ارتجعت التاني.", "i have refunded"),
  ("You will see it in three working days.", "هتشوفه في 3 أيام عمل.", "you will see it")
 ],
 "notes": [
  {"id": "note.cs.moves", "title": "أربع حركات، أربع جمل",
   "rule": "اعتراف («thank you for reporting this»)، شرح («a system error duplicated the charge»)، فعل («I have refunded the second one»)، إقفال («you will see it in three working days»). الجملة اللي مش بتعمل واحدة من الأربعة بتتشال.",
   "pair": [{"en": "A system error duplicated the charge. I have refunded the second one.", "ar": "خطأ في النظام كرر الخصم. ارتجعت التاني."},
            {"en": "We are very sorry for the inconvenience caused.", "ar": "آسفين جداً على الإزعاج."}],
   "arabic": "كل جملة ليها وظيفة.",
   "error": "الغلط الشائع: فقرة اعتذار طويلة من غير فعل."},
  {"id": "note.cs.close", "title": "الإقفال بيقول العميل هيشوف إيه وامتى",
   "rule": "«You will see it in three working days» إقفال. «We will keep you updated» مش إقفال، لأنه مش بيقول حاجة.",
   "pair": [{"en": "You will see it in three working days.", "ar": "هتشوفه في 3 أيام عمل."},
            {"en": "We will keep you updated.", "ar": "هنخليك على علم."}],
   "arabic": "الإقفال نتيجة ووقت.",
   "error": "الغلط الشائع: إقفال مفتوح من غير وقت."}
 ],
 "guided": [
  B("cs02.s5.a1", "obj.cs.moves", "writing", "رتّب جملة الفعل",
    ["I", "have", "refunded", "the", "second", "charge"], "I have refunded the second charge",
    "have refunded", "صح.", {"word-order": "I have refunded the second charge."}),
  T("cs02.s5.a2", "type_sentence", "obj.cs.moves", "writing", "اكتب بالإنجليزي: هتشوفه في تلات أيام عمل.",
    ["You will see it in three working days"], ["You will see it in three working days.", "you will see it in 3 working days"],
    "will see it in", "صح.", {"word-order": "You will see it in three working days."}, ["word-order"]),
  P("cs02.s5.a3", "obj.cs.moves", "writing", "أي جملة تتشال من الرد؟",
    ["We are very sorry for the inconvenience caused.", "A system error duplicated the charge.", "I have refunded the second charge."],
    "We are very sorry for the inconvenience caused.",
    "الجملة اللي مش بتعمل حاجة", "صح.", {"meaning": "الاعتذار العام مش شرح ولا فعل ولا إقفال."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("cs02.s6.a1", "type_sentence", "obj.cs.moves", "writing", "اكتب بالإنجليزي: شكراً إنك بلغتنا.",
    ["Thank you for reporting this"], ["Thank you for reporting this.", "thanks for reporting this"],
    "for + الاسم", "صح.", {"word-form": "reporting."}, ["verb-form"]),
  T("cs02.s6.a2", "type_sentence", "obj.cs.moves", "writing", "اكتب بالإنجليزي: خطأ في النظام كرر الخصم.",
    ["A system error duplicated the charge"], ["A system error duplicated the charge.", "the system duplicated the charge"],
    "duplicated", "صح.", {"verb-form": "duplicated."}, ["verb-form"])
 ],
 "write": {
  "prompt": "اكتب 50-90 كلمة: رد خدمة كامل بأربع حركات على عميل اتخصم مرتين.",
  "model": "Thank you for reporting this. I checked the account and a system error duplicated the charge. I have refunded the second charge, reference REF-8821. You will see the money in three working days, and the confirmation email is on its way.",
  "rubric": {"objectiveId": "obj.cs.moves", "minWords": 50, "maxWords": 90,
    "requiredPhrases": ["i have"],
    "linkers": ["and", "so", "because"],
    "structures": [{"re": "\\b(thank you for|i have refunded|you will see)\\b", "label": "حركات"},
                   {"re": "\\b(working days|reference|ref-)\\b", "label": "إقفال"}]},
  "checklist": ["اعتراف", "شرح في جملة", "فعل", "إقفال بوقت", "مفيش جملة زيادة"]
 },
 "mastery": [
  P("cs02.s8.a1", "obj.cs.moves", "writing", "أي رد جاهز للإرسال؟",
    ["Thank you for reporting this. The card was charged twice. I have refunded one, REF-8821. You will see it in three working days.", "Sorry about that, we will look into it.", "Dear customer, we have received your complaint."],
    "Thank you for reporting this. The card was charged twice. I have refunded one, REF-8821. You will see it in three working days.",
    "أربع حركات", "صح.", {"meaning": "التاني والتالت من غير فعل ولا وقت."}),
  T("cs02.s8.a2", "type_sentence", "obj.cs.moves", "writing", "اكتب بالإنجليزي: خصمت مرتين.",
    ["The card was charged twice"], ["The card was charged twice.", "you were charged twice"], "charged twice", "صح.",
    {"verb-form": "was charged."}, ["verb-form"]),
  T("cs02.s8.a3", "transform", "obj.cs.moves", "writing", "حوّل لإقفال: It is done.",
    ["You will see the refund in three working days"],
    ["You will see the refund in three working days.", "the refund arrives in three working days"],
    "نتيجة + وقت", "صح.", {"meaning": "الإقفال بيقول هيشوف إيه وامتى."}, ["meaning"]),
  B("cs02.s8.a4", "obj.cs.moves", "writing", "رتّب الشرح",
    ["a", "system", "error", "duplicated", "the", "charge"], "a system error duplicated the charge",
    "السبب في جملة", "صح.", {"word-order": "A system error duplicated the charge."}),
  P("cs02.s8.a5", "obj.cs.moves", "writing", "العميل رد غاضب على الرد المختصر. تعمل إيه؟",
    ["I add one sentence that names his frustration, and keep the facts the same.", "I write a long apology.", "I repeat the same email."],
    "I add one sentence that names his frustration, and keep the facts the same.",
    "جملة واحدة زيادة", "صح.", {"meaning": "الاعتذار الطويل مش بيحل، وتكرار نفس الرد بيغضب أكتر."})
 ]
}),
]

LESSONS += [
lesson({
 "id": "cs03", "week": 1, "day": 3, "family": "ask", "level": "B1", "minutes": 10,
 "title": "اطلب الناقص من غير ما تحقق",
 "outcome": "تطلب معلومة ناقصة في سطر واحد، بسببها، وبطريقة سهلة يرد عليها",
 "objective": "تطلب المعلومة الناقصة بشكل بيرجّع رد سريع",
 "scene": "تيكت ناقص معلومة",
 "dialogue": [
  ("I need the money back.", "عايز الفلوس ترجع."),
  ("I can start the refund today. Which order is it for?", "أقدر أبدأ الاسترداد النهارده. عن أي طلب؟"),
  ("The one from last week.", "اللي من الأسبوع اللي فات."),
  ("There are two from last week. One number is enough: 402 or 719?", "فيه اتنين من الأسبوع اللي فات. رقم واحد يكفي: 402 ولا 719؟")
 ],
 "situation_activities": [P("cs03.s2.a1", "obj.cs.ask", "writing",
  "أي سؤال بيرجّع رد بسرعة؟",
  ["There are two orders from last week. Is it 402 or 719?", "Please send more details.", "Can you describe your issue in full?"],
  "There are two orders from last week. Is it 402 or 719?",
  "اختيارين بدل سؤال مفتوح",
  "صح. العميل بيدوس على اختيار بدل ما يكتب فقرة.",
  {"meaning": "«تفاصيل أكتر» بترجّع الشغل للعميل من غير مساعدة."})],
 "input_intro": "تلات جمل من طلب معلومة.",
 "items": [
  ("Which order is it for?", "عن أي طلب؟", "which order"),
  ("One number is enough.", "رقم واحد يكفي.", "one number is enough"),
  ("Is it 402 or 719?", "402 ولا 719؟", "or")
 ],
 "notes": [
  {"id": "note.cs.ask", "title": "سؤال واحد، اختيارات جاهزة",
   "rule": "أحسن طلب معلومة بيدي اختيارات: «is it 402 or 719». وبيقول ليه: «so I can start the refund today». السؤال من غير سبب بيقرأ روتين.",
   "pair": [{"en": "Is it 402 or 719? I can start the refund today.", "ar": "402 ولا 719؟ أقدر أبدأ الاسترداد النهارده."},
            {"en": "Please provide more information.", "ar": "لو سمحت وفر معلومات أكتر."}],
   "arabic": "اختيارين + سبب.",
   "error": "الغلط الشائع: طلب عام من غير اختيارات."},
  {"id": "note.cs.one", "title": "أقل معلومة تكفي",
   "rule": "اطلب أقل حاجة تفصلك عن الحل، مش كل حاجة. العميل بيجاوب أكتر لما الحاجة صغيرة.",
   "pair": [{"en": "One number is enough.", "ar": "رقم واحد يكفي."},
            {"en": "Send us your full name, address, order history and screenshots.", "ar": "ابعت الاسم والعنوان وتاريخ الطلبات وصور."}],
   "arabic": "قليل ومحدد أحسن من كتير.",
   "error": "الغلط الشائع: قائمة طويلة في أول رد."}
 ],
 "guided": [
  B("cs03.s5.a1", "obj.cs.ask", "writing", "رتّب السؤال",
    ["is", "it", "order", "four", "oh", "two", "or", "seven", "one", "nine"],
    "is it order four oh two or seven one nine", "اختيارين + or", "صح.",
    {"word-order": "Is it order 402 or 719?"}),
  T("cs03.s5.a2", "type_sentence", "obj.cs.ask", "writing", "اكتب بالإنجليزي: رقم واحد يكفي.",
    ["One number is enough"], ["One number is enough.", "one order number is enough"], "enough", "صح.",
    {"word-order": "One number is enough."}, ["word-order"]),
  P("cs03.s5.a3", "obj.cs.ask", "writing", "أي طلب بيرجّع رد في دقيقة؟",
    ["Is it the Monday order or the Friday one? I can refund it today.", "Please send all details.", "We need more information to proceed."],
    "Is it the Monday order or the Friday one? I can refund it today.",
    "اختيارين + سبب", "صح.", {"meaning": "الطلبات العامة بتطوّل الحالة."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("cs03.s6.a1", "type_sentence", "obj.cs.ask", "writing", "اكتب بالإنجليزي: عن أي طلب؟",
    ["Which order is it for"], ["Which order is it for?", "which order is this for"], "Which order…", "صح.",
    {"word-order": "Which order is it for?"}, ["word-order"])
 ],
 "write": {
  "prompt": "اكتب 40-70 كلمة: تيكت ناقص. اطلب المعلومة الوحيدة اللي محتاجها، باختيارين، وسبب، وقول هتعمل إيه بعدها.",
  "model": "I can start the refund today. There are two orders from last week on the account, 402 and 719. Which one is it? One number is enough, and I will confirm the refund here as soon as I have it.",
  "rubric": {"objectiveId": "obj.cs.ask", "minWords": 40, "maxWords": 70,
    "requiredPhrases": ["?"],
    "linkers": ["and", "so", "as soon as"],
    "structures": [{"re": "\\b(which|or \\d|is it)\\b", "label": "اختيارين"},
                   {"re": "\\b(i can|i will)\\b", "label": "سبب وفعل"}]},
  "checklist": ["طلب واحد", "اختيارين", "سبب", "قول هتعمل إيه بعدها"]
 },
 "mastery": [
  P("cs03.s8.a1", "obj.cs.ask", "writing", "أي رد بيسرّع الحالة؟",
    ["Is it the 3rd or the 5th? I can refund it now.", "Please provide further details.", "Kindly elaborate your request."],
    "Is it the 3rd or the 5th? I can refund it now.",
    "اختيارين", "صح.", {"meaning": "الصيغ الرسمية بتزيد الوقت."}),
  T("cs03.s8.a2", "type_sentence", "obj.cs.ask", "writing", "اكتب بالإنجليزي: محتاج رقم الطلب.",
    ["I need the order number"], ["I need the order number.", "i need your order number"], "need", "صح.",
    {"word-order": "I need the order number."}, ["word-order"]),
  T("cs03.s8.a3", "transform", "obj.cs.ask", "writing", "حوّل لسؤال باختيارين: Tell me the order.",
    ["Is it order 402 or order 719"], ["Is it order 402 or order 719?", "is it 402 or 719"],
    "or", "صح.", {"meaning": "اختيارين بدل سؤال مفتوح."}, ["meaning"]),
  B("cs03.s8.a4", "obj.cs.ask", "writing", "رتّب السبب",
    ["so", "I", "can", "start", "the", "refund"], "so I can start the refund", "so + الفعل", "صح.",
    {"word-order": "So I can start the refund."}),
  P("cs03.s8.a5", "obj.cs.ask", "writing", "العميل بعت معلومة ناقصة تاني. أي رد؟",
    ["Thank you, that is enough. I have what I need and I will confirm today.", "You did not send the right number.", "Please check again."],
    "Thank you, that is enough. I have what I need and I will confirm today.",
    "شكر + تقدّم", "صح.", {"meaning": "لوم العميل بيطوّل الحالة."})
 ]
}),

lesson({
 "id": "cs04", "week": 1, "day": 4, "family": "no", "level": "B1", "minutes": 11,
 "title": "«لأ» مكتوبة بتحافظ على العميل",
 "outcome": "تكتب رفض بالسياسة في سطرين: الحد، البديل، والاختيار",
 "objective": "ترفض مكتوب من غير ما تخسر العميل",
 "scene": "تيكت بيطلب حاجة ممنوعة بالسياسة",
 "dialogue": [
  ("I want a full refund. It has been five months.", "عايز استرداد كامل. بقاله 5 شهور."),
  ("The refund window is thirty days, so I cannot refund it now.", "مدة الاسترداد 30 يوم، فمش بقدر أرجّع الفلوس دلوقتي."),
  ("So no.", "يعني لأ."),
  ("I can repair it under warranty or give you a credit note. Which is better for you?", "أقدر أصلحه تحت الضمان أو أديك رصيد. أنهي أحسن ليك؟")
 ],
 "situation_activities": [P("cs04.s2.a1", "obj.cs.no", "writing",
  "أي رفض مكتوب بيسيب العميل؟",
  ["The refund window is thirty days, so I cannot refund it now. I can repair it under warranty, or offer a credit note. Which is better for you?",
   "Unfortunately, your request does not meet our refund policy.",
   "No."],
  "The refund window is thirty days, so I cannot refund it now. I can repair it under warranty, or offer a credit note. Which is better for you?",
  "حد + بديلين + اختيار",
  "صح. الرفض اللي معاه اختيار بيقرأ خدمة.",
  {"meaning": "الصيغة الرسمية و«لأ» لوحدها بيسيبوا العميل من غير طريق."})],
 "input_intro": "تلات جمل من رفض مكتوب.",
 "items": [
  ("The refund window is thirty days.", "مدة الاسترداد 30 يوم.", "the refund window"),
  ("I can repair it under warranty.", "أقدر أصلحه تحت الضمان.", "under warranty"),
  ("Which is better for you?", "أنهي أحسن ليك؟", "which is better")
 ],
 "notes": [
  {"id": "note.cs.no", "title": "الرفض المكتوب: حد، بديلين، سؤال",
   "rule": "حد واحد واضح، بديلين، وسؤال اختيار. من غير «unfortunately» في أول سطر، لأنها بتعلن الرفض قبل السبب.",
   "pair": [{"en": "The window is thirty days, so I cannot refund it. I can repair it or offer a credit note. Which is better?", "ar": "المدة 30 يوم، فمش بقدر أرجّع الفلوس. أقدر أصلحه أو أديك رصيد. أنهي أحسن؟"},
            {"en": "Unfortunately, your request does not meet our policy.", "ar": "للأسف، طلبك مش مطابق لسياستنا."}],
   "arabic": "البديل هو اللي بيحوّل الرفض لخدمة.",
   "error": "الغلط الشائع: «unfortunately» + سياسة، من غير بديل."},
  {"id": "note.cs.which", "title": "سؤال اختيار في آخر سطر",
   "rule": "«Which is better for you?» بتخلي العميل يختار بدل ما يفتح شكوى. الرفض من غير سؤال بيقفل الحوار.",
   "pair": [{"en": "Which is better for you?", "ar": "أنهي أحسن ليك؟"},
            {"en": "Let us know.", "ar": "قوللنا."}],
   "arabic": "سؤال بيخلي العميل ماسك قرار.",
   "error": "الغلط الشائع: إقفال مفتوح من غير اختيار."}
 ],
 "guided": [
  T("cs04.s5.a1", "type_sentence", "obj.cs.no", "writing", "اكتب بالإنجليزي: مش بقدر أرجّع الفلوس دلوقتي.",
    ["I cannot refund it now"], ["I cannot refund it now.", "i can not refund it now"], "cannot", "صح.",
    {"verb-form": "cannot refund."}, ["verb-form"]),
  B("cs04.s5.a2", "obj.cs.no", "writing", "رتّب السؤال",
    ["which", "is", "better", "for", "you"], "which is better for you", "سؤال اختيار", "صح.",
    {"word-order": "Which is better for you?"}),
  P("cs04.s5.a3", "obj.cs.no", "writing", "أي جملة تتشال؟",
    ["Unfortunately, your request does not meet our policy.", "The refund window is thirty days.", "I can repair it under warranty."],
    "Unfortunately, your request does not meet our policy.",
    "الصيغة الرسمية", "صح.", {"meaning": "«unfortunately» + سياسة بتعلن الرفض من غير بديل."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("cs04.s6.a1", "type_sentence", "obj.cs.no", "writing", "اكتب بالإنجليزي: أقدر أصلحه تحت الضمان.",
    ["I can repair it under warranty"], ["I can repair it under warranty.", "i can offer a repair under warranty"],
    "under warranty", "صح.", {"vocabulary": "under warranty."}, ["vocabulary"])
 ],
 "write": {
  "prompt": "اكتب 50-90 كلمة: رفض استرداد بعد المدة، بحد وبديلين وسؤال اختيار، من غير صيغة رسمية جافة.",
  "model": "The refund window is thirty days, so I cannot refund this order now. What I can do is repair it under warranty at no cost, or give you a credit note for the full amount. Both are available today. Which is better for you?",
  "rubric": {"objectiveId": "obj.cs.no", "minWords": 50, "maxWords": 90,
    "requiredPhrases": ["?"],
    "linkers": ["so", "or", "and"],
    "structures": [{"re": "\\b(i cannot|window|thirty)\\b", "label": "حد"},
                   {"re": "\\b(what i can do|i can repair|credit note)\\b", "label": "بديل"}]},
  "checklist": ["حد واحد", "بديلين", "سؤال اختيار", "من غير unfortunately"]
 },
 "mastery": [
  P("cs04.s8.a1", "obj.cs.no", "writing", "أي رفض بيسيب العميل؟",
    ["I cannot refund it now. I can repair it or give you credit. Which do you prefer?", "Unfortunately we cannot help.", "This is our policy."],
    "I cannot refund it now. I can repair it or give you credit. Which do you prefer?",
    "حد + بديل + اختيار", "صح.", {"meaning": "التاني والتالت بيسيبوا العميل من غير طريق."}),
  T("cs04.s8.a2", "type_sentence", "obj.cs.no", "writing", "اكتب بالإنجليزي: مدة الاسترداد تلاتين يوم.",
    ["The refund window is thirty days"], ["The refund window is thirty days.", "the refund period is 30 days"],
    "window", "صح.", {"vocabulary": "refund window."}, ["vocabulary"]),
  T("cs04.s8.a3", "transform", "obj.cs.no", "writing", "حوّل للبديل: No repair.",
    ["I can offer a credit note instead"], ["I can offer a credit note instead.", "i can give you a credit note instead"],
    "instead", "صح.", {"meaning": "الرفض لازم معاه بديل."}, ["meaning"]),
  B("cs04.s8.a4", "obj.cs.no", "writing", "رتّب البديل",
    ["I", "can", "repair", "it", "under", "warranty"], "I can repair it under warranty",
    "under warranty", "صح.", {"word-order": "I can repair it under warranty."}),
  P("cs04.s8.a5", "obj.cs.no", "writing", "العميل قال «ده مش حل». أي رد؟",
    ["You are right that it is not what you asked for. Here is a third option I can check today.", "It is the best we can do.", "Please read the policy."],
    "You are right that it is not what you asked for. Here is a third option I can check today.",
    "قبول + طريق تالت", "صح.", {"meaning": "«أحسن حاجة عندنا» و«اقرا السياسة» بيقفلوا الحالة."})
 ]
}),

lesson({
 "id": "cs05", "week": 1, "day": 5, "family": "tone", "level": "B1", "minutes": 10,
 "title": "النبرة: تخفيف الطلب والرفض",
 "outcome": "تخفف الطلبات والرفض في الكتابة من غير ما تضعف المعنى",
 "objective": "تستخدم التخفيف المكتوب صح",
 "scene": "مراجعة رد قبل الإرسال",
 "dialogue": [
  ("You must send the ID.", "لازم تبعت البطاقة."),
  ("That reads like an order. What do I write instead?", "دي بتقرأ أمر. أكتب إيه بدلها؟"),
  ("Could you send a copy of your ID? It helps me close this today.", "تقدر تبعت صورة البطاقة؟ بتساعدني أقفل الحالة النهارده."),
  ("Softer, and the reason is still there.", "ألطف، والسبب لسه موجود.")
 ],
 "situation_activities": [P("cs05.s2.a1", "obj.cs.tone", "writing",
  "أي نسخة بتقرأ طلب مش أمر؟",
  ["Could you send a copy of your ID? It helps me close this today.", "You must send the ID.", "Send the ID now."],
  "Could you send a copy of your ID? It helps me close this today.",
  "could you + سبب",
  "صح. التخفيف بيحافظ على الحد وبيشيل الأمر.",
  {"meaning": "الأمر المباشر في الكتابة بيقرأ قسوة حتى لو النية كويسة."})],
 "input_intro": "تلات أدوات تخفيف.",
 "items": [
  ("Could you send a copy of your ID?", "تقدر تبعت صورة البطاقة؟", "could you"),
  ("It helps me close this today.", "بتساعدني أقفل الحالة النهارده.", "it helps me"),
  ("I am afraid we cannot do that.", "للأسف مش بنقدر نعمل كده.", "i am afraid")
 ],
 "notes": [
  {"id": "note.cs.tone", "title": "could you وwould you بدل الأمر",
   "rule": "«Send the ID» أمر. «Could you send the ID?» طلب. نفس المعنى، وفرق كبير في القراءة.",
   "pair": [{"en": "Could you send a copy of your ID?", "ar": "تقدر تبعت صورة البطاقة؟"},
            {"en": "Send the ID.", "ar": "ابعت البطاقة."}],
   "arabic": "زي «ممكن تبعت» بدل «ابعت».",
   "error": "الغلط الشائع: أمر مباشر في أول سطر."},
  {"id": "note.cs.afraid", "title": "«I am afraid» بتلطّف الرفض",
   "rule": "«I am afraid we cannot do that» ألطف من «We cannot do that»، من غير ما تلغي الحد. بتستخدم مرة واحدة في الرد.",
   "pair": [{"en": "I am afraid we cannot refund this order.", "ar": "للأسف مش بنقدر نرجّع فلوس الطلب ده."},
            {"en": "We cannot do that.", "ar": "مش بنقدر نعمل كده."}],
   "arabic": "تخفيف واحد كفاية.",
   "error": "الغلط الشائع: تكرار التخفيف لحد ما الرفض يختفي."}
 ],
 "guided": [
  T("cs05.s5.a1", "type_sentence", "obj.cs.tone", "writing", "اكتب بالإنجليزي: تقدر تبعت صورة البطاقة؟",
    ["Could you send a copy of your ID"], ["Could you send a copy of your ID?", "could you send your id"],
    "Could you…", "صح.", {"word-order": "Could you send a copy of your ID?"}, ["word-order"]),
  B("cs05.s5.a2", "obj.cs.tone", "writing", "رتّب التخفيف",
    ["I", "am", "afraid", "we", "cannot", "do", "that"], "I am afraid we cannot do that",
    "I am afraid…", "صح.", {"word-order": "I am afraid we cannot do that."}),
  P("cs05.s5.a3", "obj.cs.tone", "writing", "أي نسخة ألطف وبنفس المعنى؟",
    ["I am afraid the refund is not possible after thirty days.", "The refund is impossible.", "No refund."],
    "I am afraid the refund is not possible after thirty days.",
    "تخفيف + سبب", "صح.", {"meaning": "النسختين التانيين قاسيين من غير سبب."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("cs05.s6.a1", "type_sentence", "obj.cs.tone", "writing", "اكتب بالإنجليزي: للأسف مش بنقدر نعمل كده.",
    ["I am afraid we cannot do that"], ["I am afraid we cannot do that.", "i am afraid that we cannot do that"],
    "I am afraid", "صح.", {"word-order": "I am afraid we cannot do that."}, ["word-order"])
 ],
 "write": {
  "prompt": "اكتب 40-70 كلمة: رد بطلب معلومة ورفض صغير، مخفف من غير ما يضعف المعنى.",
  "model": "Could you send a copy of your ID? It helps me close this today. I am afraid the refund is not possible after thirty days, but I can repair the item under warranty. Would that work for you?",
  "rubric": {"objectiveId": "obj.cs.tone", "minWords": 40, "maxWords": 70,
    "requiredPhrases": ["?"],
    "linkers": ["but", "and", "so"],
    "structures": [{"re": "\\b(could you|would you)\\b", "label": "طلب مخفف"},
                   {"re": "\\b(i am afraid|not possible)\\b", "label": "رفض مخفف"}]},
  "checklist": ["طلب مخفف", "رفض مخفف مرة واحدة", "الحد لسه موجود", "سؤال في الآخر"]
 },
 "mastery": [
  P("cs05.s8.a1", "obj.cs.tone", "writing", "أي جملة أنسب في إيميل خدمة؟",
    ["Could you confirm the delivery address?", "Confirm the address.", "You must confirm the address now."],
    "Could you confirm the delivery address?",
    "Could you…", "صح.", {"meaning": "الأمر المباشر بيقرأ قسوة."}),
  T("cs05.s8.a2", "type_sentence", "obj.cs.tone", "writing", "اكتب بالإنجليزي: بتساعدني أقفل الحالة.",
    ["It helps me close this"], ["It helps me close this.", "it helps me close the case"], "helps me", "صح.",
    {"word-order": "It helps me close this."}, ["word-order"]),
  T("cs05.s8.a3", "transform", "obj.cs.tone", "writing", "حوّل للتخفيف: Send the documents.",
    ["Could you send the documents"], ["Could you send the documents?", "could you send the documents please"],
    "Could you…", "صح.", {"word-order": "Could you send the documents?"}, ["word-order"]),
  B("cs05.s8.a4", "obj.cs.tone", "writing", "رتّب الطلب المخفف",
    ["would", "that", "work", "for", "you"], "would that work for you", "سؤال اختيار", "صح.",
    {"word-order": "Would that work for you?"}),
  P("cs05.s8.a5", "obj.cs.tone", "writing", "الرد بقى مخفف زيادة والعميل مش فاهم الرفض. تعمل إيه؟",
    ["I say the limit in one plain sentence, once, and keep the rest soft.", "I soften it more.", "I remove the refusal."],
    "I say the limit in one plain sentence, once, and keep the rest soft.",
    "حد واضح مرة واحدة", "صح.", {"meaning": "التخفيف الزيادة بيضيّع المعنى."})
 ]
}),
]

LESSONS += [
lesson({
 "id": "cs06", "week": 2, "day": 1, "family": "articles", "level": "B1", "minutes": 10,
 "title": "أدوات التعريف والجمع في كتابة الخدمة",
 "outcome": "تكتب «the refund» و«two charges» صح، وتشيل الغلطة اللي بتفضل في التيكت",
 "objective": "تستخدم the والجمع صح في الكتابة للعميل",
 "scene": "مراجعة رد فيه غلطات صغيرة",
 "dialogue": [
  ("I refund second charge.", "I refund second charge."),
  ("Which two words are missing?", "أنهي كلمتين ناقصين؟"),
  ("«the» before second, and «charge» needs an s.", "«the» قبل second، و«charge» محتاجة s."),
  ("I refunded the second charge.", "I refunded the second charge.")
 ],
 "situation_activities": [P("cs06.s2.a1", "obj.cs.articles", "grammar",
  "أي جملة مظبوطة؟",
  ["I refunded the second charge.", "I refunded second charge.", "I refunded the second charges."],
  "I refunded the second charge.",
  "the + مفرد محدد",
  "صح. «the second» بيحدد، والخصم واحد فمفرد.",
  {"meaning": "المقال الناقص والجمع الغلط بيتقروا إهمال في تيكت بيتقرأه مدير."})],
 "input_intro": "تلات جمل بالصح والغلط.",
 "items": [
  ("I refunded the second charge.", "ارتجعت الخصم التاني.", "the second charge"),
  ("There are two charges on the account.", "فيه خصمين على الحساب.", "two charges"),
  ("The refund will show tomorrow.", "الاسترداد هيبان بكرة.", "the refund")
 ],
 "notes": [
  {"id": "note.cs.articles", "title": "the للحاجة المعروفة، والجمع للعدد",
   "rule": "«the» لما الاتنين عارفين الحاجة (the charge, the order, the refund). والعدد اللي أكبر من واحد بياخد جمع (two charges, three orders).",
   "pair": [{"en": "I refunded the second charge.", "ar": "ارتجعت الخصم التاني."},
            {"en": "There are two charges on the account.", "ar": "فيه خصمين على الحساب."}],
   "arabic": "زي «الخصم» و«خصمين».",
   "error": "الغلط الشائع: «I refunded second charge» و«two charge»."},
  {"id": "note.cs.measure", "title": "الحاجة المحددة بتحتاج the حتى لو مش مذكورة قبلها",
   "rule": "«the order» و«the account» معروفة من السياق، فبتاخد the من أول مرة في التيكت.",
   "pair": [{"en": "The order on your account shipped today.", "ar": "الطلب اللي على حسابك اتشحن النهارده."},
            {"en": "Order shipped today.", "ar": "طلب اتشحن النهارده."}],
   "arabic": "الحاجة المعروفة بتاخد the.",
   "error": "الغلط الشائع: حذف the في كل مكان."}
 ],
 "guided": [
  T("cs06.s5.a1", "transform", "obj.cs.articles", "grammar", "صحّح: I refunded second charge.",
    ["I refunded the second charge"], ["I refunded the second charge.", "i refunded the second charge"],
    "the + جمع/مفرد", "صح.", {"article": "the second charge."}, ["article"]),
  T("cs06.s5.a2", "type_sentence", "obj.cs.articles", "grammar", "اكتب بالإنجليزي: فيه خصمين على الحساب.",
    ["There are two charges on the account"], ["There are two charges on the account.", "there are 2 charges on the account"],
    "two + جمع", "صح.", {"plural": "charges."}, ["plural"]),
  P("cs06.s5.a3", "obj.cs.articles", "grammar", "أي جملة مظبوطة؟",
    ["The refund will show in three working days.", "Refund will show in three working day.", "The refunds will show in three working days."],
    "The refund will show in three working days.",
    "the + مفرد + جمع", "صح.", {"article": "the refund، three working days."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("cs06.s6.a1", "type_sentence", "obj.cs.articles", "grammar", "اكتب بالإنجليزي: ارتجعت الخصم التاني.",
    ["I refunded the second charge"], ["I refunded the second charge.", "i have refunded the second charge"],
    "the second charge", "صح.", {"article": "the second charge."}, ["article"])
 ],
 "write": {
  "prompt": "اكتب 40-70 كلمة: رد على عميل عنده خصمين. استخدم the والجمع صح، واذكر الرقم والمدة.",
  "model": "I can see two charges on the account. The second charge was a system error, and I refunded it this morning. The refund will show in three working days. If it does not appear, reply here and I will check the account again.",
  "rubric": {"objectiveId": "obj.cs.articles", "minWords": 40, "maxWords": 70,
    "requiredPhrases": ["the"],
    "linkers": ["and", "if", "so"],
    "structures": [{"re": "\\b(the \\w+)\\b", "label": "the"},
                   {"re": "\\b(two charges|working days)\\b", "label": "جمع"}]},
  "checklist": ["the قبل الحاجة المعروفة", "جمع بعد الأرقام", "رقم ومدة", "مفيش جملة ناقصة كلمة"]
 },
 "mastery": [
  P("cs06.s8.a1", "obj.cs.articles", "grammar", "أي جملة مظبوطة؟",
    ["I sent the confirmation to the customer.", "I sent confirmation to customer.", "I sent the confirmations to the customer."],
    "I sent the confirmation to the customer.",
    "the للاتنين", "صح.", {"article": "the confirmation، the customer."}),
  T("cs06.s8.a2", "type_sentence", "obj.cs.articles", "grammar", "اكتب بالإنجليزي: الاسترداد هيبان بكرة.",
    ["The refund will show tomorrow"], ["The refund will show tomorrow.", "the refund shows tomorrow"],
    "the refund", "صح.", {"article": "the refund."}, ["article"]),
  T("cs06.s8.a3", "transform", "obj.cs.articles", "grammar", "صحّح: three order on account",
    ["Three orders on the account"], ["Three orders on the account.", "there are three orders on the account"],
    "جمع + the", "صح.", {"plural": "orders."}, ["plural"]),
  B("cs06.s8.a4", "obj.cs.articles", "grammar", "رتّب الجملة",
    ["the", "refund", "will", "show", "in", "three", "days"], "the refund will show in three days",
    "the refund", "صح.", {"word-order": "The refund will show in three days."}),
  P("cs06.s8.a5", "obj.cs.articles", "grammar", "أي جملة فيها غلطة؟",
    ["I refunded second charge yesterday.", "I refunded the second charge yesterday.", "I refunded both charges yesterday."],
    "I refunded second charge yesterday.",
    "ناقصة the", "صح.", {"article": "«the second charge»."})
 ]
}),

lesson({
 "id": "cs07", "week": 2, "day": 2, "family": "perfect", "level": "B1", "minutes": 10,
 "title": "I have checked مقابل I check",
 "outcome": "تفرّق بين اللي عملته واللي بتعمله كل مرة، في الكتابة للعميل",
 "objective": "تستخدم المضارع التام لما النتيجة بتهم العميل",
 "scene": "مراجعة جملتين في تيكت",
 "dialogue": [
  ("I check the payment.", "I check the payment."),
  ("Did you finish checking it?", "خلصت الشيك؟"),
  ("Yes, five minutes ago.", "أيوه، من خمس دقايق."),
  ("Then it is «I have checked the payment». The customer needs the result, not your habit.", "يبقى «I have checked the payment». العميل محتاج النتيجة، مش عادتك.")
 ],
 "situation_activities": [P("cs07.s2.a1", "obj.cs.perfect", "grammar",
  "خلصت الشيك حالاً. أي جملة صح؟",
  ["I have checked the payment.", "I check the payment.", "I am checking the payment yesterday."],
  "I have checked the payment.",
  "have + p.p. للنتيجة",
  "صح. المضارع التام بيقول للعميل إن فيه نتيجة موجودة دلوقتي.",
  {"meaning": "الحاضر البسيط بيقرأ عادة، والعميل مش عارف إذا حصل حاجة."})],
 "input_intro": "تلات جمل بفرق الزمن.",
 "items": [
  ("I have checked the payment.", "شيكت على الدفع (والنتيجة موجودة).", "i have checked"),
  ("I check the queue every morning.", "براجع الطابور كل صباح.", "every morning"),
  ("The refund has been applied.", "الاسترداد اتطبق.", "has been applied")
 ],
 "notes": [
  {"id": "note.cs.perfect", "title": "have checked = النتيجة موجودة دلوقتي",
   "rule": "«I have checked» بتقول للعميل إن الشغل خلص ونتيجته موجودة. «I check» بتقول إنك بتعملها عادة، والعميل مش عارف حصل حاجة ولا لأ.",
   "pair": [{"en": "I have checked the payment and it is matched.", "ar": "شيكت على الدفع وهو مربوط."},
            {"en": "I check the payment.", "ar": "براجع الدفع."}],
   "arabic": "زي «شيكت» مقابل «براجع».",
   "error": "الغلط الشائع: «I check» في رد بيقول إن الشغل خلص."},
  {"id": "note.cs.hasbeen", "title": "has been applied = اتطبق",
   "rule": "لما الحاجة اتعملت من غير ما تقول مين عملها، «has been applied» أنسب من «I applied» لو الإجراء آلي.",
   "pair": [{"en": "The refund has been applied to the account.", "ar": "الاسترداد اتطبق على الحساب."},
            {"en": "The refund applies to the account.", "ar": "الاسترداد بيتطبق على الحساب."}],
   "arabic": "النتيجة أهم من الفاعل.",
   "error": "الغلط الشائع: زمن غلط بيخلي العميل يسأل تاني."}
 ],
 "guided": [
  T("cs07.s5.a1", "type_sentence", "obj.cs.perfect", "grammar", "اكتب بالإنجليزي: شيكت على الدفع وهو مربوط.",
    ["I have checked the payment and it is matched"], ["I have checked the payment and it is matched.", "i checked the payment and it is matched"],
    "have checked", "صح.", {"verb-form": "have checked."}, ["verb-form"]),
  T("cs07.s5.a2", "transform", "obj.cs.perfect", "grammar", "حوّل للنتيجة: I check the order.",
    ["I have checked the order"], ["I have checked the order.", "i checked the order"], "have checked", "صح.",
    {"verb-form": "have checked."}, ["verb-form"]),
  P("cs07.s5.a3", "obj.cs.perfect", "grammar", "أي جملة بتطمّن العميل؟",
    ["I have refunded the second charge.", "I refund charges like this.", "I am refunding."],
    "I have refunded the second charge.",
    "نتيجة خلصت", "صح.", {"meaning": "التاني عادة، والتالت لسه شغال."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("cs07.s6.a1", "type_sentence", "obj.cs.perfect", "grammar", "اكتب بالإنجليزي: الاسترداد اتطبق.",
    ["The refund has been applied"], ["The refund has been applied.", "the refund was applied"], "has been applied", "صح.",
    {"verb-form": "has been applied."}, ["verb-form"])
 ],
 "write": {
  "prompt": "اكتب 40-70 كلمة: رد بيقول للعميل إيه اللي خلص فعلاً وإيه اللي هيحصل. استخدم المضارع التام مرتين.",
  "model": "I have checked the account and I have matched the payment to the order. The duplicate charge has been refunded, reference REF-8821. The money will show in three working days. I have also sent a confirmation to your email.",
  "rubric": {"objectiveId": "obj.cs.perfect", "minWords": 40, "maxWords": 70,
    "requiredPhrases": ["have"],
    "linkers": ["and", "so", "also"],
    "structures": [{"re": "\\b(have checked|have matched|has been)\\b", "label": "مضارع تام"},
                   {"re": "\\b(will show|working days)\\b", "label": "خطوة جاية"}]},
  "checklist": ["حاجة خلصت بالمضارع التام", "حاجة جاية بالمستقبل", "مرجع", "من غير I check"]
 },
 "mastery": [
  P("cs07.s8.a1", "obj.cs.perfect", "grammar", "أي جملة صح بعد ما خلصت الشغل؟",
    ["I have applied the credit.", "I apply the credit.", "I applying the credit."],
    "I have applied the credit.", "have + p.p.", "صح.", {"verb-form": "have applied."}),
  T("cs07.s8.a2", "type_sentence", "obj.cs.perfect", "grammar", "اكتب بالإنجليزي: بعتت تأكيد على الإيميل.",
    ["I have sent a confirmation to your email"], ["I have sent a confirmation to your email.", "i sent a confirmation to your email"],
    "have sent", "صح.", {"verb-form": "have sent."}, ["verb-form"]),
  T("cs07.s8.a3", "transform", "obj.cs.perfect", "grammar", "حوّل للنتيجة: I fix the problem.",
    ["I have fixed the problem"], ["I have fixed the problem.", "i fixed the problem"], "have fixed", "صح.",
    {"verb-form": "have fixed."}, ["verb-form"]),
  B("cs07.s8.a4", "obj.cs.perfect", "grammar", "رتّب الجملة",
    ["the", "refund", "has", "been", "applied"], "the refund has been applied", "has been applied", "صح.",
    {"word-order": "The refund has been applied."}),
  P("cs07.s8.a5", "obj.cs.perfect", "grammar", "العميل سأل «هل عملتوا حاجة؟». أي رد؟",
    ["Yes. I have checked it and applied the fix. It shows now.", "Yes, we check these every day.", "It will be checked."],
    "Yes. I have checked it and applied the fix. It shows now.",
    "نتيجة + دلوقتي", "صح.", {"meaning": "التاني عادة، والتالت لسه مستقبل."})
 ]
}),

lesson({
 "id": "cs08", "week": 2, "day": 3, "family": "sentence", "level": "B1", "minutes": 10,
 "title": "جملة واحدة لفعل واحد",
 "outcome": "تقسّم الجملة الطويلة المسلسلة بـ and، وتخلي كل فعل في جملته",
 "objective": "تكتب جملة قصيرة لكل فعل عشان العميل يلاقي المطلوب",
 "scene": "رد طويل من غير نقط",
 "dialogue": [
  ("I checked the order and the payment and the address and I called the courier and he said it will come tomorrow and I told the customer.", "I checked the order and the payment and the address and I called the courier and he said it will come tomorrow and I told the customer."),
  ("Where is the action the customer has to take?", "فين الفعل اللي العميل لازم يعمله؟"),
  ("Nowhere. It is one sentence with five ands.", "مفيش. دي جملة واحدة فيها خمس and."),
  ("So split it: one fact per sentence, and the action last.", "يبقى قسّمها: حقيقة في كل جملة، والفعل في الآخر.")
 ],
 "situation_activities": [P("cs08.s2.a1", "obj.cs.sentence", "writing",
  "أي نسخة بتخلي العميل يلاقي المطلوب؟",
  ["I checked the order and the payment. The courier confirms delivery tomorrow. You do not need to do anything.", "I checked the order and the payment and the address and the courier said tomorrow so you do not need to do anything.", "The order, payment, address and courier were checked and delivery is tomorrow and nothing is needed from you."],
  "I checked the order and the payment. The courier confirms delivery tomorrow. You do not need to do anything.",
  "جملة لكل حقيقة",
  "صح. تلات جمل، وكل واحدة بتوصل حاجة، والمطلوب واضح.",
  {"meaning": "الجملة المسلسلة بتخلي المطلوب يغرق في النص."})],
 "input_intro": "تلات جمل قصيرة بدل واحدة طويلة.",
 "items": [
  ("I checked the order and the payment.", "شيكت على الطلب والدفع.", "i checked"),
  ("The courier confirms delivery tomorrow.", "الكوريير بيأكد التسليم بكرة.", "confirms"),
  ("You do not need to do anything.", "مش محتاج تعمل حاجة.", "do not need")
 ],
 "notes": [
  {"id": "note.cs.sentence", "title": "فعل واحد في الجملة، والمطلوب في الآخر",
   "rule": "الجملة الطويلة بـ and بتخلي العميل يقرا مرتين. قسّمها: حقيقة، حقيقة، والمطلوب في جملة لوحده في الآخر.",
   "pair": [{"en": "The courier confirms delivery tomorrow. You do not need to do anything.", "ar": "الكوريير بيأكد التسليم بكرة. مش محتاج تعمل حاجة."},
            {"en": "The courier said tomorrow and you do not need to do anything and the order was checked.", "ar": "الكوريير قال بكرة وانت مش محتاج تعمل حاجة والطلب اتشيك عليه."}],
   "arabic": "جملة قصيرة لكل حاجة.",
   "error": "الغلط الشائع: جملة واحدة فيها تلات and."},
  {"id": "note.cs.action", "title": "المطلوب من العميل جملة لوحده",
   "rule": "«You do not need to do anything» أو «Please reply with the number» جملة مستقلة، عشان متضيعش وسط الشرح.",
   "pair": [{"en": "Please reply with the order number.", "ar": "رد برقم الطلب لو سمحت."},
            {"en": "If you can reply with the order number that would help because we need it.", "ar": "لو تقدر ترد برقم الطلب ده هيساعد لأننا محتاجينه."}],
   "arabic": "المطلوب واضح لوحده.",
   "error": "الغلط الشائع: الطلب مدفون في جملة طويلة."}
 ],
 "guided": [
  T("cs08.s5.a1", "type_sentence", "obj.cs.sentence", "writing", "اكتب جملتين: شيكت على الطلب، والكوريير بيأكد بكرة.",
    ["I checked the order. The courier confirms tomorrow"],
    ["I checked the order. The courier confirms tomorrow.", "i checked the order the courier confirms tomorrow"],
    "جملة لكل حقيقة", "صح.", {"word-order": "I checked the order. The courier confirms tomorrow."}, ["word-order"]),
  B("cs08.s5.a2", "obj.cs.sentence", "writing", "رتّب المطلوب",
    ["you", "do", "not", "need", "to", "do", "anything"], "you do not need to do anything",
    "جملة مستقلة", "صح.", {"word-order": "You do not need to do anything."}),
  P("cs08.s5.a3", "obj.cs.sentence", "writing", "أي جملة طويلة محتاجة تقسيم؟",
    ["I called the courier and he said tomorrow and I told the customer and he was happy.", "I called the courier. He confirmed tomorrow.", "The courier confirmed tomorrow."],
    "I called the courier and he said tomorrow and I told the customer and he was happy.",
    "أكتر من فعلين", "صح.", {"meaning": "الجملتين التانيين قصيرين وواضحين."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("cs08.s6.a1", "type_sentence", "obj.cs.sentence", "writing", "اكتب بالإنجليزي: مش محتاج تعمل حاجة.",
    ["You do not need to do anything"], ["You do not need to do anything.", "you don't need to do anything"],
    "do not need", "صح.", {"word-order": "You do not need to do anything."}, ["word-order"])
 ],
 "write": {
  "prompt": "اكتب 50-90 كلمة: رد على عميل، جملة لكل حقيقة، والمطلوب منه في جملة لوحده.",
  "model": "I checked the order and the payment this morning. The payment was duplicated by a system error. I refunded the second charge, reference REF-8821. The courier confirms delivery tomorrow. You do not need to do anything. If the order does not arrive, reply here.",
  "rubric": {"objectiveId": "obj.cs.sentence", "minWords": 50, "maxWords": 90,
    "requiredPhrases": ["."],
    "linkers": ["and", "if", "so"],
    "structures": [{"re": "\\b(you do not need|please reply|you can)\\b", "label": "المطلوب"},
                   {"re": "\\.\\s+[A-Z]", "label": "جمل مقسمة"}]},
  "checklist": ["جملة لكل حقيقة", "المطلوب جملة لوحده", "مفيش and كتير", "إقفال واضح"]
 },
 "mastery": [
  P("cs08.s8.a1", "obj.cs.sentence", "writing", "أي رد أسهل في القراءة؟",
    ["I checked the order. It ships today. You do not need to do anything.", "I checked the order and it ships today and you do not need to do anything and thanks.", "Checking order shipping today nothing needed."],
    "I checked the order. It ships today. You do not need to do anything.",
    "جمل قصيرة", "صح.", {"meaning": "التاني مسلسل، والتالت ناقص كلمات."}),
  T("cs08.s8.a2", "type_sentence", "obj.cs.sentence", "writing", "اكتب بالإنجليزي: الكوريير بيأكد بكرة.",
    ["The courier confirms tomorrow"], ["The courier confirms tomorrow.", "the courier confirmed tomorrow"], "confirms", "صح.",
    {"verb-form": "confirms."}, ["verb-form"]),
  T("cs08.s8.a3", "transform", "obj.cs.sentence", "writing", "قسّم الجملة: I checked the order and it ships today.",
    ["I checked the order. It ships today"],
    ["I checked the order. It ships today.", "i checked the order it ships today"],
    "نقطتين بدل and", "صح.", {"word-order": "I checked the order. It ships today."}, ["word-order"]),
  B("cs08.s8.a4", "obj.cs.sentence", "writing", "رتّب جملة المطلوب",
    ["please", "reply", "with", "the", "order", "number"], "please reply with the order number",
    "جملة طلب", "صح.", {"word-order": "Please reply with the order number."}),
  P("cs08.s8.a5", "obj.cs.sentence", "writing", "الرد طويل والعميل سأل «إيه المطلوب مني؟». تعمل إيه؟",
    ["I put the action in its own sentence at the end.", "I write it in bold inside the paragraph.", "I repeat the whole message."],
    "I put the action in its own sentence at the end.",
    "جملة مستقلة", "صح.", {"meaning": "التشديد مش بديل عن التنظيم."})
 ]
}),
]

LESSONS += [
lesson({
 "id": "cs09", "week": 2, "day": 4, "family": "structure", "level": "B1", "minutes": 10,
 "title": "الشرح الطويل: نقط وترتيب",
 "outcome": "تشرح حاجة معقدة في تلات نقط مرتبة، وتخلي العميل يعرف يقراها بالترتيب",
 "objective": "تنظّم شرح طويل بنقط وترتيب منطقي",
 "scene": "تيكت محتاج شرح إجراء من تلات خطوات",
 "dialogue": [
  ("How do I get the refund?", "أجيب الاسترداد إزاي؟"),
  ("Three steps, numbered: one, open the app and tap payments; two, choose the charge; three, confirm the refund.", "تلات خطوات مرقمة: واحد، افتح التطبيق ودوس على المدفوعات؛ اتنين، اختار الخصم؛ تلاتة، أكد الاسترداد."),
  ("And if the app does not open?", "ولو التطبيق مفتحش؟"),
  ("That is a fourth line, on its own: if the app does not open, reply here.", "ده سطر رابع لوحده: لو التطبيق مفتحش، رد هنا.")
 ],
 "situation_activities": [P("cs09.s2.a1", "obj.cs.structure", "writing",
  "أي شرح بيوصّل الإجراء؟",
  ["1. Open the app and tap payments. 2. Choose the charge. 3. Confirm the refund. If the app does not open, reply here.", "You need to go to the app and find payments and then choose the charge and confirm and if it does not open tell us.", "The refund can be requested via the payments section."],
  "1. Open the app and tap payments. 2. Choose the charge. 3. Confirm the refund. If the app does not open, reply here.",
  "خطوات مرقمة + احتياطي",
  "صح. العميل بيقدر يمشي خطوة خطوة، والاحتياطي واضح.",
  {"meaning": "الجملة المسلسلة بتخلي العميل يقرا مرتين، والوصف العام مش خطوات."})],
 "input_intro": "تلات جمل من شرح منظم.",
 "items": [
  ("Open the app and tap payments.", "افتح التطبيق ودوس على المدفوعات.", "open the app"),
  ("Choose the charge you want to refund.", "اختار الخصم اللي عايز ترجعه.", "choose the charge"),
  ("If the app does not open, reply here.", "لو التطبيق مفتحش، رد هنا.", "if the app does not open")
 ],
 "notes": [
  {"id": "note.cs.structure", "title": "خطوات مرقمة، وأمر واحد في كل خطوة",
   "rule": "كل خطوة بفعل واحد ومرقمة. من غير ترقيم العميل بيقرا مرتين ويسأل تاني.",
   "pair": [{"en": "1. Open the app. 2. Tap payments. 3. Choose the charge.", "ar": "1. افتح التطبيق. 2. دوس مدفوعات. 3. اختار الخصم."},
            {"en": "Open the app and then go to payments and choose the charge.", "ar": "افتح التطبيق وبعدها روح للمدفوعات واختار الخصم."}],
   "arabic": "خطوة، خطوة، خطوة.",
   "error": "الغلط الشائع: كل الخطوات في جملة."},
  {"id": "note.cs.fallback", "title": "سطر احتياطي في الآخر",
   "rule": "«If the app does not open, reply here» بيمنع تيكت تاني. أي شرح من غير احتياطي بيسيب العميل يوقف في نص الطريق.",
   "pair": [{"en": "If the app does not open, reply here.", "ar": "لو التطبيق مفتحش، رد هنا."},
            {"en": "It should work.", "ar": "المفروض يشتغل."}],
   "arabic": "خطة لو حاجة وقعت.",
   "error": "الغلط الشائع: شرح من غير احتياطي."}
 ],
 "guided": [
  B("cs09.s5.a1", "obj.cs.structure", "writing", "رتّب الخطوة التانية",
    ["choose", "the", "charge", "you", "want", "to", "refund"], "choose the charge you want to refund",
    "فعل واحد", "صح.", {"word-order": "Choose the charge you want to refund."}),
  T("cs09.s5.a2", "type_sentence", "obj.cs.structure", "writing", "اكتب بالإنجليزي: لو التطبيق مفتحش، رد هنا.",
    ["If the app does not open, reply here"], ["If the app does not open, reply here.", "if the app does not open reply here"],
    "If + الأمر", "صح.", {"word-order": "If the app does not open, reply here."}, ["word-order"]),
  P("cs09.s5.a3", "obj.cs.structure", "writing", "أي شرح بيمنع تيكت تاني؟",
    ["1. Open the app. 2. Choose the charge. 3. Confirm. If it does not open, reply here.", "The refund is in the app.", "Try the app."],
    "1. Open the app. 2. Choose the charge. 3. Confirm. If it does not open, reply here.",
    "خطوات + احتياطي", "صح.", {"meaning": "التاني والتالت مش خطوات."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("cs09.s6.a1", "type_sentence", "obj.cs.structure", "writing", "اكتب بالإنجليزي: افتح التطبيق ودوس على المدفوعات.",
    ["Open the app and tap payments"], ["Open the app and tap payments.", "open the app then tap on payments"],
    "فعل + فعل", "صح.", {"word-order": "Open the app and tap payments."}, ["word-order"])
 ],
 "write": {
  "prompt": "اكتب 50-90 كلمة: شرح من تلات خطوات مرقمة للاسترداد، وسطر احتياطي في الآخر.",
  "model": "1. Open the app and tap payments. 2. Choose the charge you want to refund. 3. Confirm the refund and you will get a reference number. The refund shows in three working days. If the app does not open, reply here and I will do it for you.",
  "rubric": {"objectiveId": "obj.cs.structure", "minWords": 50, "maxWords": 90,
    "requiredPhrases": ["if"],
    "linkers": ["and", "if", "so"],
    "structures": [{"re": "\\b(1\\.|2\\.|3\\.)\\b", "label": "ترقيم"},
                   {"re": "\\b(if the app|reply here|does not open)\\b", "label": "احتياطي"}]},
  "checklist": ["تلات خطوات مرقمة", "فعل واحد في كل خطوة", "سطر احتياطي", "مدة"]
 },
 "mastery": [
  P("cs09.s8.a1", "obj.cs.structure", "writing", "أي شرح أسهل في التنفيذ؟",
    ["1. Tap payments. 2. Choose the charge. 3. Confirm.", "Tap payments then choose the charge then confirm.", "Payments, charge, confirm."],
    "1. Tap payments. 2. Choose the charge. 3. Confirm.",
    "مرقم", "صح.", {"meaning": "التاني مسلسل، والتالت مش جمل."}),
  T("cs09.s8.a2", "type_sentence", "obj.cs.structure", "writing", "اكتب بالإنجليزي: اختار الخصم.",
    ["Choose the charge"], ["Choose the charge.", "select the charge"], "أمر بفعل واحد", "صح.",
    {"verb-form": "Choose."}, ["verb-form"]),
  T("cs09.s8.a3", "transform", "obj.cs.structure", "writing", "حوّل لخطوتين: Open the app and tap payments.",
    ["1. Open the app. 2. Tap payments"],
    ["1. Open the app. 2. Tap payments.", "1 open the app 2 tap payments"],
    "خطوتين", "صح.", {"word-order": "1. Open the app. 2. Tap payments."}, ["word-order"]),
  B("cs09.s8.a4", "obj.cs.structure", "writing", "رتّب الاحتياطي",
    ["reply", "here", "if", "the", "app", "does", "not", "open"], "reply here if the app does not open",
    "الاحتياطي في الآخر", "صح.", {"word-order": "Reply here if the app does not open."}),
  P("cs09.s8.a5", "obj.cs.structure", "writing", "العميل عمل الخطوات ووصل لنص الطريق. أي رد؟",
    ["Tell me the last screen you see, and I will take the next step from here.", "Follow the steps again.", "It should work."],
    "Tell me the last screen you see, and I will take the next step from here.",
    "سؤال محدد + استمرار", "صح.", {"meaning": "إعادة الخطوات بتحمّل العميل الشغل."})
 ]
}),

lesson({
 "id": "cs10", "week": 2, "day": 5, "family": "public", "level": "B1", "minutes": 10,
 "title": "الرد العام: الجمهور مش العميل",
 "outcome": "ترد على تقييم عام بشكل بيخدم اللي بيقرا، ويحوّل التفاصيل للخاص",
 "objective": "تكتب رد عام بيعالج الشكوى من غير ما تنشر بيانات",
 "scene": "تقييم عام بتلات نجوم",
 "dialogue": [
  ("Two stars. Order 402-719 came late and the driver was rude.", "نجمتين. الطلب 402-719 اتأخر والسواق كان قليل الأدب."),
  ("Five hundred people will read my reply. What do I say?", "خمسمية واحد هيقروا ردّي. أقول إيه؟"),
  ("Thank the reviewer, say sorry, say what you will do, and ask them to message privately.", "اشكر، اعتذر، قول هتعمل إيه، واطلب منهم يراسلوك على الخاص."),
  ("And never repeat the order number.", "وعمرك ما تكرر رقم الطلب.")
 ],
 "situation_activities": [P("cs10.s2.a1", "obj.cs.public", "writing",
  "أي رد عام صح؟",
  ["Thank you for telling us. We are sorry about the delay and the driver. Please message us privately with your order number so we can fix it today.", "Order 402-719 was late because the driver was new. We apologise.", "We cannot comment on individual orders."],
  "Thank you for telling us. We are sorry about the delay and the driver. Please message us privately with your order number so we can fix it today.",
  "شكر + اعتذار + خاص",
  "صح. الرد بيخدم اللي بيقرا، وبيحافظ على الخصوصية.",
  {"meaning": "نشر تفاصيل الطلب بيضر العميل، والرفض بيضر الشركة."})],
 "input_intro": "تلات جمل من رد عام.",
 "items": [
  ("Thank you for telling us.", "شكراً إنك قلتلنا.", "thank you for telling us"),
  ("Please message us privately.", "راسلنا على الخاص.", "privately"),
  ("So we can fix it today.", "عشان نصلحها النهارده.", "fix it today")
 ],
 "notes": [
  {"id": "note.cs.public", "title": "الرد العام: شكر، اعتذار، فعل، ودعوة للخاص",
   "rule": "أربع حاجات، من غير أي تفصيل شخصي. اللي بيقرا لازم يشوف إنكم بتتعاملوا، والعميل لازم يعرف يكمل معاكم.",
   "pair": [{"en": "Thank you for telling us. We are sorry. Please message us privately so we can fix it today.", "ar": "شكراً إنك قلتلنا. آسفين. راسلنا على الخاص عشان نصلحها النهارده."},
            {"en": "Your order 402-719 was late because the driver was new.", "ar": "طلبك 402-719 اتأخر لأن السواق جديد."}],
   "arabic": "العلن للشكل، والخاص للتفاصيل.",
   "error": "الغلط الشائع: تفاصيل الطلب في العلن."},
  {"id": "note.cs.never", "title": "ممنوع: أرقام، أسماء، وتفاصيل دفع",
   "rule": "في الرد العام مفيش رقم طلب، ولا اسم، ولا مبلغ. أي واحد منهم بيحوّل الشكوى لمشكلة خصوصية.",
   "pair": [{"en": "Please message us privately with the order number.", "ar": "راسلنا على الخاص برقم الطلب."},
            {"en": "Your order 402-719 for 1,200 EGP.", "ar": "طلبك 402-719 بـ 1200 جنيه."}],
   "arabic": "الخصوصية أهم من التوضيح.",
   "error": "الغلط الشائع: الرد بالتفاصيل لإثبات إنك عرفت المشكلة."}
 ],
 "guided": [
  T("cs10.s5.a1", "type_sentence", "obj.cs.public", "writing", "اكتب بالإنجليزي: راسلنا على الخاص.",
    ["Please message us privately"], ["Please message us privately.", "please contact us privately"],
    "privately", "صح.", {"word-order": "Please message us privately."}, ["word-order"]),
  B("cs10.s5.a2", "obj.cs.public", "writing", "رتّب الرد",
    ["thank", "you", "for", "telling", "us"], "thank you for telling us", "شكر أول", "صح.",
    {"word-order": "Thank you for telling us."}),
  P("cs10.s5.a3", "obj.cs.public", "writing", "إيه اللي ممنوع في الرد العام؟",
    ["The order number and the amount", "A thank you", "An invitation to message privately"],
    "The order number and the amount", "الخصوصية", "صح.", {"meaning": "الشكر والدعوة جزء من الرد."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("cs10.s6.a1", "type_sentence", "obj.cs.public", "writing", "اكتب بالإنجليزي: عشان نصلحها النهارده.",
    ["So we can fix it today"], ["So we can fix it today.", "so we can fix this today"], "so we can", "صح.",
    {"word-order": "So we can fix it today."}, ["word-order"])
 ],
 "write": {
  "prompt": "اكتب 50-90 كلمة: رد عام على تقييم نجمتين، من غير أي تفصيل شخصي، وبفعل ودعوة للخاص.",
  "model": "Thank you for telling us, and we are sorry about the delay and about the driver. That is not the service we want. Please message us privately with your order number so we can look at it today. We would like the chance to put it right.",
  "rubric": {"objectiveId": "obj.cs.public", "minWords": 50, "maxWords": 90,
    "requiredPhrases": ["privately"],
    "linkers": ["and", "so", "that"],
    "structures": [{"re": "\\b(thank you|we are sorry)\\b", "label": "شكر واعتذار"},
                   {"re": "\\b(privately|message us|so we can)\\b", "label": "دعوة وفعل"}]},
  "checklist": ["شكر", "اعتذار محدد", "فعل", "دعوة للخاص", "مفيش أرقام ولا أسماء"]
 },
 "mastery": [
  P("cs10.s8.a1", "obj.cs.public", "writing", "أي رد عام آمن؟",
    ["Thank you for the review. Please message us privately so we can help.", "Your refund of 400 EGP was sent.", "We do not discuss reviews."],
    "Thank you for the review. Please message us privately so we can help.",
    "خصوصية + خدمة", "صح.", {"meaning": "المبلغ في العلن مشكلة، والرفض بيضر."}),
  T("cs10.s8.a2", "type_sentence", "obj.cs.public", "writing", "اكتب بالإنجليزي: شكراً على تقييمك.",
    ["Thank you for your review"], ["Thank you for your review.", "thanks for the review"], "review", "صح.",
    {"vocabulary": "review."}, ["vocabulary"]),
  T("cs10.s8.a3", "transform", "obj.cs.public", "writing", "حوّل للرد العام الآمن: Your order was late.",
    ["We are sorry your order was late. Please message us privately"],
    ["We are sorry your order was late. Please message us privately.", "we are sorry the order was late please contact us privately"],
    "من غير تفاصيل", "صح.", {"meaning": "الشكوى تتقال من غير أرقام."}, ["meaning"]),
  B("cs10.s8.a4", "obj.cs.public", "writing", "رتّب الدعوة",
    ["please", "message", "us", "privately", "with", "the", "order", "number"],
    "please message us privately with the order number", "خصوصية", "صح.",
    {"word-order": "Please message us privately with the order number."}),
  P("cs10.s8.a5", "obj.cs.public", "writing", "العميل رد على الرد العام بالتفاصيل. تعمل إيه؟",
    ["I reply once, publicly, asking him to continue privately, and move the details there.", "I answer with the details publicly.", "I delete his comment."],
    "I reply once, publicly, asking him to continue privately, and move the details there.",
    "سطر عام + خاص", "صح.", {"meaning": "الرد بالتفاصيل والحذف بيضاعفوا المشكلة."})
 ]
}),

lesson({
 "id": "cs11", "week": 3, "day": 1, "family": "handover", "level": "B1", "minutes": 10,
 "title": "تسليم خمس سطور لفريق تاني",
 "outcome": "تكتب تسليم لـ L2 فيه اللي العميل عايزه، اللي شيكت عليه، اللي محتاجه، والموعد",
 "objective": "تكتب تسليم مكتوب مش بيرجعلك",
 "scene": "تيكت محتاج تصعيد مكتوب",
 "dialogue": [
  ("Escalate it in writing.", "صعّدها كتابة."),
  ("Wants: refund of order 402-719. Checked: payment taken twice, delivery confirmed. Needs: manual approval. By: tomorrow noon.", "المطلوب: استرداد طلب 402-719. شيكت: الدفع اتخصم مرتين والتسليم متأكد. محتاج: موافقة يدوية. الموعد: بكرة الضهر."),
  ("Anything else?", "حاجة تانية؟"),
  ("One line for the customer: he asked to be called, not emailed.", "سطر للعميل: طلب يتصلوا بيه، مش إيميل.")
 ],
 "situation_activities": [P("cs11.s2.a1", "obj.cs.handover", "writing",
  "أي تسليم مكتوب بيمنع إعادة الشغل؟",
  ["Wants: refund 402-719. Checked: double payment, delivery ok. Needs: manual approval. By: tomorrow noon. Customer prefers a call.", "Customer is angry, please handle.", "See previous notes."],
  "Wants: refund 402-719. Checked: double payment, delivery ok. Needs: manual approval. By: tomorrow noon. Customer prefers a call.",
  "أربع معلومات + تفضيل",
  "صح. اللي بعده بيكمّل من غير ما يسأل العميل تاني.",
  {"meaning": "«ساعده» و«شوف الملاحظات» بيعيدوا الشغل من الأول."})],
 "input_intro": "تلات جمل من تسليم.",
 "items": [
  ("Wants: a refund for order 402-719.", "المطلوب: استرداد لطلب 402-719.", "wants:"),
  ("Checked: the payment was taken twice.", "شيكت: الدفع اتخصم مرتين.", "checked:"),
  ("By tomorrow noon.", "بكرة الضهر.", "by tomorrow")
 ],
 "notes": [
  {"id": "note.cs.handover", "title": "التسليم بعناوين: Wants / Checked / Needs / By",
   "rule": "أربع عناوين بيمشوا مع بعض. أي واحد ناقص بيخلّي اللي بعده يسأل العميل سؤال متكرر.",
   "pair": [{"en": "Wants: refund. Checked: double charge. Needs: approval. By: tomorrow.", "ar": "المطلوب: استرداد. شيكت: خصم مكرر. محتاج: موافقة. الموعد: بكرة."},
            {"en": "Customer issue, please advise.", "ar": "مشكلة عميل، أفيدونا."}],
   "arabic": "عناوين بتوفر وقت.",
   "error": "الغلط الشائع: تسليم من غير موعد."},
  {"id": "note.cs.pref", "title": "تفضيل العميل جزء من التسليم",
   "rule": "«He prefers a call, not an email» معلومة تشغيلية. من غيرها الفريق بيبعت إيميل والعميل بيتصل غضبان.",
   "pair": [{"en": "Customer prefers a call after 5 p.m.", "ar": "العميل يفضل مكالمة بعد 5 العصر."},
            {"en": "Contact the customer.", "ar": "كلم العميل."}],
   "arabic": "التفضيل بيقلل مكالمة تانية.",
   "error": "الغلط الشائع: تجاهل طريقة التواصل المفضلة."}
 ],
 "guided": [
  T("cs11.s5.a1", "type_sentence", "obj.cs.handover", "writing", "اكتب بالإنجليزي: محتاج موافقة يدوية.",
    ["Needs: manual approval"], ["Needs: manual approval.", "needs manual approval"], "Needs:", "صح.",
    {"word-order": "Needs: manual approval."}, ["word-order"]),
  B("cs11.s5.a2", "obj.cs.handover", "writing", "رتّب الموعد",
    ["by", "tomorrow", "noon"], "by tomorrow noon", "by + وقت", "صح.", {"word-order": "By tomorrow noon."}),
  P("cs11.s5.a3", "obj.cs.handover", "writing", "أي تسليم بيكمّل من غير سؤال؟",
    ["Wants: refund. Checked: double charge. Needs: approval. By: tomorrow noon. Prefers a call.", "Customer wants a refund, please help.", "Refund case, urgent."],
    "Wants: refund. Checked: double charge. Needs: approval. By: tomorrow noon. Prefers a call.",
    "عناوين + تفضيل", "صح.", {"meaning": "التاني والتالت مش فيهم معلومات كفاية."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("cs11.s6.a1", "type_sentence", "obj.cs.handover", "writing", "اكتب بالإنجليزي: الدفع اتخصم مرتين.",
    ["The payment was taken twice"], ["The payment was taken twice.", "the payment was charged twice"], "was taken twice", "صح.",
    {"verb-form": "was taken."}, ["verb-form"])
 ],
 "write": {
  "prompt": "اكتب 50-90 كلمة: تسليم مكتوب لـ L2 بعناوين Wants / Checked / Needs / By، وتفضيل تواصل واحد.",
  "model": "Wants: a refund for order 402-719. Checked: the payment was taken twice on Monday and the delivery is confirmed. Needs: manual approval from the billing team. By: tomorrow noon. The customer prefers a call after 5 p.m., not an email.",
  "rubric": {"objectiveId": "obj.cs.handover", "minWords": 50, "maxWords": 90,
    "requiredPhrases": ["checked"],
    "linkers": ["and", "so", "by"],
    "structures": [{"re": "\\b(wants|checked|needs|by)\\b", "label": "عناوين"},
                   {"re": "\\b(prefers|call|email)\\b", "label": "تفضيل"}]},
  "checklist": ["أربع عناوين", "رقم مرجعي", "موعد", "تفضيل تواصل"]
 },
 "mastery": [
  P("cs11.s8.a1", "obj.cs.handover", "writing", "أي تسليم كامل؟",
    ["Wants: refund. Checked: double charge. Needs: approval. By: tomorrow noon.", "Refund needed urgently.", "Customer called, please help."],
    "Wants: refund. Checked: double charge. Needs: approval. By: tomorrow noon.",
    "أربع عناوين", "صح.", {"meaning": "التاني والتالت مش فيهم معلومات."}),
  T("cs11.s8.a2", "type_sentence", "obj.cs.handover", "writing", "اكتب بالإنجليزي: المطلوب: استرداد.",
    ["Wants: a refund"], ["Wants: a refund.", "wants a refund"], "Wants:", "صح.",
    {"word-order": "Wants: a refund."}, ["word-order"]),
  T("cs11.s8.a3", "transform", "obj.cs.handover", "writing", "حوّل لعنوان: We need approval from billing.",
    ["Needs: approval from billing"], ["Needs: approval from billing.", "needs approval from the billing team"],
    "Needs:", "صح.", {"word-order": "Needs: approval from billing."}, ["word-order"]),
  B("cs11.s8.a4", "obj.cs.handover", "writing", "رتّب التفضيل",
    ["customer", "prefers", "a", "call", "after", "five"], "customer prefers a call after five",
    "تفضيل + وقت", "صح.", {"word-order": "Customer prefers a call after five."}),
  P("cs11.s8.a5", "obj.cs.handover", "writing", "L2 رجّع التيكت لأن فيه نقص. أي رد؟",
    ["I add the missing line and note what L2 asked for, so the next handover is complete.", "I escalate it again as it is.", "I tell the customer to wait."],
    "I add the missing line and note what L2 asked for, so the next handover is complete.",
    "تعلّم من الرجوع", "صح.", {"meaning": "إعادة الإرسال بنفس النقص بتدوّر الحالة."})
 ]
}),
]

LESSONS += [
lesson({
 "id": "cs12", "week": 3, "day": 2, "family": "chat", "level": "B1", "minutes": 10,
 "title": "الشات: قصير، بلا تحيات، برابط واحد",
 "outcome": "ترد في الشات بجملة أو اتنين، بلا تحيات، برابط واحد بس",
 "objective": "تكتب رد شات بالطول اللي القناة بتسمحه",
 "scene": "شات مباشر مع عميل مستعجل",
 "dialogue": [
  ("where is my order", "طلبي فين"),
  ("Shipped yesterday, arrives Thursday. Track: ref 402-719.", "اتشحن امبارح، بيوصل الخميس. التتبع: 402-719."),
  ("thanks. can i change the address?", "شكراً. أقدر أغيّر العنوان؟"),
  ("Not after shipping. I can ask the courier to hold it at the branch.", "مش بعد الشحن. أقدر أطلب من الكوريير يمسكه في الفرع.")
 ],
 "situation_activities": [P("cs12.s2.a1", "obj.cs.chat", "writing",
  "أي رد شات مناسب؟",
  ["Shipped yesterday, arrives Thursday. Ref 402-719.", "Dear customer, thank you for contacting us. We are pleased to inform you that your order has been shipped and will arrive on Thursday.", "Hello! How can I help you today?"],
  "Shipped yesterday, arrives Thursday. Ref 402-719.",
  "قصير + مرجع",
  "صح. الشات بيقرأ في ثانية، والمعلومة كاملة.",
  {"meaning": "الرسمي الطويل بيبطّأ، والتحية بتحرق سطر من غير معلومة."})],
 "input_intro": "تلات جمل شات.",
 "items": [
  ("Shipped yesterday, arrives Thursday.", "اتشحن امبارح، بيوصل الخميس.", "shipped yesterday"),
  ("Ref 402-719.", "المرجع 402-719.", "ref"),
  ("Not after shipping.", "مش بعد الشحن.", "not after")
 ],
 "notes": [
  {"id": "note.cs.chat", "title": "الشات: معلومة أولاً، تحيات لآخر مرة",
   "rule": "في الشات مفيش «عزيزي العميل» ولا «كيف أساعدك». أول كلمة معلومة. العميل بيقرا في نص ثانية.",
   "pair": [{"en": "Shipped yesterday, arrives Thursday.", "ar": "اتشحن امبارح، بيوصل الخميس."},
            {"en": "Hello, how can I help you today?", "ar": "أهلاً، أقدر أساعدك إزاي؟"}],
   "arabic": "الشات مش خطاب.",
   "error": "الغلط الشائع: تحية + جملة تمهيد في كل رد."},
  {"id": "note.cs.one", "title": "رابط واحد بس",
   "rule": "أكتر من رابط في الشات بيشتت. رابط واحد هو اللي العميل محتاجه دلوقتي.",
   "pair": [{"en": "Track here: [link]", "ar": "تتبع من هنا: [رابط]"},
            {"en": "Here are our FAQ, the tracking page, the returns page and the contact page.", "ar": "دي الأسئلة الشائعة وصفحة التتبع والإرجاع والتواصل."}],
   "arabic": "رابط واحد للخطوة الجاية.",
   "error": "الغلط الشائع: قائمة روابط في الشات."}
 ],
 "guided": [
  T("cs12.s5.a1", "type_sentence", "obj.cs.chat", "writing", "اكتب بالإنجليزي (شات): بيوصل الخميس.",
    ["Arrives Thursday"], ["Arrives Thursday.", "it arrives thursday"], "قصير", "صح.",
    {"word-order": "Arrives Thursday."}, ["word-order"]),
  B("cs12.s5.a2", "obj.cs.chat", "writing", "رتّب المرجع",
    ["ref", "four", "oh", "two", "seven", "one", "nine"], "ref four oh two seven one nine", "Ref + رقم", "صح.",
    {"word-order": "Ref 402-719."}),
  P("cs12.s5.a3", "obj.cs.chat", "writing", "أي رد شات بيسيب العميل يعمل خطوة؟",
    ["Not after shipping. I can ask the courier to hold it at the branch.", "Unfortunately address changes are not possible after shipping.", "No."],
    "Not after shipping. I can ask the courier to hold it at the branch.",
    "حد + بديل", "صح.", {"meaning": "الصيغة الرسمية و«لأ» مش بيسيبوا خطوة."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("cs12.s6.a1", "type_sentence", "obj.cs.chat", "writing", "اكتب بالإنجليزي: مش بعد الشحن.",
    ["Not after shipping"], ["Not after shipping.", "not possible after shipping"], "Not after", "صح.",
    {"word-order": "Not after shipping."}, ["word-order"])
 ],
 "write": {
  "prompt": "اكتب 40-70 كلمة: تلات ردود شات قصيرة: أين طلبي، تغيير العنوان، وتأكيد.",
  "model": "Shipped yesterday, arrives Thursday. Ref 402-719. Address changes are not possible after shipping, but I can ask the courier to hold it at the branch. Would that help? Yes, done. You will get an SMS when it reaches the branch.",
  "rubric": {"objectiveId": "obj.cs.chat", "minWords": 40, "maxWords": 70,
    "requiredPhrases": ["ref"],
    "linkers": ["but", "and", "when"],
    "structures": [{"re": "\\b(ref|shipped|arrives)\\b", "label": "معلومة"},
                   {"re": "\\b(i can|would that|not possible)\\b", "label": "بديل"}]},
  "checklist": ["معلومة أولاً", "مرجع", "مفيش تحية", "رابط أو خطوة واحدة"]
 },
 "mastery": [
  P("cs12.s8.a1", "obj.cs.chat", "writing", "أي رد شات أسرع في القراءة؟",
    ["Refunded. Ref 8821. Three working days.", "We have processed your refund and it will appear shortly.", "Your refund request has been received."],
    "Refunded. Ref 8821. Three working days.",
    "معلومة + مرجع + مدة", "صح.", {"meaning": "التاني والتالت من غير مرجع ولا مدة."}),
  T("cs12.s8.a2", "type_sentence", "obj.cs.chat", "writing", "اكتب بالإنجليزي (شات): اتشحن امبارح.",
    ["Shipped yesterday"], ["Shipped yesterday.", "it shipped yesterday"], "قصير", "صح.",
    {"word-order": "Shipped yesterday."}, ["word-order"]),
  T("cs12.s8.a3", "transform", "obj.cs.chat", "writing", "قصّر: Your order has been shipped and will arrive on Thursday.",
    ["Shipped, arrives Thursday"], ["Shipped, arrives Thursday.", "shipped and arrives thursday"],
    "قصير", "صح.", {"meaning": "الشات مش خطاب."}, ["meaning"]),
  B("cs12.s8.a4", "obj.cs.chat", "writing", "رتّب البديل",
    ["I", "can", "ask", "the", "courier", "to", "hold", "it"], "I can ask the courier to hold it",
    "I can + فعل", "صح.", {"word-order": "I can ask the courier to hold it."}),
  P("cs12.s8.a5", "obj.cs.chat", "writing", "العميل كتب سؤالين في سطر واحد. تعمل إيه؟",
    ["I answer both in two short lines, in the same order.", "I answer the first only.", "I send the FAQ link."],
    "I answer both in two short lines, in the same order.",
    "اتنين في اتنين", "صح.", {"meaning": "تجاهل سؤال بيجيب تيكت تاني."})
 ]
}),

lesson({
 "id": "cs13", "week": 3, "day": 3, "family": "queue", "level": "B1", "minutes": 12,
 "title": "اكتب تحت الساعة: ستة تيكتات",
 "outcome": "ترد على ستة تيكتات متتابعين بسرعة ومن غير ما تسيب واحد ناقص",
 "objective": "تشتغل على طابور تيكتات تحت وقت",
 "scene": "طابور ستة تيكتات وساعة",
 "dialogue": [
  ("Six tickets, thirty minutes.", "ستة تيكتات، تلاتين دقيقة."),
  ("I read all six first, then I answer the short ones.", "بقرا الستة الأول، وبعدها بجاوب القصير."),
  ("Why read first?", "ليه تقرا الأول؟"),
  ("So I do not answer the same customer twice, and the hard one gets the time left.", "عشان ما أردش على نفس العميل مرتين، والصعب ياخد الوقت اللي فاضل.")
 ],
 "situation_activities": [P("cs13.s2.a1", "obj.cs.queue", "writing",
  "ستة تيكتات وتلاتين دقيقة. أول خطوة؟",
  ["Read all six and mark which are short, which need a check, and which are the same customer.", "Start with the first one and go in order.", "Answer the longest one first."],
  "Read all six and mark which are short, which need a check, and which are the same customer.",
  "مسح سريع قبل الكتابة",
  "صح. المسح بيمنع الرد المكرر وبيخلي الوقت رايح للحاجة الصعبة.",
  {"meaning": "الترتيب الأعمى بيخلي آخر تيكتين يتأخروا، والتكرار بيضيّع وقت."})],
 "input_intro": "تلات جمل من شغل الطابور.",
 "items": [
  ("I read all six first.", "بقرا الستة الأول.", "read all six"),
  ("Which ones need a check?", "أنهي واحد محتاج شيك؟", "need a check"),
  ("The hard one gets the time left.", "الصعب ياخد الوقت الفاضل.", "time left")
 ],
 "notes": [
  {"id": "note.cs.queue", "title": "مسح، ترتيب، وبعدها كتابة",
   "rule": "دقيقتين مسح: مين قصير، مين محتاج شيك، مين نفس العميل. بعدها اكتب القصير بسرعة، وسيب وقت للحاجة اللي محتاجة شيك.",
   "pair": [{"en": "I read all six first, then answer the short ones.", "ar": "بقرا الستة الأول وبعدها بجاوب القصير."},
            {"en": "I answer in the order they arrived.", "ar": "بجاوب بترتيب الوصول."}],
   "arabic": "المسح بيوفر وقت.",
   "error": "الغلط الشائع: البدء بالكتابة على طول."},
  {"id": "note.cs.quality", "title": "السرعة مش على حساب الأربع حركات",
   "rule": "التيكت السريع لسه محتاج اعتراف وفعل وإقفال. اللي بيتشال هو الشرح الطويل، مش الحركات.",
   "pair": [{"en": "Refunded. Ref 8821. Three working days.", "ar": "اترجعت. المرجع 8821. تلات أيام عمل."},
            {"en": "Done.", "ar": "خلصت."}],
   "arabic": "قصير بس كامل.",
   "error": "الغلط الشائع: رد من غير مرجع ولا مدة."}
 ],
 "guided": [
  T("cs13.s5.a1", "type_sentence", "obj.cs.queue", "writing", "اكتب بالإنجليزي: بقرا الستة الأول.",
    ["I read all six first"], ["I read all six first.", "i read all six tickets first"], "read first", "صح.",
    {"word-order": "I read all six first."}, ["word-order"]),
  B("cs13.s5.a2", "obj.cs.queue", "writing", "رتّب الأولويات",
    ["short", "first", "then", "the", "one", "that", "needs", "a", "check"],
    "short first then the one that needs a check", "الأولوية", "صح.",
    {"word-order": "Short first, then the one that needs a check."}),
  P("cs13.s5.a3", "obj.cs.queue", "writing", "أي رد سريع لسه كامل؟",
    ["Refunded the second charge. Ref 8821. Three working days.", "Done.", "We will look into it and get back to you."],
    "Refunded the second charge. Ref 8821. Three working days.",
    "فعل + مرجع + مدة", "صح.", {"meaning": "«خلصت» ناقصة، والتالت مش فعل."})
 ],
 "retrieval_intro": "اكتب انت.",
 "retrieval": [
  T("cs13.s6.a1", "type_sentence", "obj.cs.queue", "writing", "اكتب بالإنجليزي: أنهي واحد محتاج شيك؟",
    ["Which ones need a check"], ["Which ones need a check?", "which one needs a check"], "needs a check", "صح.",
    {"word-order": "Which ones need a check?"}, ["word-order"])
 ],
 "write": {
  "prompt": "اكتب 60-100 كلمة: خطة للستة تيكتات في تلاتين دقيقة، وبعدها رد على واحد منهم كامل بأربع حركات.",
  "model": "I read all six first. Two are simple address questions, two need a payment check, and two are from the same customer, so I answer those together. I answer the simple ones in the first ten minutes. Then I check the payments and answer the last two with a reference and a date. Refunded the second charge. Ref 8821. You will see it in three working days.",
  "rubric": {"objectiveId": "obj.cs.queue", "minWords": 60, "maxWords": 100,
    "requiredPhrases": ["i"],
    "linkers": ["then", "and", "so", "first"],
    "structures": [{"re": "\\b(read all|first|then)\\b", "label": "ترتيب"},
                   {"re": "\\b(ref|working days|refunded)\\b", "label": "رد كامل"}]},
  "checklist": ["مسح قبل الكتابة", "ترتيب بالأولوية", "رد كامل بأربع حركات", "مرجع ومدة"]
 },
 "mastery": [
  P("cs13.s8.a1", "obj.cs.queue", "writing", "طابور طويل ووقت قصير. أي خطة أحسن؟",
    ["Read all, answer the simple ones, then the ones that need a check.", "Answer in arrival order.", "Answer the longest first."],
    "Read all, answer the simple ones, then the ones that need a check.",
    "مسح + ترتيب", "صح.", {"meaning": "الترتيب الأعمى بيضيّع الوقت."}),
  T("cs13.s8.a2", "type_sentence", "obj.cs.queue", "writing", "اكتب بالإنجليزي: الصعب ياخد الوقت الفاضل.",
    ["The hard one gets the time left"], ["The hard one gets the time left.", "the difficult one gets the remaining time"],
    "time left", "صح.", {"word-order": "The hard one gets the time left."}, ["word-order"]),
  T("cs13.s8.a3", "transform", "obj.cs.queue", "writing", "حوّل لرد كامل: Done.",
    ["Refunded the second charge, ref 8821, three working days"],
    ["Refunded the second charge, ref 8821, three working days.", "refunded ref 8821 three working days"],
    "فعل + مرجع + مدة", "صح.", {"meaning": "«خلصت» مش رد."}, ["meaning"]),
  B("cs13.s8.a4", "obj.cs.queue", "writing", "رتّب الخطة",
    ["read", "all", "six", "then", "answer", "the", "short", "ones"], "read all six then answer the short ones",
    "then", "صح.", {"word-order": "Read all six, then answer the short ones."}),
  P("cs13.s8.a5", "obj.cs.queue", "writing", "خلص الوقت وفيه تيكتين. تعمل إيه؟",
    ["I answer both with a holding line that says when they will get the full answer.", "I leave them for tomorrow.", "I close them."],
    "I answer both with a holding line that says when they will get the full answer.",
    "رد مؤقت بموعد", "صح.", {"meaning": "السكوت أو الإغلاق بيخسروا العميل."})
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
    print(f'wrote {len(LESSONS)} track lessons: {ids[0]}..{ids[-1]}')


if __name__ == '__main__':
    main()
