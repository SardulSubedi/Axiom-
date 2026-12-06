import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const markdown = readFileSync(new URL('../docs/Axiom_Curriculum_and_Lessons.md', import.meta.url), 'utf8');
const target = new URL('../src/lesson-registry.json', import.meta.url);
const lessons = [];
const fields = {
  Prerequisites: 'prerequisites',
  Objective: 'objective',
  Teach: 'explanation',
  'Worked example': 'worked',
  'Guided practice': 'guided',
  'Independent check': 'independent',
  'Generator and feedback': 'generator',
};

for (const match of markdown.matchAll(/^#### ([A-Z]\d{2}) — (.+?)\r?\n([\s\S]*?)(?=^#{2,4} |^<a id=|(?![\s\S]))/gm)) {
  const [, id, title, block] = match;
  const lesson = { id, title, version: 1, worldId: id[0] };
  for (const [label, field] of Object.entries(fields)) {
    const value = block.match(new RegExp(`^\\*\\*${label}:\\*\\* (.+)$`, 'm'))?.[1].trim();
    assert(value, `${id} is missing ${label}`);
    lesson[field] = field === 'prerequisites' ? value.match(/[A-Z]\d{2}/g) ?? [] : value;
  }

  assert(lesson.independent.includes(' → '), `${id} needs an explicit independent answer`);
  lessons.push(lesson);
}
assert.equal(lessons.length, 236);
const json = JSON.stringify(lessons, null, 2) + '\n';
if (process.argv.includes('--check')) {
  assert.equal(readFileSync(target, 'utf8'), json, 'Run npm run content:sync to update the registry');
} else {
  writeFileSync(target, json);
}
