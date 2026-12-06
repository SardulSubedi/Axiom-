require('./load-typescript.cjs');
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { answerChoices } = require('../src/answer-choices.ts');
const { isCorrect } = require('../src/answers.ts');
const { lessons, guidedQuestion, independentQuestion } = require('../src/curriculum.ts');
const { makeSkillQuestion } = require('../src/skill-questions.ts');
const { arithmeticQuestion, operations, levels } = require('../src/arithmetic.ts');

function verifyChoices(question) {
  const choices = answerChoices(question);
  if (question.form === 'self') {
    assert.equal(choices, undefined);
    return;
  }
  assert(choices, question.prompt);
  assert.equal(choices.length, question.choices?.length ?? 4, question.prompt);
  assert.equal(new Set(choices).size, choices.length, question.prompt);
  assert.equal(choices.filter((choice) => isCorrect(question, choice)).length, 1, question.prompt);
}

test('authored and generated math questions offer one accepted choice', () => {
  for (const lesson of lessons.filter(({ worldId }) => worldId !== 'M')) {
    const guided = guidedQuestion(lesson);
    if (guided) verifyChoices(guided);
    verifyChoices(independentQuestion(lesson));
    for (let seed = 0; seed < 30; seed++) verifyChoices(makeSkillQuestion(lesson.id, seed));
  }
  for (const operation of operations) for (const level of levels) {
    for (let seed = 0; seed < 30; seed++) verifyChoices(arithmeticQuestion(operation, level, seed, seed));
  }
});

test('choice order survives question recreation and varies across prompts', () => {
  const positions = new Set();
  for (let seed = 0; seed < 20; seed++) {
    const question = arithmeticQuestion('Addition', 'Easy', seed, seed);
    const choices = answerChoices(question);
    assert.deepEqual(choices, answerChoices({ ...question }));
    positions.add(choices.findIndex((choice) => isCorrect(question, choice)));
  }
  assert.equal(positions.size, 4);
});

test('mixed numbers keep their format and unordered answers avoid reordered duplicates', () => {
  const mixed = { prompt: 'Write a mixed number', answer: '1 1/4', form: 'mixed', explanation: '' };
  verifyChoices(mixed);
  assert(answerChoices(mixed).every((choice) => /^\d+(?: \d+\/4)?$/.test(choice)));
  const unordered = { prompt: 'Find both roots', answer: '2, 3', form: 'unordered', explanation: '' };
  const choices = answerChoices(unordered);
  assert.equal(new Set(choices.map((choice) => choice.split(', ').sort().join(','))).size, 4);
});
