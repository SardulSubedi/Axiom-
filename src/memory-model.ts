import { seeded } from './foundation-questions';

export type MemoryExercise = {
  frames: string[];
  answer: string;
  instructions: string;
  prompt: string;
  form: 'digits' | 'integer' | 'tuple';
  distractor?: string;
  distractorSolution?: string;
};

export function memoryExercise(id: string, seed: number, span: number): MemoryExercise {
  const int = seeded(seed);
  const digits = Array.from({ length: span }, () => String(int(0, 9)));
  const a = int(2, 8), b = int(2, 8), c = int(2, 8), d = int(2, 8);
  switch (id) {
    case 'M02': return {
      frames: digits, answer: [...digits].reverse().join(''), form: 'digits',
      instructions: 'Watch one digit at a time. Recall every digit in reverse order.',
      prompt: 'Enter the digits from last to first.',
    };
    case 'M03': {
      let total = 0;
      const frames = digits.map(() => {
        const step = int(total < 6 ? 1 : -5, 9);
        total += step;
        return step < 0 ? `−${-step}` : `+${step}`;
      });
      return { frames, answer: String(total), form: 'integer', instructions: 'Start at zero. Update the running total each time a signed number appears.', prompt: 'What is the final total?' };
    }
    case 'M04': return { frames: [String(a * 10 + b), `+${c * 10 + d}`, `−${b}`], answer: String(a * 10 + c * 10 + d),
      form: 'integer', instructions: 'Read the starting number, then apply each flash operation as it appears.', prompt: 'What is the final result?' };
    case 'M05': return { frames: [`${a} × ${b}`, `${c} × ${d}`], answer: String(a * b + c * d), form: 'integer',
      instructions: 'Calculate the first product and remember it. Calculate the second product, then add the two results.',
      prompt: 'What is the sum of both products?' };
    case 'M06': {
      digits[0] = String(int(1, 9));
      const place = int(0, Math.min(span, 3) - 1);
      return { frames: [digits.join('')], answer: digits[span - 1 - place], form: 'digits',
        instructions: 'Memorize the displayed number. You will be asked for one of its place-value digits.', prompt: `Which digit was in the ${['ones', 'tens', 'hundreds'][place]} place?` };
    }
    case 'M07': {
      let x = 0, y = 0;
      const frames = digits.map((_, i) => {
        const first = i % 2 === 0, value = first ? x : y;
        const step = int(value < 3 ? 1 : -3, 8);
        if (first) x += step; else y += step;
        return `${first ? 'A' : 'B'} ${step < 0 ? '−' : '+'} ${Math.abs(step)}`;
      });
      return { frames, answer: `${x}, ${y}`, form: 'tuple',
        instructions: 'A and B both start at zero. Follow each card and update only the total it names.', prompt: 'Enter the final total for A, then B.' };
    }
    case 'M08': return { frames: [`${a} × ${b}`, `${c * 3} + ${d}`], answer: `${a * b}, ${c * 3 + d}`, form: 'tuple',
      distractor: `${a * 2} is even. What is the next even number?`, distractorSolution: String(a * 2 + 2),
      instructions: 'Solve and hold both answers in order. A short counting task intervenes before recall.', prompt: 'Enter the first result, then the second.' };
    default: return {
      frames: digits, answer: digits.join(''), form: 'digits', instructions: 'Watch one digit at a time. Recall every digit in the order it appeared.',
      prompt: 'Enter the digits from first to last.',
    };
  }
}

export function memoryMatch(exercise: MemoryExercise, response: string) {
  const integer = (value: string) => /^[-−]?\d+$/.test(value.trim()) ? Number(value.replace('−', '-')) : NaN;
  const expected = exercise.form === 'tuple' ? exercise.answer.split(',').map((part) => Number(part))
    : exercise.form === 'integer' ? [Number(exercise.answer)] : exercise.answer.split('');
  const actual = exercise.form === 'tuple' ? response.replace(/^\(|\)$/g, '').split(',').map(integer)
    : exercise.form === 'integer' ? [integer(response)] : response.split('');
  const matching = expected.filter((value, index) => value === actual[index]).length;
  return { correct: expected.length === actual.length && matching === expected.length, matching, positions: expected.length };
}
