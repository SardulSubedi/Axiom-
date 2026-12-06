import { type AnswerForm, type Question } from './answers';
import { lessonById, type LessonId } from './curriculum';

export type RandomInt = (min: number, max: number) => number;

export function seeded(seed: number): RandomInt {
  let state = seed >>> 0;
  return (min, max) => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), state | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return min + Math.floor(((value ^ (value >>> 14)) >>> 0) / 0x100000000 * (max - min + 1));
  };
}

export const randomSeed = () => Math.floor(Math.random() * 0x100000000);
export const signed = (n: number) => n < 0 ? `−${-n}` : String(n);
const term = (n: number) => n < 0 ? `(${signed(n)})` : String(n);

export function foundationQuestion(id: LessonId, seed: number): Question | undefined {
  const int = seeded(seed);
  const pick = <T,>(options: readonly T[]) => options[int(0, options.length - 1)];
  const build = (prompt: string, answer: number | string, explanation?: string, form: AnswerForm = 'integer', choices?: string[]): Question => ({
    prompt, answer: String(answer), form, choices, explanation: explanation ?? `${answer}. ${lessonById.get(id)?.explanation ?? ''}`,
    hint: lessonById.get(id)?.explanation,
  });
  const add = (a: number, b: number, method?: string) => build(`${signed(a)} + ${term(b)}`, a + b, method);
  const sub = (a: number, b: number, method?: string) => build(`${signed(a)} − ${term(b)}`, a - b, method);
  const mul = (a: number, b: number, method?: string) => build(`${signed(a)} × ${term(b)}`, a * b, method);
  const div = (a: number, b: number, method?: string) => build(`${signed(a * b)} ÷ ${term(b)}`, a, method ?? `${signed(a)} × ${term(b)} = ${signed(a * b)}, so the quotient is ${signed(a)}.`);
  const compare = (a: number, b: number) => build(`${signed(a)}  □  ${signed(b)}`, a < b ? '<' : a > b ? '>' : '=', undefined, 'choice', ['<', '=', '>']);
  const twoDigit = () => int(10, 99);
  const digit = () => int(0, 9);
  const small = () => int(1, 9);
  const times = (factor: number) => mul(int(0, 12), factor);
  const round = (limit: number, unit: number) => {
    const n = int(0, limit);
    const rounded = Math.round(n / unit) * unit;
    return build(`Round ${n.toLocaleString('en-US')} to the nearest ${unit}.`, rounded, `The nearest multiple of ${unit} is ${rounded}. A number exactly halfway rounds up.`);
  };

  switch (id) {
    case 'F01': {
      const dots = int(0, 12);
      return { ...build('How many dots are there?', dots, dots ? `Count each dot once. The last number is ${dots}.` : 'There are no dots, so the total is zero.'), dots };
    }
    case 'F02': {
      if (int(0, 3) === 0) return build('An empty shelf holds how many books?', 0);
      const n = int(0, 29);
      return build(`What comes immediately after ${n}?`, n + 1);
    }
    case 'F03': {
      const n = int(2, 98);
      const d = pick([-1, 1]);
      return build(`${n - d}, ${n}, □, ${n + 2 * d}`, n + d, `Count ${d === 1 ? 'forward' : 'backward'} by one from ${n} to ${n + d}.`);
    }
    case 'F04': return compare(int(0, 100), int(0, 100));
    case 'F05': {
      const n = int(5, 25), step = int(1, 5), d = pick([-1, 1] as const);
      return { ...build(`Start at ${n} and move ${step} spaces ${d < 0 ? 'left' : 'right'}.`, n + d * step,
        `Start at ${n}. ${d < 0 ? 'Subtract' : 'Add'} ${step} to reach ${n + d * step}.`),
        diagram: { kind: 'number-line', first: n - 5, last: n + 5, start: n, step, direction: d } };
    }
    case 'F06': {
      const low = int(0, 15), middle = low + int(1, 15), high = middle + int(1, 15);
      const ascending = int(0, 1) === 1;
      return build(`Order ${middle}, ${high}, ${low} from ${ascending ? 'smallest to largest' : 'largest to smallest'}.`,
        (ascending ? [low, middle, high] : [high, middle, low]).join(', '), undefined, 'tuple');
    }
    case 'F07': {
      const tens = digit(), ones = digit();
      return { ...build(`How many objects are in ${tens} groups of ten and ${ones} loose ones?`, tens * 10 + ones, `${tens} groups give ${tens * 10}. Add ${ones} to get ${tens * 10 + ones}.`),
        diagram: { kind: 'bundles', tens, ones } };
    }
    case 'F08':
    case 'F09': {
      const n = id === 'F08' ? twoDigit() : int(1000, 9999);
      const place: 'ones' | 'tens' | 'hundreds' | 'thousands' = id === 'F08' ? pick(['ones', 'tens']) : pick(['hundreds', 'thousands']);
      const power = { ones: 1, tens: 10, hundreds: 100, thousands: 1000 }[place];
      const value = Math.floor(n / power) % 10;
      return build(`What is the value of the ${place} digit in ${n}?`, value * power, `The digit is ${value}. Each ${place} place is worth ${power}, giving ${value * power}.`);
    }
    case 'F10': {
      const values = [digit() * 1000, digit() * 100, digit() * 10, digit()];
      return build(values.filter(Boolean).join(' + ') || '0 + 0', values.reduce((a, b) => a + b, 0));
    }
    case 'F11': {
      const a = int(100, 99949);
      return compare(a, a + int(-49, 49));
    }
    case 'F12': {
      const tens = digit(), ones = int(10, 19);
      return build(`How many ones are ${tens} tens and ${ones} ones worth altogether?`, tens * 10 + ones,
        `Trade 10 ones for 1 ten. Now there are ${tens + 1} tens and ${ones - 10} ones.`);
    }
    case 'F13': {
      const n = int(0, 100);
      return build(`Is ${n} odd or even?`, n % 2 ? 'Odd' : 'Even', `Equal pairs leave ${n % 2 ? 'one' : 'zero'} left over.`, 'choice', ['Odd', 'Even']);
    }
    case 'F14':
    case 'F24': {
      const start = int(0, 20), d = int(2, 10);
      return build(`The same amount is added each time. ${start}, ${start + d}, ${start + 2 * d}, □`,
        start + 3 * d, `The step is +${d}. Add it to ${start + 2 * d} to get ${start + 3 * d}.`);
    }
    case 'F15': {
      const a = digit(), b = digit(), c = int(0, a + b), d = a + b - c + pick([0, 0, 1]);
      return build(`Are these equal? ${a} + ${b} and ${c} + ${d}`, a + b === c + d ? 'Yes' : 'No',
        `The first side is ${a + b}. The second side is ${c + d}.`, 'choice', ['Yes', 'No']);
    }
    case 'F16': { const a = int(0, 10); return int(0, 1) ? add(a, int(0, 10)) : sub(a, int(0, a)); }
    case 'F17': {
      const a = digit(), b = digit();
      return build(int(0, 1) ? `${a} + □ = ${a + b}` : `□ + ${a} = ${a + b}`, b, `${a + b} − ${a} = ${b}.`);
    }
    case 'F18': { const a = int(0, 12); return build(`Double ${a}.`, 2 * a, `${a} + ${a} = ${2 * a}.`); }
    case 'F19': { const a = int(0, 20); return build(`What is half of ${2 * a}?`, a, `${a} + ${a} = ${2 * a}.`); }
    case 'F20':
    case 'F21':
    case 'A21': {
      const base = id === 'F20' ? 10 : id === 'F21' ? 100 : 1000;
      const n = int(0, base);
      return int(0, 1) ? sub(base, n) : build(`${n} + □ = ${base}`, base - n, `Count up from ${n} to ${base}. The gap is ${base - n}.`);
    }
    case 'F22': return round(999, 10);
    case 'F23': return round(99999, pick([100, 1000]));
    case 'F25': {
      const a = digit(), b = digit(), left = a + b + digit();
      return build(`${left} − (${a} + ${b})`, left - a - b, `Add inside the parentheses first to get ${a + b}. Then subtract that from ${left}.`);
    }
    case 'A01': return add(digit(), digit());
    case 'A02': {
      const a = int(5, 9), b = int(Math.max(5, 11 - a), 9);
      return add(a, b, `Split ${b} into ${10 - a} and ${a + b - 10}. Make 10 first, then add ${a + b - 10} to get ${a + b}.`);
    }
    case 'A03': {
      const a = int(1, 7), difference = int(1, 2);
      return add(a, a + difference, `Double ${a} to get ${2 * a}, then add the extra ${difference} to get ${2 * a + difference}.`);
    }
    case 'A04':
    case 'A13': {
      const unit = pick([10, 100]), a = small(), b = id === 'A04' ? small() : int(0, a);
      const adding = id === 'A04';
      return (adding ? add : sub)(a * unit, b * unit, `${a} ${adding ? '+' : '−'} ${b} = ${adding ? a + b : a - b}. Each group is worth ${unit}.`);
    }
    case 'A05':
    case 'A06':
    case 'A07':
    case 'A08': {
      const carries = id === 'A06' || id === 'A08', multidigit = id === 'A07' || id === 'A08';
      const ones = carries ? small() : digit(), tens = id === 'A07' ? int(1, 8) : small();
      const a = tens * 10 + ones;
      const b = int(carries ? 10 - ones : 0, carries ? 9 : 9 - ones)
        + (multidigit ? (id === 'A07' ? int(1, 9 - tens) : small()) * 10 : 0);
      return add(a, b, `Add ${Math.floor(b / 10) * 10} and then ${b % 10} to ${a}. The result is ${a + b}.`);
    }
    case 'A09': return add(int(100, 999), int(100, 999));
    case 'A10':
    case 'A20': {
      const adding = id === 'A10', base = pick([20, 30, 40, 50, 100, 200]), offset = int(1, 5);
      const a = int(base, 450);
      return (adding ? add : sub)(a, base - offset, `${adding ? 'Add' : 'Subtract'} ${base} to get ${adding ? a + base : a - base}, then ${adding ? 'subtract' : 'add back'} ${offset}.`);
    }
    case 'A11': {
      const base = pick([20, 50, 100]), a = int(1, base - 1), b = twoDigit();
      return build(`${a} + ${b} + ${base - a}`, base + b, `${a} and ${base - a} make ${base}. Then add ${b}.`);
    }
    case 'A12': { const a = int(0, 12); return sub(a, int(0, a)); }
    case 'A14':
    case 'A15':
    case 'A16':
    case 'A17': {
      const borrow = id === 'A15' || id === 'A17', multidigit = id === 'A16' || id === 'A17';
      const tens = int(multidigit ? 2 : 1, 9), ones = int(0, borrow ? 8 : 9);
      const a = tens * 10 + ones, b = (multidigit ? int(1, tens - 1) * 10 : 0) + int(borrow ? ones + 1 : 0, borrow ? 9 : ones);
      return sub(a, b, `Subtract ${Math.floor(b / 10) * 10} first, then subtract ${b % 10}. You get ${a - b}.`);
    }
    case 'A18': {
      const midpoint = int(1, 98) * 10, before = small(), after = small();
      return sub(midpoint + after, midpoint - before, `Count up ${before} to reach ${midpoint}, then ${after} more. The difference is ${before + after}.`);
    }
    case 'A19': { const a = int(100, 999); return sub(a, int(100, a)); }
    case 'A22': {
      const a = int(0, 5), b = int(0, 5);
      return { ...build(`How many objects in ${a} groups of ${b}?`, a * b, `${a} × ${b} = ${a * b}.`),
        diagram: { kind: 'array', rows: a, columns: b } };
    }
    case 'A23': return mul(int(0, 12), int(0, 1));
    case 'A24': return times(2);
    case 'A25': return times(5);
    case 'A26': return mul(int(1, 999), pick([10, 100, 1000]));
    case 'A27': return times(3);
    case 'A28': return times(4);
    case 'A29': return times(6);
    case 'A30': return times(7);
    case 'A31': return times(8);
    case 'A32': return times(9);
    case 'A33': return times(11);
    case 'A34': return times(12);
    case 'A35': return mul(int(0, 12), int(2, 12));
    case 'A36':
    case 'A39':
    case 'A40':
    case 'A41':
    case 'A42': {
      const a = id === 'A40' || id === 'A41' ? int(100, 999) : twoDigit();
      const b = id === 'A42' ? 11 : id === 'A39' ? int(11, 15) : id === 'A41' ? pick([11, 12, 20, 21]) : int(2, 9);
      const split = b > 9 ? b : a, other = b > 9 ? a : b, unit = Math.floor(split / 10) * 10;
      return mul(a, b, `Split ${split} into ${unit} and ${split - unit}. Multiply each by ${other} and add the results to get ${a * b}.`);
    }
    case 'A37':
    case 'A43': {
      const base = id === 'A43' ? 100 : int(2, 10) * 10;
      const offset = id === 'A43' ? 1 : int(1, 3), factor = id === 'A43' ? int(1, 99) : int(2, 9);
      return mul(factor, base - offset, `Start with ${factor} × ${base} = ${factor * base}. Subtract ${factor} × ${offset} = ${factor * offset}.`);
    }
    case 'A38': return mul(small() * 10, small() * 10);
    case 'A44': {
      const groups = int(2, 8), each = int(1, 8);
      return build(`Share ${groups * each} objects equally among ${groups} groups. How many are in each group?`, each,
        `${groups} groups of ${each} give ${groups * each}.`);
    }
    case 'A45': return pick([
      build(`Is ${small()} ÷ 0 defined?`, 'No', 'No number multiplied by zero can give a nonzero number.', 'choice', ['Yes', 'No']),
      div(0, small()), div(int(0, 12), 1),
    ]);
    case 'A46': return div(int(0, 12), int(1, 12));
    case 'A47': return div(int(0, 999), pick([10, 100, 1000]));
    case 'A48':
    case 'A54': {
      const a = id === 'A48' ? int(11, 39) : int(2, 40), b = id === 'A48' ? int(2, 12) : int(11, 30);
      if (a < 10) return div(a, b);
      const part = Math.floor(a / 10) * 10;
      return div(a, b, `Break ${a * b} into ${part * b} and ${(a - part) * b}. Dividing by ${b} gives ${part} + ${a - part} = ${a}.`);
    }
    case 'A49': {
      const d = int(2, 12), q = int(1, 20), r = int(0, d - 1);
      return { ...build(`Find the quotient and remainder of ${d * q + r} ÷ ${d}.`, `${q}, ${r}`,
        `${q} full groups of ${d} use ${q * d}. That leaves ${r}.`, 'tuple'), fields: ['Quotient', 'Remainder'] };
    }
    case 'A50': return div(int(0, 100), pick([2, 4, 8]));
    case 'A51': {
      const b = pick([25, 50]), a = int(1, 25) * (100 / b);
      return mul(a, b, `Multiply ${a} by 100, then divide by ${100 / b} to get ${a * b}.`);
    }
    case 'A52': return div(int(0, 100), pick([5, 25]));
    case 'A53': {
      const a = int(1, 50) * 2, b = pick([15, 25, 35, 45, 50]);
      return mul(a, b, `Halve ${a} to ${a / 2} and double ${b} to ${2 * b}. The product remains ${a * b}.`);
    }
    case 'A55': {
      const a = int(-20, 20);
      return int(0, 1) ? build(`What is the opposite of ${signed(a)}?`, -a) : compare(a, int(-20, 20));
    }
    case 'A56': return add(int(-50, 50), int(-50, 50));
    case 'A57': return sub(int(-30, 30), int(-30, 30));
    case 'A58': return mul(int(-12, 12), int(-12, 12));
    case 'A59': return div(int(-12, 12), pick([-1, 1]) * int(1, 12));
    case 'A60': {
      const a = small(), b = small(), c = small(), d = small();
      return build(`${a} + ${b * c} ÷ ${b} × ${d}`, a + c * d, `Divide, then multiply from left to right: ${c} × ${d} = ${c * d}. Add ${a}.`);
    }
    case 'A61': {
      const a = small(), b = small(), c = small(), d = small();
      return build(`${a} − (${b} × (${c} − ${d}))`, a - b * (c - d), `Start with the inner difference ${signed(c - d)}. Multiply it by ${b}, then subtract that result from ${a}.`);
    }
    case 'A62': return foundationQuestion(pick(['A11', 'A39', 'A54', 'A60']), seed >>> 3);
    default: return undefined;
  }
}

