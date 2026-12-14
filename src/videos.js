/* Every video lesson in one list, so the unit screen can find the lesson that belongs to it
   without hard-coding ids. Generated from content/videos/*.json. */
export const VIDEOS = [
  { id: 'v-w1u1', unitId: 'w1u1', level: 'A1', format: 'conversation', title: 'أول لقاء: سلّم وعرّف نفسك', seconds: 105 },
  { id: 'v-w1u4', unitId: 'w1u4', level: 'A1', format: 'conversation', title: 'أول يوم في الفصل: عرّف نفسك', seconds: 140 },
  { id: 'v-w4u1', unitId: 'w4u1', level: 'A2', format: 'conversation', title: 'في المحل: السعر والمقاس', seconds: 145 },
  { id: 'v-w7u1', unitId: 'w7u1', level: 'B1', format: 'conversation', title: 'الدعم الفني: نصيحة وشرط', seconds: 150 },
  { id: 'v-w10u1', unitId: 'w10u1', level: 'B2', format: 'conversation', title: 'قرار مهني: آخد المخاطرة ولا لأ؟', seconds: 160 }
];

export function videoById(id) {
  return VIDEOS.find((v) => v.id === id) || null;
}

export function videoForUnit(unitId) {
  return VIDEOS.find((v) => v.unitId === unitId) || null;
}
