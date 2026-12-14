/* Every video lesson in one list, so the unit screen can find the lesson that belongs to it
   without hard-coding ids. Generated from content/videos/*.json by tools/make-videos.mjs —
   do not edit by hand; run the generator after adding a lesson. */
export const VIDEOS = [
  { id: 'v-w1u1', unitId: 'w1u1', level: 'A1', format: 'conversation', title: "أول لقاء: سلّم وعرّف نفسك", seconds: 105 },
  { id: 'v-w1u4', unitId: 'w1u4', level: 'A1', format: 'conversation', title: "أول يوم في الفصل: عرّف نفسك", seconds: 165 },
  { id: 'v-w1u5', unitId: 'w1u5', level: 'A1', format: 'conversation', title: "يومي: بعمل إيه كل يوم", seconds: 120 },
  { id: 'v-w1u6', unitId: 'w1u6', level: 'A1', format: 'conversation', title: "بسكن فين وبدرس إيه", seconds: 115 },
  { id: 'v-w1u7', unitId: 'w1u7', level: 'A1', format: 'conversation', title: "حاسس بإيه؟", seconds: 120 },
  { id: 'v-w2u1', unitId: 'w2u1', level: 'A1', format: 'conversation', title: "الروتين اليومي: يومي من الصبح", seconds: 145 },
  { id: 'v-w2u2', unitId: 'w2u2', level: 'A1', format: 'conversation', title: "الروتين اليومي: الأكل والنفي", seconds: 135 },
  { id: 'v-w2u3', unitId: 'w2u3', level: 'A1', format: 'conversation', title: "الروتين اليومي: السوق والمواعيد", seconds: 135 },
  { id: 'v-w2u4', unitId: 'w2u4', level: 'A1', format: 'conversation', title: "الروتين اليومي: بعد الشغل", seconds: 135 },
  { id: 'v-w4u1', unitId: 'w4u1', level: 'A2', format: 'conversation', title: "في المحل: السعر والمقاس", seconds: 175 },
  { id: 'v-w7u1', unitId: 'w7u1', level: 'B1', format: 'conversation', title: "قبل السفر: نصيحة وشرط", seconds: 195 },
  { id: 'v-w10u1', unitId: 'w10u1', level: 'B2', format: 'conversation', title: "قرار مهني: آخد المخاطرة ولا لأ؟", seconds: 215 },
];

export function videoById(id) {
  return VIDEOS.find((v) => v.id === id) || null;
}

export function videoForUnit(unitId) {
  return VIDEOS.find((v) => v.unitId === unitId) || null;
}
