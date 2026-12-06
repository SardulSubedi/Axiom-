import { getNextLesson, isAvailable, lessonById, lessons } from './curriculum';
import { dueReviewIds, skillEvidence, type Progress } from './progress-model';
import { supportsReview } from './session-config';

export function recommendedLesson(progress: Pick<Progress, 'completed' | 'emphasis'>) {
  const next = getNextLesson(progress.completed);
  if (!next || next.worldId === 'F' || progress.emphasis === 'General mathematics') return next;
  const priority = progress.emphasis === 'Quantitative' ? ['Q', 'S', 'P', 'R', 'A', 'N', 'L'] : ['A', 'R', 'N'];
  for (const world of priority) {
    const available = lessons.find((lesson) => lesson.worldId === world && !progress.completed.includes(lesson.id) && isAvailable(lesson, progress.completed));
    if (available) return available;
  }
  return next;
}

export function reviewSkills(progress: Pick<Progress, 'reviews' | 'completed'>, today: Date) {
  return dueReviewIds(progress.reviews, today).filter((id) => progress.completed.includes(id) && supportsReview(id));
}

export function weakSkills(progress: Progress) {
  const candidates = new Set(progress.results.flatMap((result) => result.attempts?.flatMap((attempt) => attempt.skillId ? [attempt.skillId] : []) ?? []));
  return Array.from(candidates).flatMap((id) => {
    if (!lessonById.has(id) || !supportsReview(id)) return [];
    const evidence = ['Lesson', 'Easy', 'Medium', 'Hard'].map((level) => skillEvidence(progress, id, level))
      .find((evidence) => evidence.count >= 5 && evidence.accuracy !== null && evidence.accuracy < 0.7);
    return evidence ? [{ id, ...evidence }] : [];
  }).sort((a, b) => (a.accuracy ?? 1) - (b.accuracy ?? 1));
}

export function allocateMinutes(goal: number) {
  const weights = [2, 5, 4, 3, 1];
  if (goal === 5) return [1, 1, 1, 1, 1];
  const minutes = weights.map((weight) => Math.max(1, Math.floor(weight * goal / 15)));
  const order = [1, 2, 3, 0, 4];
  const remainder = goal - minutes.reduce((total, value) => total + value, 0);
  for (let i = 0; i < remainder; i++) minutes[order[i % order.length]]++;
  return minutes;
}
