import { type Question } from './answers';
import { seeded } from './foundation-questions';

const individualOperations = ['Addition', 'Subtraction', 'Multiplication', 'Division'] as const;
export const operations = ['Mixed', ...individualOperations] as const;
export const levels = ['Easy', 'Medium', 'Hard'] as const;
export type Operation = typeof operations[number];
export type Level = typeof levels[number];
export const defaultPractice = { operation: 'Mixed', level: 'Easy' } as const;
export const practiceLength = 5;
const maxDigits = { Easy: 9, Medium: 30, Hard: 99 };
const maxFacts = { Easy: 5, Medium: 9, Hard: 12 };
const skillFor = {
  Addition: { Easy: 'A01', Medium: 'A08', Hard: 'A08' },
  Subtraction: { Easy: 'A12', Medium: 'A17', Hard: 'A17' },
  Multiplication: { Easy: 'A35', Medium: 'A35', Hard: 'A35' },
  Division: { Easy: 'A46', Medium: 'A46', Hard: 'A46' },
};

export type ArithmeticQuestion = Question & { skillId: string; operands: [number, number]; operation: typeof individualOperations[number] };

export function arithmeticQuestion(operation: Operation, level: Level, seed: number, index: number): ArithmeticQuestion {
  const int = seeded((seed + Math.imul(index, 0x9e3779b9)) >>> 0);
  const kind = operation === 'Mixed' ? individualOperations[index % individualOperations.length] : operation;
  const make = (left: number, sign: string, right: number, answer: number, explanation: string, hint: string): ArithmeticQuestion =>
    ({ prompt: `${left} ${sign} ${right}`, answer: String(answer), explanation, hint, form: 'integer', skillId: skillFor[kind][level], operands: [left, right], operation: kind });
  switch (kind) {
    case 'Addition': {
      const a = int(0, maxDigits[level]), b = int(0, maxDigits[level]);
      return make(a, '+', b, a + b, `Add ${b} to ${a} to get ${a + b}.`, 'Start with the larger number and count up by the smaller number.');
    }
    case 'Subtraction': {
      const a = int(0, maxDigits[level]), b = int(0, a);
      return make(a, '−', b, a - b, `${b} + ${a - b} = ${a}, so the difference is ${a - b}.`, 'Count up from the smaller value to the larger value.');
    }
    case 'Multiplication': {
      const a = int(1, maxFacts[level]), b = int(1, maxFacts[level]);
      return make(a, '×', b, a * b, `${a} equal groups of ${b} make ${a * b}.`, 'Think of one factor as the number of equal groups.');
    }
    case 'Division': {
      const a = int(1, maxFacts[level]), b = int(1, maxFacts[level]);
      return make(a * b, '÷', b, a, `${a} × ${b} = ${a * b}, so the quotient is ${a}.`, 'Think of the multiplication fact that reverses this division.');
    }
  }
}
