require('./load-typescript.cjs');
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { lessons, lessonById, independentQuestion, isAvailable, getNextLesson } = require('../src/curriculum.ts');
const { isCorrect, rational } = require('../src/answers.ts');
const { makeSkillQuestion, practiceForSkill } = require('../src/skill-questions.ts');
const { arithmeticQuestion, operations, levels } = require('../src/arithmetic.ts');
const { memoryExercise, memoryMatch } = require('../src/memory-model.ts');

test('all authored lessons resolve, are reachable, and contain their canonical exercises', () => {
  assert.equal(lessons.length, 236);
  assert.equal(lessonById.size, lessons.length);
  const available = [];
  while (available.length < lessons.length) {
    const next = lessons.find((lesson) => !available.includes(lesson.id) && isAvailable(lesson, available));
    assert(next, 'cycle or unsatisfied reference in prerequisites');
    assert(next.explanation && next.worked && next.guided && next.generator);
    available.push(next.id);
  }
  assert.equal(getNextLesson([]).id, 'F01');
  assert.equal(getNextLesson(available), undefined);
});

test('each canonical independent answer is accepted in its requested format', () => {
  for (const lesson of lessons) {
    const question = independentQuestion(lesson);
    if (question.form === 'self') continue;
    assert(isCorrect(question, question.answer), `${lesson.id}: ${question.answer} did not grade as correct (${question.form})`);
    assert(!isCorrect(question, ''), lesson.id);
    assert(!isCorrect(question, 'NaN'), lesson.id);
  }
});

test('every math skill produces deterministic, graded questions across 1,000 seeds', () => {
  for (const lesson of lessons.filter(({ worldId }) => worldId !== 'M')) {
    const distinct = new Set();
    for (let seed = 0; seed < 1000; seed++) {
      const question = makeSkillQuestion(lesson.id, seed);
      assert(question, lesson.id);
      assert(isCorrect(question, question.answer), `${lesson.id} seed ${seed}: ${question.answer}`);
      if (question.choices) {
        assert.equal(new Set(question.choices).size, question.choices.length, lesson.id);
        assert.equal(question.choices.filter((choice) => isCorrect(question, choice)).length, 1, lesson.id);
      }
      assert(question.explanation.trim().length > 5, lesson.id);
      distinct.add(JSON.stringify([question.prompt, question.dots, question.diagram, question.choices?.slice().sort()]));
    }
    assert(distinct.size >= 2, lesson.id);
    assert.deepEqual(makeSkillQuestion(lesson.id, 88), makeSkillQuestion(lesson.id, 88));
    assert(practiceForSkill(lesson.id, 42, 3).length >= 2, lesson.id);
  }
});

test('every arithmetic operation and difficulty balances correct values, including zero and exact division', () => {
  const evaluate = {
    Addition: (a, b) => a + b,
    Subtraction: (a, b) => a - b,
    Multiplication: (a, b) => a * b,
    Division: (a, b) => { assert(b > 0 && a % b === 0); return a / b; },
  };
  for (const operation of operations) for (const level of levels) {
    for (let seed = 0; seed < 1000; seed++) {
      const question = arithmeticQuestion(operation, level, seed, seed);
      assert.equal(question.answer, String(evaluate[question.operation](...question.operands)));
      assert(!isCorrect(question, String(Number(question.answer) + 1)));
    }
  }
});

test('core lesson kinds obey their strategy constraints and agree with independently computed answers', () => {
  for (let seed = 0; seed < 1000; seed++) {
    for (const [id, op, check] of [
      ['A02', (a,b) => a+b, (a,b) => a >= 5 && b >= 5 && a+b > 10],
      ['A05', (a,b) => a+b, (a,b) => a % 10 + b < 10],
      ['A06', (a,b) => a+b, (a,b) => a % 10 + b >= 10],
      ['A07', (a,b) => a+b, (a,b) => a % 10 + b % 10 < 10],
      ['A08', (a,b) => a+b, (a,b) => a % 10 + b % 10 >= 10],
      ['A15', (a,b) => a-b, (a,b) => a % 10 < b],
      ['A17', (a,b) => a-b, (a,b) => a % 10 < b % 10 && a >= b],
      ['A54', (a,b) => a/b, (a,b) => b >= 11 && b <= 30 && a % b === 0],
    ]) {
      const q = makeSkillQuestion(id, seed);
      const [a,b] = q.prompt.match(/\d+/g).map(Number);
      assert(check(a,b), `${id} ${q.prompt}`);
      assert.equal(q.answer, String(op(a,b)));
    }
    const missing = makeSkillQuestion('F17', seed);
    const [known, total] = missing.prompt.match(/\d+/g).map(Number);
    assert.equal(known + Number(missing.answer), total);
    const rem = makeSkillQuestion('A49', seed);
    const [n,d] = rem.prompt.match(/\d+/g).map(Number);
    const [q,r] = rem.answer.split(',').map(Number);
    assert.equal(n, q*d+r);
    assert(r >= 0 && r < d);
    const rounding = makeSkillQuestion('F22', seed);
    const [original] = rounding.prompt.match(/\d+/g).map(Number);
    assert.equal(Number(rounding.answer), original - original % 10 + (original % 10 >= 5 ? 10 : 0));
  }
});

test('exact validation handles negative zero, fractions, restricted symbols and format restrictions', () => {
  const verify = (form, answer, value) => isCorrect({ form, answer }, value);
  assert(verify('integer', '0', '-0'));
  assert(verify('integer', '4,000', '4000'));
  assert(!verify('integer', '0', '0x0'));
  assert(!verify('integer', '8', '8.0'));
  assert(verify('number', '1/8', '0.125'));
  assert(verify('number', '3/5', '6/10'));
  assert(verify('number', '−1/2', '-0.5'));
  assert(verify('number', '-5/3', '-1 2/3'));
  assert(!verify('number', '1', '1/0'));
  assert(!verify('number', '0', '0/0'));
  assert.deepEqual(rational('−.25'), [-25n, 100n]);
  assert(!verify('reduced', '3/5', '6/10'));
  assert(!verify('fraction', '3/5', '0.6'));
  assert(verify('tuple', 'x=10,y=4', '10,4'));
  assert(!verify('tuple', '10,4', '4,10'));
  assert(verify('unordered', '−2,3', '3,−2'));
  assert(verify('text', '(x+3)(x+4)', '(x+4)*(x+3)'));
  assert(verify('text', 'x²+3x+C', 'C + 3x + x^2'));
  assert(verify('factors', '2×3×7', '7*2*3'));
  assert(verify('counterexample', '6', '-2'));
  assert(!verify('counterexample', '6', '4'));
  assert(!verify('ratio', '3:5', '6:10'));
});

test('every memory exercise has deterministic frames and exact scoring', () => {
  for (const id of lessons.filter(({ worldId }) => worldId === 'M').map(({ id }) => id)) {
    for (let i = 0; i < 1000; i++) {
      const exercise = memoryExercise(id, i, 4);
      assert(exercise.frames.length >= 1);
      assert(memoryMatch(exercise, exercise.answer).correct, id);
      assert(!memoryMatch(exercise, exercise.answer + '9').correct, id);
      if (id === 'M01' || id === 'M02') assert.equal(exercise.answer, (id === 'M02' ? [...exercise.frames].reverse() : exercise.frames).join(''));
      if (id === 'M03') assert.equal(Number(exercise.answer), exercise.frames.map((n) => Number(n.replace('−', '-'))).reduce((a, b) => a + b, 0));
    }
  }
  const leading = Array.from({ length: 100 }, (_, i) => memoryExercise('M01', i, 4)).find((item) => item.answer[0] === '0');
  assert(leading && !memoryMatch(leading, leading.answer.slice(1)).correct);
});

test('generated fraction, algebra, geometry and probability items agree with separate references', () => {
  for (let seed = 0; seed < 1000; seed++) {
    const add = makeSkillQuestion('R08', seed);
    const [a, b, c, d] = add.prompt.match(/\d+/g).map(BigInt);
    const [an, ad] = rational(add.answer);
    assert.equal(an * b * d, ad * (a * d + b * c));

    const linear = makeSkillQuestion('L05', seed);
    const [m, n, p, q] = linear.prompt.match(/\d+/g).map(Number);
    assert.notEqual(m, p);
    assert.equal(m * Number(linear.answer) + n, p * Number(linear.answer) + q);

    const area = makeSkillQuestion('G05', seed);
    const { base, height } = area.diagram;
    const [n2, d2] = rational(area.answer);
    assert.equal(2n * n2, d2 * BigInt(base * height));

    const binomial = makeSkillQuestion('S12', seed);
    const [heads, flips] = binomial.prompt.match(/\d+/g).map(Number);
    const favorable = Array.from({ length: 2 ** flips }, (_, value) => value.toString(2).replace(/0/g, '').length)
      .filter((count) => count === heads).length;
    const [numerator, denominator] = rational(binomial.answer);
    assert.equal(numerator * BigInt(2 ** flips), denominator * BigInt(favorable));

    const inverse = makeSkillQuestion('R29', seed);
    const [oldWorkers, oldHours, newWorkers] = inverse.prompt.match(/\d+/g).map(Number);
    assert.equal(oldWorkers * oldHours, newWorkers * Number(inverse.answer));
  }
});
