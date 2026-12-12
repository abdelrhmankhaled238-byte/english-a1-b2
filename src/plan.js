/* What a day contains. One list, used by the today screen, the learn screen and the session. */
import { dayKey } from './data.js';

export function tasksFor(day, course) {
  const words = day.words.map((id) => course.words[id]).filter(Boolean);
  const lesson = day.lesson;
  const list = [
    { id: 'words', kind: 'words', title: 'كلمات اليوم', sub: `${words.length} كلمات بالنطق والمعنى` },
    { id: 'exercise', kind: 'exercise', title: 'تمرين الكلمات', sub: `${words.length} أسئلة على كلمات النهارده` }
  ];
  if (lesson) {
    list.push({ id: 'lesson', kind: 'lesson', title: `درس: ${lesson.title}`, sub: 'شرح بالمصري مع أمثلة' });
    list.push({ id: 'grammar', kind: 'grammar', title: 'تمارين الدرس', sub: `${lesson.exercises.length} جمل ناقصة` });
  }
  list.push({ id: 'listen', kind: 'listen', title: 'استماع وإملاء', sub: `${Math.min(4, words.length)} جمل تسمعها وتكتبها` });
  list.push({ id: 'speak', kind: 'speak', title: 'نطق وكلام', sub: 'اسمع وقول بصوت عالي' });
  return list;
}

export function doneKey(day, taskId) {
  return `${dayKey(day)}:${taskId}`;
}

export function isDone(state, day, taskId) {
  return !!state.progress.done[doneKey(day, taskId)];
}

export function markDone(state, day, taskId, points = 5) {
  const key = doneKey(day, taskId);
  if (state.progress.done[key]) return false;
  state.progress.done[key] = true;
  state.progress.tally[key] = points;
  return true;
}

export function dayDone(state, day, course) {
  const list = tasksFor(day, course);
  const done = list.filter((t) => isDone(state, day, t.id)).length;
  return { done, total: list.length };
}

export function currentDay(state, course) {
  const index = Math.min(course.days.length - 1, Math.max(0, (state.pos.day || 1) - 1));
  return course.days[index];
}
