import type { Question } from './answers';
import { isAvailable, lessonById, type LessonId } from './curriculum';
import { dayKey } from './activity';
import { getPlacementUnit, placementQuestionsPerSkill } from './unit-placement';

export type Mode = 'Mental math' | 'Memory lab' | 'Arena warm-up' | 'Daily challenge' | 'Speed training' | 'Spaced review' | 'Weakness training' | 'Placement' | 'Skill practice';
export type Outcome = 'correct' | 'incorrect' | 'skipped' | 'checked';
export type Attempt = {
  question: Question;
  response: string;
  outcome: Outcome;
  elapsedMs: number;
  skillId?: LessonId;
  generatorVersion: number;
  level?: string;
  assisted?: boolean;
  phase?: 'independent' | 'guided';
};

export type PracticeResult = {
  mode: Mode;
  correct: number;
  total: number;
  id?: string;
  date?: string;
  elapsedMs?: number;
  attempts?: Attempt[];
  benchmark?: string;
  placedLessons?: LessonId[];
  interrupted?: boolean;
  memory?: { durationMs: number; span: number; matching: number; positions: number; exercise: string };
};

export type Review = { due: string; interval: number; passed: boolean };
export type LessonDraft = { version: number; step: number; runId: string; firstAttempt?: Attempt };
export type SessionDraft = { configuration: string; id: string; seed: number; attempts: Attempt[]; elapsedMs: number };

export type Progress = {
  version: 2;
  completed: LessonId[];
  results: PracticeResult[];
  lessonHistory: { id: string; date: string; lessonId: LessonId; attempt: Attempt }[];
  lessonDrafts: Record<LessonId, LessonDraft>;
  reviews: Record<LessonId, Review>;
  practiceDraft?: SessionDraft;
  activityDays: string[];
  goal: number;
  emphasis: 'Everyday math' | 'General mathematics' | 'Quantitative';
  showTimer: boolean;
};

export const initialProgress: Progress = {
  version: 2, completed: [], results: [], lessonHistory: [], lessonDrafts: {}, reviews: {},
  activityDays: [], goal: 15, emphasis: 'Everyday math', showTimer: true,
};

const modes = new Set<Mode>(['Mental math', 'Memory lab', 'Arena warm-up', 'Daily challenge', 'Speed training', 'Spaced review', 'Weakness training', 'Placement', 'Skill practice']);
const isDate = (value: unknown): value is string => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
const isTime = (value: unknown) => typeof value === 'number' && Number.isFinite(value) && value >= 0;
const isId = (value: unknown): value is string => typeof value === 'string' && /^[A-Z]\d{2}$/.test(value);
const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const forms = new Set(['integer', 'number', 'fraction', 'reduced', 'tuple', 'unordered', 'text', 'choice', 'counterexample', 'factors', 'ratio', 'mixed', 'self']);

function isDiagram(value: unknown) {
  if (value === undefined) return true;
  if (!isObject(value)) return false;
  const bounded = (n: unknown, min: number, max: number) => typeof n === 'number' && Number.isInteger(n) && n >= min && n <= max;
  switch (value.kind) {
    case 'number-line': return bounded(value.first, 0, 30) && bounded(value.last, Number(value.first) + 1, 30)
      && bounded(value.start, Number(value.first), Number(value.last));
    case 'parts': return bounded(value.total, 2, 12) && bounded(value.filled, 0, Number(value.total));
    case 'bundles': return bounded(value.tens, 0, 9) && bounded(value.ones, 0, 9);
    case 'array': return bounded(value.rows, 0, 5) && bounded(value.columns, 0, 5);
    case 'triangle': return bounded(value.base, 1, 100) && bounded(value.height, 1, 100);
    default: return false;
  }
}

function isAttempt(value: unknown): value is Attempt {
  return isObject(value) && isObject(value.question) && typeof value.question.prompt === 'string'
    && typeof value.question.answer === 'string' && typeof value.question.explanation === 'string'
    && forms.has(value.question.form as string)
    && (value.question.choices === undefined || Array.isArray(value.question.choices) && value.question.choices.every((choice) => typeof choice === 'string'))
    && (value.question.fields === undefined || Array.isArray(value.question.fields) && value.question.fields.length === 2
      && value.question.fields.every((field) => typeof field === 'string'))
    && (value.question.dots === undefined || typeof value.question.dots === 'number' && value.question.dots >= 0 && value.question.dots <= 12)
    && isDiagram(value.question.diagram)
    && typeof value.response === 'string' && ['correct', 'incorrect', 'skipped', 'checked'].includes(value.outcome as string)
    && Number.isInteger(value.generatorVersion) && isTime(value.elapsedMs);
}

function isResult(value: unknown): value is PracticeResult {
  return isObject(value) && modes.has(value.mode as Mode)
    && typeof value.total === 'number' && Number.isInteger(value.total) && value.total >= 0
    && typeof value.correct === 'number' && Number.isInteger(value.correct) && value.correct >= 0 && value.correct <= value.total
    && (value.date === undefined || isDate(value.date)) && (value.id === undefined || typeof value.id === 'string')
    && (value.elapsedMs === undefined || isTime(value.elapsedMs))
    && (value.benchmark === undefined || typeof value.benchmark === 'string')
    && (value.placedLessons === undefined || Array.isArray(value.placedLessons) && value.placedLessons.every(isId))
    && (value.interrupted === undefined || typeof value.interrupted === 'boolean')
    && (value.memory === undefined || isObject(value.memory) && typeof value.memory.exercise === 'string'
      && isTime(value.memory.durationMs) && isTime(value.memory.span) && isTime(value.memory.matching) && isTime(value.memory.positions))
    && (value.attempts === undefined || Array.isArray(value.attempts) && value.attempts.every(isAttempt)
      && value.attempts.length === value.total && value.attempts.filter((attempt) => attempt.outcome === 'correct').length === value.correct);
}

export function decodeProgress(input: string): Progress {
  const value: unknown = JSON.parse(input);
  if (!isObject(value) || (value.version !== undefined && value.version !== 2)
    || !Array.isArray(value.completed) || !value.completed.every(isId)
    || !Array.isArray(value.results) || !value.results.every(isResult)
    || !Array.isArray(value.activityDays) || !value.activityDays.every(isDate)
    || ![5, 10, 15, 20, 30, 60].includes(value.goal as number)) throw new Error('Invalid training data');

  const { lessonDrafts = {}, lessonHistory = [], reviews = {}, practiceDraft, emphasis = initialProgress.emphasis, showTimer = true } = value;
  if (!isObject(lessonDrafts) || !Object.entries(lessonDrafts).every(([id, draft]) => isId(id) && isObject(draft)
    && Number.isInteger(draft.version) && typeof draft.runId === 'string'
    && typeof draft.step === 'number' && Number.isInteger(draft.step) && draft.step >= 0 && draft.step <= 4
    && (draft.firstAttempt === undefined || isAttempt(draft.firstAttempt)))
    || !Array.isArray(lessonHistory) || !lessonHistory.every((entry) => isObject(entry) && typeof entry.id === 'string'
      && isId(entry.lessonId) && isDate(entry.date) && isAttempt(entry.attempt))
    || !isObject(reviews) || !Object.entries(reviews).every(([id, review]) => isId(id) && isObject(review)
      && isDate(review.due) && typeof review.interval === 'number' && Number.isInteger(review.interval)
      && review.interval >= 0 && review.interval <= 5 && typeof review.passed === 'boolean')
    || (practiceDraft !== undefined && (!isObject(practiceDraft) || typeof practiceDraft.id !== 'string'
      || typeof practiceDraft.configuration !== 'string' || !Number.isInteger(practiceDraft.seed) || !isTime(practiceDraft.elapsedMs)
      || !Array.isArray(practiceDraft.attempts) || !practiceDraft.attempts.every(isAttempt)))
    || !['Everyday math', 'General mathematics', 'Quantitative'].includes(emphasis as string)
    || typeof showTimer !== 'boolean') throw new Error('Invalid training data');

  return {
    version: 2, completed: Array.from(new Set(value.completed)), results: value.results, activityDays: Array.from(new Set(value.activityDays)),
    goal: value.goal as number, lessonDrafts: lessonDrafts as Progress['lessonDrafts'], lessonHistory: lessonHistory as Progress['lessonHistory'],
    reviews: reviews as Progress['reviews'], practiceDraft: practiceDraft as Progress['practiceDraft'],
    emphasis: emphasis as Progress['emphasis'], showTimer,
  };
}

export const uniqueId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;

export const markActivity = (days: string[], date: string) => days.includes(date) ? days : [...days, date];

const intervals = [1, 3, 7, 14, 30, 90];

export function planReview(now: Date, previous?: Review, passed = false): Review {
  const interval = passed && previous ? Math.min(previous.interval + 1, intervals.length - 1) : 0;
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + intervals[interval]);
  return { due: dayKey(next), interval, passed };
}

export function dueReviewIds(reviews: Progress['reviews'], today: Date): LessonId[] {
  const key = dayKey(today);
  return Object.entries(reviews).filter(([, review]) => review.due <= key)
    .sort((a, b) => a[1].due.localeCompare(b[1].due)).map(([id]) => id);
}

export function passedUnitPlacement(result: PracticeResult) {
  const unit = getPlacementUnit(result.benchmark);
  const { attempts } = result;
  if (result.mode !== 'Placement' || !unit || result.interrupted || !attempts) return false;
  const count = unit.skills.length * placementQuestionsPerSkill;
  if (result.total !== count || result.correct !== count || attempts.length !== count) return false;
  const independent = attempts.every((attempt) => attempt.outcome === 'correct' && !attempt.assisted && attempt.phase === 'independent');
  return independent && unit.skills.every((id) => {
    const questions = attempts.filter((attempt) => attempt.skillId === id).map(({ question }) =>
      JSON.stringify([question.prompt, question.dots, question.diagram, question.choices?.slice().sort()]));
    return new Set(questions).size === placementQuestionsPerSkill;
  });
}

export function placedLessonIds(results: readonly PracticeResult[]) {
  return new Set(results.flatMap((result) => result.placedLessons ?? []));
}

export function applyLessonCompletion(progress: Progress, id: LessonId, draft: LessonDraft, now: Date): Progress {
  const date = dayKey(now);
  const lessonDrafts = { ...progress.lessonDrafts };
  delete lessonDrafts[id];
  const alreadyCompleted = progress.completed.includes(id);
  const placedOnly = alreadyCompleted && progress.results.some((result) => result.placedLessons?.includes(id))
    && !progress.lessonHistory.some((entry) => entry.lessonId === id);
  const record = draft.firstAttempt && (!alreadyCompleted || placedOnly)
    ? { id: draft.runId, date, lessonId: id, attempt: draft.firstAttempt } : undefined;
  return {
    ...progress, lessonDrafts,
    completed: alreadyCompleted ? progress.completed : [...progress.completed, id],
    reviews: { ...progress.reviews, [id]: progress.reviews[id] ?? planReview(now) },
    lessonHistory: record ? [record, ...progress.lessonHistory] : progress.lessonHistory,
    activityDays: markActivity(progress.activityDays, date),
  };
}

export function applyResult(progress: Progress, result: PracticeResult, now: Date, trained: boolean): Progress {
  if (result.id && progress.results.some((previous) => previous.id === result.id)) return progress;
  const date = dayKey(now);
  const reviews = { ...progress.reviews };
  const attempts = result.attempts ?? [];
  const skills = new Set(attempts.flatMap((attempt) => attempt.skillId ? [attempt.skillId] : []));
  const learned: LessonId[] = [];
  const unit = result.mode === 'Placement' ? getPlacementUnit(result.benchmark) : undefined;
  if (unit && unit.prerequisites.every((id) => progress.completed.includes(id)) && passedUnitPlacement(result)) {
    learned.push(...unit.credit.filter((id) => !progress.completed.includes(id)));
    for (const id of unit.skills) reviews[id] ??= planReview(now);
  }
  for (const id of skills) {
    const matching = attempts.filter((attempt) => attempt.skillId === id);
    const correct = matching.filter((attempt) => attempt.outcome === 'correct' && !attempt.assisted).length;
    const lesson = lessonById.get(id);
    if (result.mode === 'Placement' && !result.benchmark && !result.interrupted && lesson?.worldId === 'F'
      && isAvailable(lesson, [...progress.completed, ...learned]) && matching.length >= 2 && correct === matching.length) {
      learned.push(id);
      reviews[id] ??= planReview(now);
    }
    if (result.mode === 'Spaced review' && matching.some((attempt) => attempt.outcome !== 'skipped')) {
      reviews[id] = planReview(now, reviews[id], correct / matching.length >= 0.8);
    }
  }

  return {
    ...progress, reviews, completed: [...new Set([...progress.completed, ...learned])],
    results: [{ ...result, date: result.date ?? date, ...(unit && { placedLessons: learned }) }, ...progress.results],
    practiceDraft: progress.practiceDraft?.id === result.id ? undefined : progress.practiceDraft,
    activityDays: trained ? markActivity(progress.activityDays, date) : progress.activityDays,
  };
}

export function skillEvidence(progress: Pick<Progress, 'results' | 'lessonHistory' | 'reviews' | 'completed' | 'lessonDrafts'>, id: LessonId, level = 'Lesson') {
  const recent = [
    ...progress.results.flatMap((result, index) => result.attempts?.slice().reverse().map((attempt) => ({ attempt, session: result.id ?? String(index), day: result.date ?? '' })) ?? []),
    ...progress.lessonHistory.map((entry) => ({ attempt: entry.attempt, session: entry.id, day: entry.date })),
  ].filter(({ attempt }) => attempt.skillId === id && (attempt.level ?? 'Lesson') === level
    && !attempt.assisted && attempt.phase !== 'guided' && ['correct', 'incorrect'].includes(attempt.outcome))
    .sort((a, b) => b.day.localeCompare(a.day));
  const rate = (count: number) => recent.slice(0, count).filter(({ attempt }) => attempt.outcome === 'correct').length / count;
  const placedOnly = !progress.lessonHistory.some((entry) => entry.lessonId === id)
    && progress.results.some((result) => result.placedLessons?.includes(id));
  let stage = (progress.lessonDrafts[id]?.step ?? 0) >= 3 ? 'Understood'
    : progress.completed.includes(id) ? placedOnly ? 'Placed' : 'Understood'
      : (progress.lessonDrafts[id]?.step ?? 0) >= 2 ? 'Introduced' : 'Unlearned';
  if (recent.length >= 10 && rate(10) >= 0.8) stage = 'Independent';
  if (recent.length >= 30 && rate(30) >= 0.9) stage = 'Fluent';
  if (stage === 'Fluent' && rate(20) >= 0.95 && new Set(recent.slice(0, 20).map(({ session }) => session)).size >= 2) {
    stage = progress.reviews[id]?.passed ? 'Retained' : 'Mastered';
  }
  return { stage, count: recent.length, accuracy: recent.length ? rate(Math.min(10, recent.length)) : null };
}
