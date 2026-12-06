import records from './lesson-registry.json';
import { type AnswerForm, type Question, normalize, rational } from './answers';

export type LessonId = string;
export type Lesson = typeof records[number];

export const lessons: readonly Lesson[] = records;
export const lessonById = new Map(lessons.map((lesson) => [lesson.id, lesson]));
export const worlds = [
  ['F', 'Foundations'], ['A', 'Arithmetic'], ['R', 'Fractions, decimals & percentages'],
  ['P', 'Powers, roots & number theory'], ['N', 'Number sense & estimation'], ['L', 'Algebra & functions'],
  ['G', 'Geometry & trigonometry'], ['S', 'Probability & statistics'], ['X', 'Advanced reasoning'],
  ['Q', 'Competitive & quantitative math'], ['M', 'Working memory'],
] as const;

export const worldName = (worldId: string) => worlds.find(([id]) => id === worldId)?.[1] ?? 'Learning path';
export const isAvailable = (lesson: Lesson, completed: readonly LessonId[]) =>
  completed.includes(lesson.id) || lesson.prerequisites.every((id) => completed.includes(id));

export function getNextLesson(completed: readonly LessonId[]) {
  return lessons.find((lesson) => lesson.worldId !== 'M' && !completed.includes(lesson.id) && isAvailable(lesson, completed));
}

const independentPrompts: Record<string, string> = {
  F04: 'Which sign belongs between 6 and 6?',
  F13: 'Is 24 odd or even?',
  F15: '2 + 3 = 6',
  A49: 'Find the quotient and remainder of 47 ÷ 9.',
  G04: 'Find the perimeter of a rectangle with sides 9 and 4.',
  G05: 'Find the area of a triangle with base 12 and height 5.',
  G06: 'Find the area left when a 2 by 3 corner is cut from an 8 by 8 square.',
  G09: 'Find the hypotenuse of a right triangle with legs 6 and 8.',
  S04: 'What is the probability of at least one head in two independent flips of a fair coin?',
  S07: 'A bag contains 4 red balls and 1 blue. What is the probability that two draws without replacement are both red?',
  S18: 'Which set has greater spread, {9, 10, 11} or {1, 10, 19}?',
  Q10: 'Which outcome has greater variance, a guaranteed 7 or an equally likely 6 or 8?',
  X05: 'Two sets of sizes 5 and 6 share 2 elements. How many elements are in their union?',
};

const independentAnswers: Record<string, string> = { A49: '5, 2', X06: '6', X18: 'no' };
const pairedFields: Record<string, [string, string]> = {
  A49: ['Quotient', 'Remainder'], R02: ['Lower integer', 'Upper integer'],
  R27: ['First share', 'Second share'], P09: ['Lower integer', 'Upper integer'],
  L10: ['First root', 'Second root'], L11: ['x', 'y'], G10: ['x', 'y'],
  X08: ['First coordinate', 'Second coordinate'], X09: ['Top entry', 'Bottom entry'], M07: ['A', 'B'], M08: ['First result', 'Second result'],
};

export function independentQuestion(lesson: Lesson): Question {
  const { id } = lesson;
  const boundary = lesson.independent.lastIndexOf(' → ');
  const sourcePrompt = lesson.independent.slice(0, boundary);
  const sourceAnswer = lesson.independent.slice(boundary + 3).replace(/\.$/, '');
  const answer = independentAnswers[id] ?? sourceAnswer;
  const prompt = independentPrompts[id] ?? sourcePrompt;
  const simple = normalize(answer);
  let form: AnswerForm = 'text';
  let choices: string[] | undefined;

  if (['yes', 'no'].includes(simple)) choices = ['Yes', 'No'];
  if (['true', 'false'].includes(simple)) choices = ['True', 'False'];
  if (['<', '=', '>'].includes(simple)) choices = ['<', '=', '>'];
  if (['odd', 'even'].includes(simple)) choices = ['Odd', 'Even'];
  if (id === 'F24') choices = ['Red', 'Blue'];
  if (['S18', 'Q10'].includes(id)) choices = ['First', 'Second'];
  if (choices) form = 'choice';
  else if (id === 'X01') form = 'self';
  else if (id === 'X06') form = 'counterexample';
  else if (id === 'P17') form = 'factors';
  else if (id === 'R26') form = 'ratio';
  else if (['F06', 'R02', 'A49', 'P09', 'R27', 'L11', 'G10', 'X08', 'X09', 'M07', 'M08'].includes(id)) form = 'tuple';
  else if (id === 'L10') form = 'unordered';
  else if (['R04', 'R20'].includes(id)) form = 'reduced';
  else if (['R01', 'R05', 'R13'].includes(id)) form = 'fraction';
  else if (rational(simple.replace(/^x=|^\$|(?:%|°| g| pages| chairs| hours)$/g, ''))) {
    form = /[./%]/.test(simple) ? 'number' : 'integer';
  }

  return {
    prompt: id === 'F01' ? 'How many dots are there?' : prompt,
    answer, form, choices, fields: pairedFields[id], dots: id === 'F01' ? 7 : undefined,
    explanation: id === 'X18' ? 'Each move adds another 3, so the total remains a multiple of 3. 10 is not a multiple of 3.'
      : id === 'X06' ? '6 is even but leaves a remainder of 2 when divided by 4. Any even integer of that form works.'
        : `Answer: ${sourceAnswer}.\n\n${lesson.explanation}`,
  };
}

export function guidedQuestion(lesson: Lesson): Question | undefined {
  // Some prose fixtures include their solution in the prompt. Those are revealed as demonstrations.
  switch (lesson.id) {
    case 'F01': return { prompt: 'How many dots are there?', dots: 6, layout: 'grid', answer: '6', form: 'integer',
      explanation: 'Count the four on top and the two below. The last number is 6.', hint: 'Count the top row first. Point at each dot once.' };
    case 'F02': return { prompt: 'A group has no members. How many are in it?', answer: '0', form: 'integer',
      explanation: 'An empty group has 0 members.', hint: 'Use the number that means none.' };
    case 'F15': return { prompt: 'Does 6 = 2 + 4?', choices: ['Yes', 'No'], answer: 'Yes', form: 'choice',
      explanation: 'Both sides equal 6.', hint: 'Find the value on each side before comparing.' };
    default: return undefined;
  }
}
