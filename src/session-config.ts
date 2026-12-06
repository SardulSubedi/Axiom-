import { arithmeticQuestion, defaultPractice, levels, operations, practiceLength } from './arithmetic';
import { type Question } from './answers';
import { lessonById } from './curriculum';
import { makeSkillQuestion, practiceForSkill } from './skill-questions';
import { type Mode } from './progress-model';
import { getUnitPlacement, placementQuestionsPerSkill } from './unit-placement';

export type ExerciseItem = { question: Question; skillId: string; level: string };
export type SessionConfig = {
  mode: Mode;
  type: string;
  operation: typeof operations[number];
  level: typeof levels[number];
  count: number;
  duration: number;
  delayed: boolean;
  hints: boolean;
  skips: boolean;
  skills: string[];
  benchmark?: string;
};

export function dailySeed(date: string) {
  let value = 2166136261;
  for (const character of date) value = Math.imul(value ^ character.charCodeAt(0), 16777619);
  return value >>> 0;
}

export function configureSession(params: Record<string, string | string[] | undefined>, date: string, completed: string[]): SessionConfig {
  const type = typeof params.mode === 'string' ? params.mode : 'custom';
  const mode: Mode = type === 'warmup' ? 'Arena warm-up' : type === 'daily' ? 'Daily challenge'
    : type === 'speed' ? 'Speed training' : type === 'review' ? 'Spaced review'
      : type === 'weakness' ? 'Weakness training' : type === 'placement' ? 'Placement' : type === 'skill' ? 'Skill practice' : 'Mental math';
  const fixed = mode === 'Arena warm-up' || mode === 'Daily challenge';
  const operation = (!fixed && operations.find((item) => item === params.operation)) || defaultPractice.operation;
  const level = mode === 'Daily challenge' ? 'Medium' : (!fixed && levels.find((item) => item === params.level)) || defaultPractice.level;
  const requestedCount = Number(params.count);
  const count = fixed ? mode === 'Daily challenge' ? 20 : practiceLength : [5, 10, 15, 20].includes(requestedCount) ? requestedCount : practiceLength;
  const time = Number(params.duration);
  const duration = mode === 'Daily challenge' ? 60 : mode === 'Speed training' ? [30, 60, 120].includes(time) ? time : 60
    : !fixed && mode === 'Mental math' && [30, 60, 120].includes(time) ? time : 0;
  const skills = typeof params.skills === 'string' ? [...new Set(params.skills.split(','))]
    .filter((id) => completed.includes(id) && lessonById.get(id)?.worldId !== 'M').slice(0, 6) : [];
  if (mode === 'Placement') {
    const unit = getUnitPlacement(typeof params.unit === 'string' ? params.unit : params.unit === undefined ? 'F' : '');
    const eligible = unit && unit.prerequisites.every((id) => completed.includes(id)) && unit.credit.some((id) => !completed.includes(id));
    return {
      mode, type, operation, level, count: eligible ? unit.skills.length * placementQuestionsPerSkill : 0, duration: 0,
      skills: eligible ? [...unit.skills] : [], hints: false, skips: true, delayed: true, benchmark: unit?.benchmark,
    };
  }
  return {
    mode, type, operation, level, count, duration, skills, hints: !fixed && params.hints === 'on',
    skips: fixed || params.skips !== 'off', delayed: fixed && duration > 0 || params.feedback === 'end',
    benchmark: mode === 'Daily challenge' ? `daily-60-v1:${date}` : mode === 'Arena warm-up' ? 'warmup-mixed-easy-5-v1' : undefined,
  };
}

export function sessionItems(config: SessionConfig, seed: number): ExerciseItem[] {
  if (config.skills.length && config.mode !== 'Mental math' && config.mode !== 'Speed training') {
    const perSkill = config.mode === 'Placement' ? placementQuestionsPerSkill : Math.max(3, Math.ceil(config.count / config.skills.length));
    return config.skills.flatMap((id, index) => {
      const bank = practiceForSkill(id, seed + index * 991, perSkill);
      return bank.map((question) => ({ question, skillId: id, level: 'Lesson' }));
    });
  }
  if (['Placement', 'Spaced review', 'Weakness training', 'Skill practice'].includes(config.mode)) return [];
  const pool: ExerciseItem[] = [];
  const seen = new Set<string>();
  // For time-only sessions, cycle deterministically past the early distinct prompts.
  const total = config.duration && config.mode !== 'Daily challenge' ? 160 : config.count;
  for (let i = 0; pool.length < total; i++) {
    const question = arithmeticQuestion(config.operation, config.level, seed + i, pool.length);
    if (pool.length < config.count && seen.has(question.prompt) && i < total * 60) continue;
    seen.add(question.prompt);
    pool.push({ question, skillId: question.skillId, level: config.level });
  }
  return pool;
}

export function remainingSeconds(duration: number, elapsedMs: number) {
  return Math.max(0, Math.ceil(duration - elapsedMs / 1000));
}

export function supportsReview(id: string) {
  return !!makeSkillQuestion(id, 1);
}
