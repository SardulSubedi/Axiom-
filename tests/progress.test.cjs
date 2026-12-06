require('./load-typescript.cjs');
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { decodeProgress, applyLessonCompletion, applyResult, initialProgress, planReview, dueReviewIds, skillEvidence } = require('../src/progress-model.ts');
const { configureSession, dailySeed, remainingSeconds, sessionItems } = require('../src/session-config.ts');
const { allocateMinutes, weakSkills } = require('../src/training-plan.ts');
const { getNextLesson, isAvailable, lessonById, worlds } = require('../src/curriculum.ts');
const { getUnitPlacement } = require('../src/unit-placement.ts');

const today = new Date(2026, 11, 5, 12);
const day = '2026-12-05';
const question = { prompt: '2 + 3', answer: '5', form: 'integer', explanation: 'Add 2 and 3 to get 5.' };
const attempt = (skillId, outcome = 'correct', options = {}) => ({ question, skillId, response: outcome === 'skipped' ? '' : '5', outcome, elapsedMs: 1500, generatorVersion: 1, ...options });
const result = (id, mode, attempts, options = {}) => ({ id, mode, attempts, total: attempts.length, correct: attempts.filter(({ outcome }) => outcome === 'correct').length, ...options });

test('legacy snapshots migrate, validate, retain duplicate-free completion and round-trip new progress', () => {
  const legacy = { completed: ['F01', 'F01', 'F15'], results: [{ mode: 'Memory lab', correct: 1, total: 1 }], activityDays: [day], goal: 20 };
  const progress = decodeProgress(JSON.stringify(legacy));
  assert.deepEqual(progress.completed, ['F01', 'F15']);
  assert.deepEqual(progress.results, legacy.results);
  assert.deepEqual(progress.reviews, {});
  assert.equal(progress.goal, 20);
  const updated = applyResult(progress, result('test', 'Mental math', [attempt('A01')]), today, true);
  assert.deepEqual(decodeProgress(JSON.stringify(updated)), updated);
  for (const invalid of [null, {}, { ...legacy, version: 3 }, { ...legacy, goal: 0 }, { ...legacy, completed: [123] }, { ...legacy, results: [{ mode: 'Memory lab', correct: 5, total: 1 }] }]) {
    assert.throws(() => decodeProgress(JSON.stringify(invalid)));
  }
});

test('session updates are idempotent, clear their own draft, and ignore all-skipped activity', () => {
  const draft = { configuration: 'practice', id: 'one', seed: 3, attempts: [], elapsedMs: 0 };
  const first = result('one', 'Mental math', [attempt('A01', 'skipped')]);
  const saved = applyResult({ ...initialProgress, practiceDraft: draft }, first, today, false);
  assert.deepEqual(saved.activityDays, []);
  assert.equal(saved.practiceDraft, undefined);
  assert.equal(saved.results[0].date, day);
  assert.equal(applyResult(saved, first, today, false), saved);
  assert.equal(saved.results.length, 1);
});

test('retention intervals use local calendar days, failures reset growth, and skips cannot pass', () => {
  const progress = { ...initialProgress, completed: ['F01'], reviews: { F01: planReview(today) } };
  const tomorrow = new Date(2026, 11, 6, 12);
  assert.deepEqual(dueReviewIds(progress.reviews, today), []);
  assert.deepEqual(dueReviewIds(progress.reviews, tomorrow), ['F01']);
  const pass = result('one', 'Spaced review', Array.from({ length: 5 }, () => attempt('F01')));
  const passed = applyResult(progress, pass, tomorrow, true);
  assert.deepEqual(passed.reviews.F01, { due: '2026-12-09', interval: 1, passed: true });
  const skipped = applyResult(passed, result('two', 'Spaced review', [attempt('F01', 'skipped')]), tomorrow, false);
  assert.deepEqual(skipped.reviews.F01, passed.reviews.F01);
  const failed = applyResult(skipped, result('three', 'Spaced review', [attempt('F01', 'incorrect')]), tomorrow, true);
  assert.deepEqual(failed.reviews.F01, { due: '2026-12-07', interval: 0, passed: false });
});

test('placement cannot bypass a failed prerequisite, assisted attempts, or a single lucky answer', () => {
  const attempts = [
    attempt('F01'), attempt('F01', 'incorrect'),
    attempt('F02'), attempt('F02'),
    attempt('F03'),
  ];
  const state = applyResult(initialProgress, result('placement-a', 'Placement', attempts), today, true);
  assert.deepEqual(state.completed, []);
  const state2 = applyResult(state, result('placement-b', 'Placement', [
    attempt('F01'), attempt('F01'), attempt('F02'), attempt('F02'), attempt('F03'), attempt('F03', 'correct', { assisted: true }),
  ]), today, true);
  assert.deepEqual(state2.completed, ['F01', 'F02']);
});

function completePlacement(config) {
  return sessionItems(config, 12345).map(({ question, skillId }) =>
    attempt(skillId, 'correct', { question, response: question.answer, phase: 'independent' }));
}

test('passing placement clears all remaining Foundations lessons and unlocks Arithmetic', () => {
  const foundations = getUnitPlacement('F');
  const prior = { ...initialProgress, completed: ['F01'] };
  const config = configureSession({ mode: 'placement', hints: 'on', feedback: 'now', count: '5', duration: '30' }, day, prior.completed);
  assert.equal(config.benchmark, foundations.benchmark);
  assert.equal(config.duration, 0);
  assert(config.delayed && !config.hints);
  const attempts = completePlacement(config);
  assert.equal(attempts.length, config.count);
  const state = applyResult(prior, result('foundations', 'Placement', attempts, { benchmark: config.benchmark }), today, true);
  assert.deepEqual(state.completed, foundations.credit);
  assert.deepEqual(state.results[0].placedLessons, foundations.credit.slice(1));
  assert.equal(getNextLesson(state.completed).id, 'A01');
  assert.equal(skillEvidence(state, 'F02').stage, 'Placed');
  assert.equal(JSON.stringify(decodeProgress(JSON.stringify(state)).results), JSON.stringify(state.results));
  assert.equal(configureSession({ mode: 'placement', unit: 'F' }, day, state.completed).count, 0);

  const draft = { version: 1, step: 3, runId: 'direct-F02', firstAttempt: attempt('F02', 'correct', { phase: 'independent' }) };
  const reviewed = applyLessonCompletion(state, 'F02', draft, today);
  assert.equal(skillEvidence(reviewed, 'F02').stage, 'Understood');
  assert.equal(reviewed.lessonHistory[0].lessonId, 'F02');
  assert.equal(applyLessonCompletion(reviewed, 'F02', draft, today).lessonHistory.length, 1);
  assert.equal(applyLessonCompletion(state, 'F01', draft, today).lessonHistory.length, 0);
});

test('every major unit has a placement test that enforces its external prerequisites', () => {
  for (const [id] of worlds) {
    const unit = getUnitPlacement(id);
    if (id === 'M') { assert.equal(unit, undefined); continue; }
    const ready = { ...initialProgress, completed: unit.prerequisites };
    const config = configureSession({ mode: 'placement', unit: id }, day, ready.completed);
    const attempts = completePlacement(config);
    assert(attempts.length > 0, id);
    assert.equal(attempts.length, config.count, id);
    const run = result(`unit-${id}`, 'Placement', attempts, { benchmark: config.benchmark });
    const state = applyResult(ready, run, today, true);
    assert.deepEqual(state.results[0].placedLessons, unit.credit, id);
    assert(unit.credit.every((skill) => isAvailable(lessonById.get(skill), state.completed)), id);
    if (!unit.prerequisites.length) continue;
    const blocked = { ...ready, completed: ready.completed.slice(1) };
    assert.equal(configureSession({ mode: 'placement', unit: id }, day, blocked.completed).count, 0, id);
    assert.deepEqual(applyResult(blocked, run, today, true).completed, blocked.completed, id);
  }
  assert.equal(configureSession({ mode: 'placement', unit: 'invalid' }, day, []).count, 0);
});

test('wrong, skipped, assisted, duplicated, and interrupted placements never clear a unit', () => {
  const config = configureSession({ mode: 'placement', unit: 'F' }, day, []);
  const attempts = completePlacement(config);
  const [first, ...rest] = attempts;
  const failed = [
    [{ ...first, outcome: 'incorrect' }, ...rest],
    [{ ...first, outcome: 'skipped' }, ...rest],
    [{ ...first, assisted: true }, ...rest],
    [{ ...first, phase: 'guided' }, ...rest],
    [first, first, ...rest.slice(1)],
    rest,
  ];
  for (const responses of failed) {
    const state = applyResult(initialProgress, result('failed', 'Placement', responses, { benchmark: config.benchmark }), today, true);
    assert.deepEqual(state.completed, []);
    assert.deepEqual(state.results[0].placedLessons, []);
  }
  const interrupted = result('interrupted', 'Placement', attempts, { benchmark: config.benchmark, interrupted: true });
  assert.deepEqual(applyResult(initialProgress, interrupted, today, true).completed, []);
});

test('mastery gates sample count, difficulty, session count, guidance and retention separately', () => {
  const train = (n, options) => Array.from({ length: n }, () => attempt('A01', 'correct', options));
  let progress = { ...initialProgress, completed: ['A01'] };
  assert.equal(skillEvidence(progress, 'A01').stage, 'Understood');
  progress = applyResult(progress, result('guided', 'Skill practice', train(30, { phase: 'guided' })), today, true);
  progress = applyResult(progress, result('assisted', 'Skill practice', train(30, { assisted: true })), today, true);
  progress = applyResult(progress, result('easy', 'Mental math', train(30, { level: 'Easy' })), today, true);
  assert.equal(skillEvidence(progress, 'A01').count, 0);
  progress = applyResult(progress, result('first', 'Skill practice', train(18)), today, true);
  assert.equal(skillEvidence(progress, 'A01').stage, 'Independent');
  progress = applyResult(progress, result('second', 'Skill practice', train(12)), today, true);
  assert.equal(skillEvidence(progress, 'A01').stage, 'Mastered');
  progress = applyResult(progress, result('review', 'Spaced review', train(3)), today, true);
  assert.equal(skillEvidence(progress, 'A01').stage, 'Retained');
  const weak = applyResult(initialProgress, result('weak-a', 'Mental math', Array.from({ length: 5 }, () => attempt('A01', 'incorrect'))), today, true);
  assert.equal(weakSkills(weak)[0].id, 'A01');
});

test('daily benchmark ignores custom parameters and yields identical questions on the same local day', () => {
  const config = configureSession({ mode: 'daily', operation: 'Division', feedback: 'now', hints: 'on', skips: 'off', count: '5', duration: '30' }, day, []);
  assert.equal(config.duration, 60);
  assert.equal(config.count, 20);
  assert(config.delayed && config.skips && !config.hints);
  assert.equal(config.operation, 'Mixed');
  assert.deepEqual(sessionItems(config, dailySeed(config.benchmark)), sessionItems(config, dailySeed(config.benchmark)));
  assert.notEqual(dailySeed(day), dailySeed('2026-12-06'));
  assert.equal(remainingSeconds(60, 59_999), 1);
  assert.equal(remainingSeconds(60, 60_000), 0);
  assert.equal(remainingSeconds(60, 100_000), 0);
  assert.deepEqual(sessionItems(configureSession({ mode: 'review', skills: 'A01,unknown' }, day, []), 1), []);
});

test('every workout allocation equals the selected target and has a positive time for every activity', () => {
  assert.deepEqual(allocateMinutes(15), [2, 5, 4, 3, 1]);
  for (const goal of [5, 10, 15, 20, 30, 60]) {
    const plan = allocateMinutes(goal);
    assert.equal(plan.reduce((a, b) => a + b), goal);
    assert(plan.every((time) => time >= 1));
  }
});
