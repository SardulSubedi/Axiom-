export type AnswerForm = 'integer' | 'number' | 'fraction' | 'reduced' | 'tuple' | 'unordered' | 'text' | 'choice' | 'counterexample' | 'factors' | 'ratio' | 'mixed' | 'self';
export type MathDiagram =
  | { kind: 'number-line'; first: number; last: number; start: number; step: number; direction: -1 | 1 }
  | { kind: 'parts'; total: number; filled: number }
  | { kind: 'bundles'; tens: number; ones: number }
  | { kind: 'array'; rows: number; columns: number }
  | { kind: 'triangle'; base: number; height: number };

export type Question = {
  prompt: string;
  answer: string;
  explanation: string;
  form: AnswerForm;
  choices?: string[];
  inputLabel?: string;
  fields?: [string, string];
  dots?: number;
  layout?: 'groups' | 'grid';
  hint?: string;
  diagram?: MathDiagram;
};

export const normalize = (text: string) => text.trim().toLowerCase()
  .replace(/[−–]/g, '-').replace(/[×·]/g, '*').replace(/÷/g, '/')
  .replace(/[’]/g, "'").replace(/⁰|¹|²|³|⁴|⁵|⁶|⁷|⁸|⁹/g, (digit, offset, original) =>
    ('⁰¹²³⁴⁵⁶⁷⁸⁹'.includes(original[offset - 1] || ' ') ? '' : '^') + '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(digit))
  .replace(/[<>]=/g, (text) => text === '<=' ? '≤' : '≥');

const grouping = /^(?:-?\d{1,3})(?:,\d{3})+(?:\.\d+)?$/;
const ungroup = (text: string) => grouping.test(text) ? text.replace(/,/g, '') : text;

export function gcd(a: bigint, b: bigint): bigint {
  return b === 0n ? (a < 0n ? -a : a) : gcd(b, a % b);
}

export function rational(text: string): [bigint, bigint] | null {
  const value = ungroup(normalize(text).replace(/^\+/, '').replace(/\s*\/\s*/g, '/'));
  if (value.length > 48) return null;
  const mixed = value.match(/^(-?)(\d+) (\d+)\/(\d+)$/);
  if (mixed) {
    const [, sign, whole, top, bottom] = mixed;
    const denominator = BigInt(bottom);
    if (denominator === 0n || BigInt(top) >= denominator) return null;
    return [(sign ? -1n : 1n) * (BigInt(whole) * denominator + BigInt(top)), denominator];
  }
  const fraction = value.match(/^(-?\d+)\/(-?\d+)$/);
  if (fraction) return BigInt(fraction[2]) === 0n ? null : [BigInt(fraction[1]), BigInt(fraction[2])];
  if (!/^-?(?:\d+\.?\d*|\.\d+)$/.test(value)) return null;
  const [whole, decimal = ''] = value.split('.');
  return [BigInt(whole + decimal), 10n ** BigInt(decimal.length)];
}

function numeric(text: string) {
  return text.replace(/^\s*(?:x\s*=\s*|\$\s*)/i, '').replace(/\s*(?:%|°|cm\^?[23]?|g|dollars|pages|chairs|hours|each|left)$/i, '').trim();
}

const parts = (text: string) => normalize(text).replace(/^\(|\)$/g, '').split(/\s*(?:,|;|:|\band\b)\s*/)
  .map((part) => part.replace(/^(?:(?:x|y|a|b|quotient|remainder)\s*=?\s*)/, ''));

function equalsNumber(a: string, b: string) {
  const left = rational(numeric(a));
  const right = rational(numeric(b));
  return !!left && !!right && left[0] * right[1] === right[0] * left[1];
}

function polynomial(value: string) {
  const expression = /^[+-]/.test(value) ? value : '+' + value;
  const terms = expression.match(/[+-](?:\d{1,9}\*?x(?:\^[0-9])?|x(?:\^[0-9])?|\d{1,9}|c)/g);
  if (!terms || terms.join('') !== expression) return undefined;
  const coefficients = Array(11).fill(0);
  for (const term of terms) {
    const sign = term[0] === '-' ? -1 : 1;
    const body = term.slice(1);
    const x = body.indexOf('x');
    if (body === 'c') coefficients[10] += sign;
    else if (x < 0) coefficients[0] += sign * Number(body);
    else {
      const coefficient = body.slice(0, x).replace(/\*$/, '');
      const power = body[x + 1] === '^' ? Number(body[x + 2]) : 1;
      coefficients[power] += sign * (coefficient ? Number(coefficient) : 1);
    }
  }
  return coefficients.join(',');
}

function symbolic(text: string, reference: string) {
  const canonical = (value: string) => value.replace(/\s/g, '')
    .replace(/\bpi\b/g, 'π').replace(/sqrt\((\d+)\)/g, '√$1').replace(/(\d)\*√/g, '$1√').replace(/[.?!]$/, '');
  const left = canonical(text), right = canonical(reference);
  if (left === right) return true;
  const factors = (value: string) => {
    const match = value.match(/^\(([^()]+)\)\*?\(([^()]+)\)$/);
    if (!match) return undefined;
    const parsed = match.slice(1).map(polynomial);
    return parsed.every(Boolean) ? parsed.sort().join('|') : undefined;
  };
  const factored = factors(right);
  if (factored) return factors(left) === factored;
  const bound = (value: string) => {
    const normal = value.match(/^x([<>≤≥])(-?\d+)$/);
    if (normal) return [normal[1], normal[2]];
    const inverted = value.match(/^(-?\d+)([<>≤≥])x$/);
    return inverted ? ['><≥≤'['<>≤≥'.indexOf(inverted[2])], inverted[1]] : null;
  };
  const expectedBound = bound(right), actualBound = bound(left);
  if (expectedBound) return !!actualBound && expectedBound[0] === actualBound[0] && equalsNumber(expectedBound[1], actualBound[1]);
  const coefficientOfPi = (value: string) => value.match(/^(-?)(\d*)\*?π(?:\/(\d+))?$/);
  const pi = coefficientOfPi(right), inputPi = coefficientOfPi(left);
  if (pi) return !!inputPi && equalsNumber(`${pi[1]}${pi[2] || 1}/${pi[3] || 1}`, `${inputPi[1]}${inputPi[2] || 1}/${inputPi[3] || 1}`);
  const expected = polynomial(right);
  return expected !== undefined && polynomial(left) === expected;
}

export function isCorrect(question: Question, input: string): boolean {
  const answer = normalize(question.answer);
  const attempt = normalize(input);
  if (!attempt || attempt.length > 160) return false;

  switch (question.form) {
    case 'integer': return /^[-+]?\d+$/.test(ungroup(numeric(attempt))) && equalsNumber(answer, attempt);
    case 'number': return equalsNumber(answer, attempt);
    case 'fraction': return /^[-+]?\d+\s*\/\s*\d+$/.test(attempt) && equalsNumber(answer, attempt);
    case 'mixed': return /^[-+]?\d+(?: \d+\s*\/\s*\d+)?$/.test(attempt) && equalsNumber(answer, attempt);
    case 'reduced': {
      const value = rational(attempt);
      return /^[-+]?\d+(?:\s*\/\s*\d+)?$/.test(attempt) && !!value
        && gcd(value[0], value[1]) === 1n && equalsNumber(answer, attempt);
    }
    case 'tuple':
    case 'unordered': {
      const expected = parts(answer);
      const actual = parts(attempt);
      if (question.form === 'unordered') {
        if (expected.length !== actual.length) return false;
        return expected.every((value) => {
          const index = actual.findIndex((part) => equalsNumber(value, part));
          if (index < 0) return false;
          actual.splice(index, 1);
          return true;
        });
      }
      return expected.length === actual.length && expected.every((value, i) => equalsNumber(value, actual[i]));
    }
    case 'ratio': return /^\d+\s*:\s*\d+$/.test(attempt) && parts(answer).every((value, i) => equalsNumber(value, parts(attempt)[i]));
    case 'counterexample': {
      const value = rational(attempt);
      return !!value && value[1] === 1n && [2n, -2n].includes(value[0] % 4n);
    }
    case 'factors': return attempt.split('*').map((part) => part.trim()).sort().join('*') === answer.split('*').sort().join('*');
    case 'text': return symbolic(attempt, answer);
    case 'choice': return attempt === answer;
    case 'self': return false;
  }
}

export const answerLabels: Partial<Record<AnswerForm, string>> = {
  fraction: 'Enter a fraction, e.g. 3/5', reduced: 'Enter the simplest form', tuple: 'Enter values in order, separated by commas',
  unordered: 'Separate both values with a comma', ratio: 'Use a colon between terms, e.g. 2:3',
  mixed: 'Enter a mixed number, e.g. 1 2/3', factors: 'Separate the prime factors with × or *',
};
