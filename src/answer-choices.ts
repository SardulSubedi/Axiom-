import { gcd, isCorrect, normalize, rational, type Question } from './answers';
import { seeded } from './foundation-questions';

const offsets = [-2, -1, 1, 2, 3, 4];
const offsetsBig = offsets.map((offset) => BigInt(offset));

function scalarVariants(answer: string) {
  const match = answer.match(/^(\s*(?:(?:x\s*=|\$)\s*)?)([−-]?)(\d[\d,]*)(?:\.(\d+))?(.*)$/i);
  if (!match) return [];
  const [, prefix, minus, whole, decimals = '', suffix] = match;
  const precision = 10n ** BigInt(decimals.length);
  const scaled = BigInt(whole.replace(/,/g, '') + decimals) * (minus ? -1n : 1n);
  const steps = whole.replace(/,/g, '').length >= 3 ? [...offsetsBig, -10n, 10n, -20n, 20n] : offsetsBig;
  return steps.map((offset) => scaled + offset).filter((value) => scaled < 0n || value >= 0n).map((value) => {
    const magnitude = value < 0n ? -value : value;
    const integer = String(magnitude / precision);
    const digits = whole.includes(',') ? integer.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : integer;
    const decimal = decimals ? '.' + String(magnitude % precision).padStart(decimals.length, '0') : '';
    return prefix + (value < 0n ? minus || '−' : '') + digits + decimal + suffix;
  });
}

function fractionVariants(question: Question) {
  const parsed = rational(question.answer);
  if (!parsed) return [];
  const [numerator, denominator] = parsed;
  if (denominator < 1n) return [];
  const fractions: [bigint, bigint][] = offsetsBig.map((offset) => [numerator + offset, denominator]);
  if (question.form !== 'mixed') {
    for (const offset of offsetsBig) fractions.push([numerator, denominator + offset]);
  }
  return fractions
    .filter(([n, d]) => d > 0n && (numerator < 0n || n >= 0n))
    .map(([n, d]) => {
      const divisor = question.form === 'reduced' ? gcd(n, d) : 1n;
      n /= divisor;
      d /= divisor;
      if (question.form === 'mixed') {
        const magnitude = n < 0n ? -n : n;
        const whole = (n < 0n ? '−' : '') + String(magnitude / d);
        return magnitude % d ? `${whole} ${magnitude % d}/${d}` : whole;
      }
      return d === 1n && question.form === 'reduced' ? String(n) : `${n}/${d}`;
    });
}

function changeTerms(answer: string, pattern: RegExp, alter: (value: string) => string[]) {
  return Array.from(answer.matchAll(pattern)).flatMap(({ 0: value, index }) =>
    alter(value).map((replacement) => answer.slice(0, index) + replacement + answer.slice(index + value.length)));
}

function distractors(question: Question) {
  const { answer, form } = question;
  switch (form) {
    case 'fraction':
    case 'mixed':
      return fractionVariants(question);
    case 'number':
    case 'reduced':
      return answer.includes('/') ? fractionVariants(question) : scalarVariants(answer);
    case 'integer':
    case 'counterexample':
      return scalarVariants(answer);
    case 'tuple':
    case 'unordered':
      return changeTerms(answer, /[−-]?\d+/g, scalarVariants);
    case 'ratio':
      return changeTerms(answer, /\d+/g, (value) => scalarVariants(value).filter((part) => Number(part) > 0));
    case 'factors':
      return changeTerms(answer, /\d+/g, () => ['2', '3', '5', '7', '11']);
    case 'text': {
      const changes = changeTerms(answer, /\d+/g, (value) => scalarVariants(value).filter((part) => Number(part) > 0));
      const signs = ['≤', '≥', '<', '>'];
      const inequality = signs.find((sign) => answer.includes(sign));
      if (inequality) changes.push(...signs.map((sign) => answer.replace(inequality, sign)));
      if (!changes.length && /x/i.test(answer)) {
        changes.push(...['2', '3', '4'].map((coefficient) => answer.replace(/x/i, (variable) => coefficient + variable)));
      }
      return changes;
    }
    case 'choice':
    case 'self':
      return [];
  }
}

function equivalent(question: Question, a: string, b: string) {
  if (normalize(a) === normalize(b)) return true;
  if (question.form === 'ratio') {
    const [an, ad] = a.split(':').map(BigInt);
    const [bn, bd] = b.split(':').map(BigInt);
    return an * bd === bn * ad;
  }
  return isCorrect({ ...question, answer: a }, b);
}

function shuffled<T>(items: T[], int: ReturnType<typeof seeded>) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index--) {
    const other = int(0, index);
    [copy[index], copy[other]] = [copy[other], copy[index]];
  }
  return copy;
}

export function answerChoices(question: Question): string[] | undefined {
  if (question.choices?.length) return question.choices;
  if (!isCorrect(question, question.answer)) return;
  let seed = 2166136261;
  for (const character of `${question.prompt}\n${question.answer}`) {
    seed = Math.imul(seed ^ character.codePointAt(0)!, 16777619);
  }
  const int = seeded(seed);
  const choices = [question.answer];
  for (const candidate of shuffled(distractors(question), int)) {
    if (choices.some((choice) => equivalent(question, choice, candidate))) continue;
    choices.push(candidate);
    if (choices.length === 4) return shuffled(choices, int);
  }
}
