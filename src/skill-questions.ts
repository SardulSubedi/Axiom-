import { gcd, type AnswerForm, type Question } from './answers';
import { lessonById } from './curriculum';
import { foundationQuestion, seeded, signed } from './foundation-questions';

const fraction = (n: number, d: number) => {
  const factor = Number(gcd(BigInt(n), BigInt(d)));
  return d === factor ? String(n / factor) : `${n / factor}/${d / factor}`;
};
const decimal = (scaled: number, places: number) => {
  const digits = String(Math.abs(scaled)).padStart(places + 1, '0');
  return (scaled < 0 ? '−' : '') + (places ? `${digits.slice(0, -places)}.${digits.slice(-places)}` : digits);
};
const choose = (n: number, k: number) => {
  let result = 1;
  for (let i = 1; i <= k; i++) result = result * (n - i + 1) / i;
  return result;
};
const factorial = (n: number): number => n < 2 ? 1 : n * factorial(n - 1);
const round = (value: number, step: number) => Math.round(value / step) * step;
const powers = ['⁰','¹','²','³','⁴','⁵','⁶','⁷','⁸','⁹'];
const superscript = (n: number) => String(n).split('').map((digit) => powers[Number(digit)]).join('');
const subscripts = '₀₁₂₃₄₅₆₇₈₉';
const logBase = (n: number) => String(n).split('').map((digit) => subscripts[Number(digit)]).join('');
const increment = (n: number) => n < 0 ? ` − ${-n}` : ` + ${n}`;

export function makeSkillQuestion(id: string, seed: number): Question | undefined {
  const core = foundationQuestion(id, seed);
  if (core) return core;
  const int = seeded(seed), pick = <T,>(items: readonly T[]) => items[int(0, items.length - 1)];
  const a = int(2, 9), b = int(2, 9), c = int(1, 6), d = int(2, 6);
  const build = (prompt: string, answer: number | string, method?: string, form: AnswerForm = 'integer', choices?: string[]): Question => ({
    prompt, answer: String(answer), form, choices, explanation: method ?? `${answer}. ${lessonById.get(id)?.explanation ?? ''}`,
    hint: lessonById.get(id)?.explanation,
  });
  const exact = (prompt: string, n: number, denominator: number, method?: string) => build(prompt, fraction(n, denominator), method, 'number');
  const yesNo = (prompt: string, yes: boolean, method?: string) => build(prompt, yes ? 'Yes' : 'No', method, 'choice', ['Yes', 'No']);
  const percent = () => pick([10, 20, 25, 40, 50, 75]);
  const combination = () => {
    const n = int(4, 12), k = int(0, 3);
    return build(`How many unordered groups of ${k} can you choose from ${n} distinct items?`, choose(n, k),
      `There are ${choose(n, k) * factorial(k)} ordered selections. Divide by ${k}! = ${factorial(k)} to count each group once.`);
  };
  const expectation = (fee: number) => {
    const probability = percent(), amount = int(1, 8) * 20;
    return build(`A game pays $${amount} with probability ${probability}% and $0 otherwise.${fee ? ` It costs $${fee} to play. Find the net expected payoff in dollars.` : ' Find the expected payoff in dollars.'}`,
      probability * amount / 100 - fee, `The average gross payoff is $${probability * amount / 100}. Subtract the $${fee} entry cost.`);
  };

  switch (id) {
    case 'R01': {
      const total = int(2, 12), shaded = int(1, total - 1);
      return { ...build(`Write the fraction represented by the shaded parts.`, `${shaded}/${total}`,
        `${shaded} counts the shaded parts. ${total} counts all equal parts in the whole.`, 'fraction'),
        diagram: { kind: 'parts', total, filled: shaded } };
    }
    case 'R02': {
      const denominator = int(2, 8), ticks = int(1, denominator * 2);
      return exact(`Start at 0. Each tick on the number line is 1/${denominator} apart. What value is ${ticks} ticks to the right?`,
        ticks, denominator, `${ticks} steps of 1/${denominator} give ${ticks}/${denominator}.`);
    }
    case 'R03': return build(`Fill the numerator: ${a}/${a + b} = □/${(a + b) * d}`, a * d, `The denominator is multiplied by ${d}. Multiply the numerator by ${d} too.`);
    case 'R04': return build(`Write ${a * d}/${(a + 1) * d} in simplest form.`, `${a}/${a + 1}`, `Divide both by ${d}.`, 'reduced');
    case 'R05': {
      const remainder = int(1, b - 1);
      return build(`Write ${a} ${remainder}/${b} as an improper fraction.`, `${a * b + remainder}/${b}`, `${a} wholes contribute ${a * b} parts. Add ${remainder} more.`, 'fraction');
    }
    case 'R06': {
      const left = `${a}/${a + b}`, right = `${a}/${a + b + c}`;
      return build(`Which fraction is larger?`, left, 'With equal numerators, the smaller denominator gives larger parts.', 'choice', int(0, 1) ? [left, right] : [right, left]);
    }
    case 'R07': {
      const denominator = int(2, 12), x = int(1, denominator), y = int(1, denominator);
      return exact(`${x}/${denominator} + ${y}/${denominator}`, x + y, denominator, `Add the numerators to get ${x + y}. Keep the same denominator.`);
    }
    case 'R08':
    case 'R09': {
      const subtract = id === 'R09', base = pick([2, 3, 4, 5]), m = pick([2, 3, 4]), x = int(1, base), y = int(1, m);
      return exact(`${x}/${base} ${subtract ? '−' : '+'} ${y}/${base * m}`, x * m + (subtract ? -y : y), base * m,
        `Rewrite ${x}/${base} as ${x * m}/${base * m}, then ${subtract ? 'subtract' : 'add'} the numerators.`);
    }
    case 'R10': return exact(`${a}/${a + b} × ${c}/${d + c}`, a * c, (a + b) * (d + c), 'Multiply numerator by numerator and denominator by denominator. Cancel common factors.');
    case 'R11': return exact(`${a}/${a + b} ÷ ${c}/${d + c}`, a * (d + c), (a + b) * c, `Multiply the first fraction by ${d + c}/${c}, the reciprocal of the divisor.`);
    case 'R12': return exact(`${a} 1/${d} − ${c} 1/${d}`, a - c, 1, 'The equal fractional parts cancel. Subtract the whole numbers.');
    case 'R13': {
      const places = int(1, 3), n = int(1, 10 ** places - 1);
      return build(`Write ${decimal(n, places)} as a fraction.`, fraction(n, 10 ** places), `Use ${10 ** places} as the denominator for ${places} decimal places. Then simplify if possible.`, 'fraction');
    }
    case 'R14': {
      const n = int(1, 999), rounded = round(n, 10);
      return build(`Round ${decimal(n, 2)} to the nearest tenth.`, decimal(rounded / 10, 1), 'Use the hundredths digit to decide if the tenths digit rounds up.', 'number');
    }
    case 'R15': {
      const x = int(1, 999), y = int(1, 99), subtract = int(0, 1) === 1;
      return build(`${decimal(x, 2)} ${subtract ? '−' : '+'} ${decimal(y, 2)}`, decimal(x + (subtract ? -y : y), 2), 'Line up the decimal points, then operate on the hundredths.', 'number');
    }
    case 'R16': {
      const n = int(1, 999), shift = int(1, 3), multiply = int(0, 1) === 1;
      return build(`${decimal(n, 3)} ${multiply ? '×' : '÷'} ${10 ** shift}`, decimal(n, 3 + (multiply ? -shift : shift)),
        `Move the decimal point ${shift} place${shift === 1 ? '' : 's'} to the ${multiply ? 'right' : 'left'}.`, 'number');
    }
    case 'R17': return build(`${decimal(a, 1)} × ${decimal(b, 1)}`, decimal(a * b, 2), `${a} tenths times ${b} tenths is ${a * b} hundredths.`, 'number');
    case 'R18': return build(`${decimal(a * b, 1)} ÷ ${decimal(b, 1)}`, a, `Scale both values by 10 to get ${a * b} ÷ ${b} = ${a}.`);
    case 'R19':
    case 'Q03': {
      const denominator = pick([2, 4, 5, 8, 10, 16, 20, 25]), numerator = int(1, denominator - 1), asPercent = id === 'Q03';
      const scaled = numerator * 10000 / denominator;
      return build(`Write ${numerator}/${denominator} as ${asPercent ? 'a percentage (enter the number before %)' : 'a decimal'}.`,
        decimal(scaled, asPercent ? 2 : 4), asPercent ? 'Convert to a decimal and multiply by 100 to express the value out of 100.' : `Divide ${numerator} by ${denominator}. The decimal terminates.`, 'number');
    }
    case 'R20': {
      const n = percent();
      return build(`Write ${n}% as a simplified fraction.`, fraction(n, 100), `${n}% means ${n}/100. Reduce the fraction.`, 'reduced');
    }
    case 'R21':
    case 'R22': {
      const value = 20 * a, rate = id === 'R21' ? percent() : 5 * int(1, 19);
      return exact(`What is ${rate}% of ${value}?`, rate * value, 100, `Find 5% by dividing ${value} by 20, then multiply by ${rate / 5}.`);
    }
    case 'R23': {
      const rate = percent(), whole = 20 * a;
      return build(`${rate * whole / 100} is ${rate}% of what number?`, whole, `Divide the known part by ${rate}, then multiply by 100.`);
    }
    case 'R24':
    case 'Q04': {
      const original = a * 20, rate = percent(), change = original * rate / 100, growth = int(0, 1) === 1;
      return build(`A price changes from $${original} to $${original + (growth ? change : -change)}. With no fees, what is the percentage ${growth ? 'increase' : 'decrease'}?`,
        rate, `The change is $${change}. Divide by the original $${original}, then multiply by 100.`);
    }
    case 'R25':
    case 'Q05': {
      const starting = a * 100, rate = pick([10, 20, 25, 50]), growth = id === 'Q05';
      const first = starting * (100 + rate) / 100, numerator = first * (100 + (growth ? rate : -rate));
      return exact(`Start with $${starting}. It grows ${rate}% and then ${growth ? 'grows' : 'falls'} ${rate}% again. How many dollars is it worth?`,
        numerator, 100, `After the first change it is $${first}. Apply the second ${rate}% to that value.`);
    }
    case 'R26': return build(`Simplify the ratio ${a * d}:${(a + 1) * d}.`, `${a}:${a + 1}`, `Divide both terms by ${d}.`, 'ratio');
    case 'R27': return build(`Divide ${(a + b) * c} in the ratio ${a}:${b}. Enter the first share, then the second.`,
      `${a * c}, ${b * c}`, `There are ${a + b} equal parts, so each is worth ${c}.`, 'tuple');
    case 'R28': return build(`${a} tickets cost $${a * b} at a constant price. How much do ${c} tickets cost in dollars?`, b * c, `Each ticket costs $${b}. Multiply by ${c}.`);
    case 'R29': return build(`${a} equally fast workers take ${b * c} hours. How many hours do ${a * c} take at the same individual rate?`,
      b, `The worker count is multiplied by ${c}, so divide the time by ${c}.`);
    case 'P01':
    case 'P02':
    case 'P03': {
      const base = id === 'P03' ? pick([2, 10]) : id === 'P02' ? int(0, 10) : int(2, 6);
      const exp = id === 'P03' ? int(1, base === 2 ? 16 : 6) : id === 'P02' ? pick([2, 3]) : int(2, 4);
      return build(`${base}${superscript(exp)}`, base ** exp, `Multiply ${exp} copies of ${base} to get ${base ** exp}.`);
    }
    case 'P04': {
      const exp = int(0, Math.min(a, 4));
      return build(`${d}${superscript(a)} ÷ ${d}${superscript(a - exp)}`, d ** exp,
        `Subtract the exponents: ${a} − ${a - exp} = ${exp}. ${d} to that power is ${d ** exp}.`);
    }
    case 'P05': {
      const base = pick([10, 20, 50, 100]), shift = pick([-1, 1]) * int(1, 5);
      return build(`${base + shift}²`, (base + shift) ** 2, `Use base² + 2 × base × offset + offset²: ${base ** 2}${increment(2 * base * shift)} + ${shift ** 2}.`);
    }
    case 'P06': {
      const base = pick([10, 20, 30, 40, 50]);
      return build(`${base - d} × ${base + d}`, base * base - d * d, `The factors are ${d} from ${base}. Their product is ${base}² − ${d}².`);
    }
    case 'P07': {
      const root = int(0, 12), cube = int(0, 1) === 1;
      return build(`${cube ? '∛' : '√'}${root ** (cube ? 3 : 2)}`, root);
    }
    case 'P08': {
      const factor = pick([2, 3, 5, 6, 7, 10, 11, 13, 14, 15]);
      return build(`Simplify √${a * a * factor}. Use √ or sqrt(...).`, `${a}√${factor}`, `Take the square factor ${a * a} outside the radical.`, 'text');
    }
    case 'P09': return build(`Which two consecutive integers enclose √${a * a + int(1, 2 * a)}?`,
      `${a}, ${a + 1}`, `The radicand is between ${a}² and ${a + 1}².`, 'tuple');
    case 'P10':
    case 'P11': {
      const base = pick([2, 3, 5, 10]), exp = int(1, 4);
      const argument = id === 'P10' ? String(base ** exp) : `(${base ** (exp + 1)} ÷ ${base})`;
      return build(`log${logBase(base)}(${argument})`, exp, `${base} to the power of ${exp} gives ${base ** exp}, the argument.`);
    }
    case 'P12': { const q = int(1, 10); return build(`Find the next multiple of ${a} strictly greater than ${a * q + c % a}.`, a * (q + 1)); }
    case 'P13':
    case 'P14':
    case 'P15':
    case 'P16': {
      const divisors = { P13: [2, 5, 10], P14: [3, 9], P15: [4, 6, 8], P16: [11] };
      const denominator = pick(divisors[id]), n = denominator * int(10, 830) + pick([0, 0, 1, 2]) % denominator;
      return yesNo(`Is ${n} divisible by ${denominator}?`, n % denominator === 0);
    }
    case 'P17': {
      const factors = [pick([2, 3, 5, 7]), pick([2, 3, 5]), pick([2, 3])].slice(0, pick([2, 3]));
      if (factors.reduce((product, item) => product * item, 1) > 100) factors.pop();
      const n = factors.reduce((product, item) => product * item, 1);
      return build(`Give the prime factorization of ${n}.`, factors.join('×'), `Each factor is prime and their product is ${n}.`, 'factors');
    }
    case 'P18':
    case 'P19': {
      const scale = id === 'P19' ? Math.min(d, 3) : d;
      const x = a * scale, y = b * scale, common = Number(gcd(BigInt(x), BigInt(y)));
      return build(`Find the ${id === 'P18' ? 'greatest common divisor' : 'least common multiple'} of ${x} and ${y}.`,
        id === 'P18' ? common : x * y / common);
    }
    case 'P20': { const n = a ** c; return build(`Find the nonnegative remainder of ${a}${superscript(c)} when divided by ${d}.`, n % d); }
    case 'N01': {
      const target = a * 100, low = target - c * 2, high = target + d * 2 + 1;
      return build(`Which is closest to ${target}, ${low} or ${high}?`, c * 2 < d * 2 + 1 ? low : high);
    }
    case 'N02':
    case 'N03': {
      const sum = id === 'N02', unit = sum ? 100 : 10, x = a * unit + c, y = b * unit - d;
      return build(`Round both numbers to the nearest ${unit}, then estimate ${x} ${sum ? '+' : '×'} ${y}.`,
        sum ? round(x, unit) + round(y, unit) : round(x, unit) * round(y, unit),
        `Use ${round(x, unit)} and ${round(y, unit)} in the calculation.`);
    }
    case 'N04': {
      const x = a * b * 10, y = b * 10;
      return build(`Estimate ${x + c} ÷ ${y - d} using ${x} and ${y}.`, a, `The compatible numbers give ${x} ÷ ${y} = ${a}.`);
    }
    case 'N05': {
      const n = int(1000, 9999);
      return build(`Round ${n} to two significant figures.`, round(n, 100), 'Keep the first two significant digits. The third digit determines whether to round up.');
    }
    case 'N06': return build(`Find the absolute error when the estimate is ${a * 10 + b} and the actual value is ${a * 10}.`, b);
    case 'N07': {
      const x = a * 10 + c, y = b * 10 + d, ending = (c * d + pick([0, 0, 1, 2])) % 10;
      return yesNo(`Can ${x} × ${y} end in ${ending}?`, c * d % 10 === ending, `The last digit comes from ${c} × ${d} = ${c * d}.`);
    }
    case 'N08': return build(`Convert ${decimal(a * 10 + b, 1)} kilograms to grams.`, (a * 10 + b) * 100, 'Each kilogram is 1,000 grams.');
    case 'N09': return build(`At ${a} pages per minute, how many pages can you read in ${b} minutes?`, a * b);
    case 'N10':
    case 'Q11': return build(`A building has ${a * 10} rooms with an average of ${b} chairs in each. Estimate the number of chairs using these assumptions.`, a * b * 10);
    case 'L01': return build(`Evaluate ${a}x + ${b} when x = ${c}.`, a * c + b);
    case 'L02': return build(`Collect like terms: ${a}x + ${b}x − ${c}x`, `${a + b - c}x`, `Combine coefficients: ${a} + ${b} − ${c} = ${a + b - c}.`, 'text');
    case 'L03': return build(`Solve for x: x − ${a} = ${signed(b - a)}`, b, `Add ${a} to both sides.`);
    case 'L04': return build(`Solve for x: ${a}x + ${c} = ${a * b + c}`, b, `Subtract ${c}, then divide both sides by ${a}.`);
    case 'L05': return build(`Solve for x: ${a + c}x + ${d} = ${a}x + ${b * c + d}`, b, `Subtract ${a}x and ${d} from both sides. Divide what remains by ${c}.`);
    case 'L06': return build(`Solve the inequality −${a}x ≥ ${a * b}. Use <= for ≤ if needed.`, `x≤−${b}`,
      `Divide both sides by −${a} and reverse the inequality.`, 'text');
    case 'L07': return build(`Expand ${a}(x + ${b}).`, `${a}x+${a * b}`, `Multiply both terms by ${a}.`, 'text');
    case 'L08': return build(`Expand (x + ${a})(x + ${b}).`, `x²+${a + b}x+${a * b}`, `The middle terms total ${a + b}x. The constant is ${a * b}.`, 'text');
    case 'L09': return build(`Factor x² + ${a + b}x + ${a * b}.`, `(x+${a})(x+${b})`, `${a} and ${b} add to ${a + b} and multiply to ${a * b}.`, 'text');
    case 'L10': {
      const negative = int(0, 1) === 1, left = -a, right = negative ? -b : b;
      const middle = -(left + right), constant = left * right;
      return build(`Solve x²${middle ? increment(middle) + 'x' : ''}${increment(constant)} = 0. Enter both roots, repeating a double root.`,
        `${left}, ${right}`, `The factors are (x + ${a}) and (x${increment(-right)}). Each root makes one factor zero.`, 'unordered');
    }
    case 'L11': return build(`Find x and y when x + y = ${a + b} and x − y = ${signed(a - b)}. Enter x, then y.`,
      `${a}, ${b}`, `Add the equations to find 2x = ${a * 2}, then substitute to find y.`, 'tuple');
    case 'L12': return build(`The first term is ${a} and each step adds ${b}. What is term ${d}?`, a + (d - 1) * b, `There are ${d - 1} steps after the first term.`);
    case 'L13': { const n = a + b; return build(`Sum the integers from 1 to ${n}.`, n * (n + 1) / 2, `Pair the first and last values. The mean is (1 + ${n}) ÷ 2.`); }
    case 'L14': return build(`The first term is ${a} and each term doubles. What is term ${d}?`, a * 2 ** (d - 1));
    case 'L15': return build(`Find the sum of the first ${d} terms of ${a}, ${2 * a}, ${4 * a}, … with common ratio 2.`, a * (2 ** d - 1));
    case 'L16': return build(`If f(x) = ${a}x − ${b}, find f(${c}).`, a * c - b);
    case 'L17': return build(`Given f(x) = x + ${a} and g(x) = ${b}x, find g(f(${c})).`, (a + c) * b, `Evaluate f first to get ${a + c}, then multiply by ${b}.`);
    case 'L18': return build(`Find the slope through (0, ${a}) and (${d}, ${a - b * d}).`, -b, `The rise is −${b * d} and the run is ${d}. Divide rise by run.`);
    case 'G01': return build(`How many degrees in ${c} quarter turns?`, c * 90, 'A quarter turn is 90 degrees.');
    case 'G02': {
      const total = pick([90, 180]), angle = a * 7;
      return build(`Find the ${total === 90 ? 'complement' : 'supplement'} of ${angle}° in degrees.`, total - angle, `Subtract ${angle} from ${total}.`);
    }
    case 'G03': return build(`In a flat triangle, two angles are ${a * 8}° and ${b * 8}°. Find the third in degrees.`, 180 - (a + b) * 8);
    case 'G04': return build(`Find the perimeter of a rectangle ${a} cm by ${b} cm. Answer in cm.`, 2 * (a + b), `Add both pairs of sides: 2 × (${a} + ${b}).`);
    case 'G05': return { ...exact(`Find the area of a triangle with base ${a} cm and perpendicular height ${b} cm. Answer in cm².`, a * b, 2),
      diagram: { kind: 'triangle', base: a, height: b } };
    case 'G06': return build(`A ${a + 3} by ${b + 3} rectangle has a 2 by ${c % 3 + 1} rectangular corner removed. Find the remaining area.`, (a + 3) * (b + 3) - 2 * (c % 3 + 1));
    case 'G07': {
      const volume = int(0, 1) === 1;
      return build(`A cuboid measures ${a} cm by ${b} cm by ${c} cm. Find its ${volume ? 'volume in cm³' : 'surface area in cm²'}.`,
        volume ? a * b * c : 2 * (a * b + a * c + b * c));
    }
    case 'G08': return build(`Two triangles are similar. The larger is scaled by ${a}/2. A side in the smaller triangle is ${2 * b} cm. Find the corresponding side of the larger triangle in cm.`, a * b);
    case 'G09': return build(`Find the hypotenuse of a right triangle with legs ${3 * c} and ${4 * c}.`, 5 * c, `These are ${c} times the legs of a 3–4–5 triangle.`);
    case 'G10': return build(`Find the midpoint between (${a}, ${b}) and (${a + 2 * c}, ${b - 2 * d}). Enter x, then y.`,
      `${a + c}, ${b - d}`, 'Average the x-coordinates and y-coordinates separately.', 'tuple');
    case 'G11': return build(`Find the distance between (${a}, ${b}) and (${a + 3 * c}, ${b + 4 * c}).`, 5 * c, `The coordinate differences form a 3–4–5 triangle scaled by ${c}.`);
    case 'G12': {
      const numerator = pick([1, 2, 3, 4, 6]), reduced = fraction(numerator, 12).split('/');
      return build(`Convert ${numerator * 15}° to radians. Use π or pi.`, `π/${reduced[1]}`, 'Multiply the angle in degrees by π/180 and reduce.', 'text');
    }
    case 'G13': return exact(`In a right triangle, the opposite leg is ${a} and the adjacent leg is ${b}. Find the tangent of that reference angle.`, a, b);
    case 'G14': {
      const angles = { 0: '0', 30: '1/2', 45: '√2/2', 60: '√3/2', 90: '1' } as const;
      const angle = pick([0, 30, 45, 60, 90] as const);
      return build(`Find the exact sine of ${angle}°.`, angles[angle], undefined, angle === 45 || angle === 60 ? 'text' : 'number');
    }
    case 'G15': {
      const angle = pick([60, 120, 240, 300]);
      return exact(`Find the exact cosine of ${angle}°.`, angle === 60 || angle === 300 ? 1 : -1, 2,
        'The reference angle is 60°. The x-coordinate is positive on the right half of the unit circle and negative on the left.');
    }
    case 'G16': return build(`sin² ${a * 15}° + cos² ${a * 15}°`, 1, 'The squared coordinates on the unit circle sum to 1.');
    case 'S01': return exact(`A fair spinner has ${a + b} equal sections. ${a} are red. What is P(red)?`, a, a + b);
    case 'S02': return exact(`What is P(not A) if P(A) = ${a}/10?`, 10 - a, 10);
    case 'S03': return exact(`Independent events A and B have probabilities 1/${a} and 1/${b}. What is the probability both occur?`, 1, a * b);
    case 'S04': {
      const flips = int(2, 4);
      return exact(`What is the probability of at least one head in ${flips} independent fair coin flips?`,
        2 ** flips - 1, 2 ** flips, 'Subtract the probability of all tails from 1.');
    }
    case 'S05': return exact(`P(A) = ${a + c}/30, P(B) = ${b + c}/30, and P(both) = ${c}/30. What is P(A or B, including both)?`, a + b + c, 30);
    case 'S06': return exact(`Of ${a + b + c} learners, ${a + b} study piano and ${a} of the piano learners also study guitar. What is the probability a piano learner studies guitar?`, a, a + b);
    case 'S07': return exact(`Draw 2 balls without replacement from a bag of ${a} red balls and ${b} blue balls. What is the probability both are red?`, a * (a - 1), (a + b) * (a + b - 1));
    case 'S08': return exact(`Of positive results, ${a} have the trait and ${b} do not. What is the probability a positive result has the trait?`, a, a + b);
    case 'S09': return build(`How many outfits can you make with one of ${a} shirts and one of ${b} hats? Any pairing is allowed.`, a * b);
    case 'S10': { const n = int(0, 7); return build(`${n}!`, factorial(n), n < 2 ? '0! and 1! both equal 1.' : `Multiply the integers from 1 to ${n}.`); }
    case 'S11': return combination();
    case 'S12': {
      const n = int(2, 5), heads = int(0, n);
      return exact(`What is the probability of exactly ${heads} heads in ${n} independent flips of a fair coin?`, choose(n, heads), 2 ** n,
        `There are ${choose(n, heads)} valid head placements out of ${2 ** n} equally likely sequences.`);
    }
    case 'S13':
    case 'Q06': return expectation(0);
    case 'S14': return expectation(c);
    case 'S15': return exact(`Find the arithmetic mean of ${a}, ${b}, and ${c}.`, a + b + c, 3);
    case 'S16': {
      const values = [a, b, c, d].sort((x, y) => x - y);
      return build(`Find the range of ${b}, ${d}, ${a}, ${c}.`, values[3] - values[0], `Subtract the smallest (${values[0]}) from the largest (${values[3]}).`);
    }
    case 'S17': return build(`Find the population variance of ${a - b} and ${a + b}.`, b * b, `The mean is ${a}. Both squared deviations are ${b * b}.`);
    case 'S18':
    case 'Q10': {
      const left = `{${a - c}, ${a}, ${a + c}}`, right = `{${a - c - d}, ${a}, ${a + c + d}}`;
      return build('Which set has more spread around its mean?', right, 'The two means are equal. The outer values of the wider set are farther from the mean.', 'choice', int(0, 1) ? [left, right] : [right, left]);
    }
    case 'X01': return build(`Choose the negation of “Every integer in the set is greater than ${a}.”`, `At least one is ≤ ${a}.`, 'One counterexample is enough to make “every” false.', 'choice',
      [`No integer is greater than ${a}.`, `At least one is ≤ ${a}.`, `Every integer is ≥ ${a}.`]);
    case 'X02': {
      const left = int(0, 1) === 1, right = int(0, 1) === 1, op = pick(['AND', 'OR', 'IMPLIES']);
      const answer = op === 'AND' ? left && right : op === 'OR' ? left || right : !left || right;
      return build(`${left ? 'True' : 'False'} ${op} ${right ? 'true' : 'false'}`, answer ? 'True' : 'False', undefined, 'choice', ['True', 'False']);
    }
    case 'X03': {
      const divisor = 2 * a, converse = int(0, 1) === 1;
      return yesNo(converse ? `Over the integers, is being even sufficient for divisibility by ${divisor}?`
        : `Over the integers, is divisibility by ${divisor} sufficient for being even?`, !converse);
    }
    case 'X04': {
      const values = [a, b, c, d, a];
      return build(`How many distinct elements are in {${values.join(', ')}}?`, new Set(values).size,
        'A set counts each distinct element once, even if it is written twice.');
    }
    case 'X05': return build(`Sets have ${a + c} and ${b + c} elements, with ${c} in both. How many are in their union?`, a + b + c, `Subtract the ${c} duplicate counts once.`);
    case 'X06': return build(a % 2 ? 'Give a counterexample to “every even integer is a multiple of 4.”' : 'Find an even integer that disproves “divisible by 2 implies divisible by 4.”',
      4 * a + 2, 'Every even integer that leaves a remainder of 2 when divided by 4 is a counterexample.', 'counterexample');
    case 'X07': return build(`How many edges are in a complete simple graph with ${d} vertices?`, d * (d - 1) / 2, 'Each edge joins a unique unordered pair of vertices.');
    case 'X08': return build(`Find the dot product of (${a}, ${b}) and (${c}, ${d}).`, a * c + b * d, `Multiply corresponding entries and add: ${a * c} + ${b * d}.`);
    case 'X09': return build(`Multiply the matrix [[${a}, 1], [0, ${d}]] by the column vector (${b}, ${c}). Enter the top entry, then the bottom.`,
      `${a * b + c}, ${d * c}`, 'Take the dot product of each row with the column.', 'tuple');
    case 'X10': {
      const v = [a, b, c, d].map((n) => n % 6 * pick([-1, 1]));
      return build(`Find the determinant of [[${v[0]}, ${v[1]}], [${v[2]}, ${v[3]}]].`, v[0] * v[3] - v[1] * v[2], 'Subtract the off-diagonal product from the main diagonal product.');
    }
    case 'X11': return build(`Find the limit of ${a}x + ${b} as x approaches ${c}.`, a * c + b, 'A linear expression is continuous, so substitute the approach value.');
    case 'X12': return build(`Find the limit of (x² − ${a * a})/(x − ${a}) as x approaches ${a}.`, 2 * a, `For x ≠ ${a}, cancel the common factor to get x + ${a}.`);
    case 'X13': return build(`Find the derivative of f(x) = ${a}x − ${b}.`, a, 'The derivative of a linear function is its constant slope.');
    case 'X14': return build(`Evaluate the derivative of ${a}x² + ${b} at x = ${c}.`, 2 * a * c, `The derivative is ${2 * a}x. Substitute ${c}.`);
    case 'X15': return build(`Evaluate the derivative of x(x + ${a}) at x = ${b}.`, 2 * b + a, `Expand to x² + ${a}x. Differentiate to 2x + ${a}, then substitute.`);
    case 'X16': return build(`Give the general antiderivative of ${3 * a}x². Include + C.`, `${a}x³+C`, 'Raise the exponent by one and divide by the new exponent. Include the arbitrary constant.', 'text');
    case 'X17': return build(`Evaluate the definite integral of ${a} from x = 0 to x = ${b}.`, a * b, `An antiderivative is ${a}x. Evaluate at the upper bound and subtract the lower value.`);
    case 'X18': {
      const step = c + 1, target = a * step + pick([0, 1]);
      return yesNo(`Start at 0. Each move adds exactly ${step}. Can you reach ${target}?`, target % step === 0,
        `The total must be a multiple of ${step} after every move.`);
    }
    case 'Q01': return foundationQuestion(pick(['A08', 'A17', 'A35', 'A46']), seed >>> 4);
    case 'Q02': return makeSkillQuestion(pick(['A39', 'A54', 'P06']), seed >>> 4);
    case 'Q07': return build(`The bid is ${a * 5} and the ask is ${a * 5 + b}. What is the spread?`, b, 'Subtract the bid from the ask.');
    case 'Q08': return exact(`A payoff of $${a * 20} has posterior probability 1/${d} and otherwise pays zero. Find its expected value in dollars.`, a * 20, d, 'Multiply the payoff by its updated probability.');
    case 'Q09': return makeSkillQuestion(pick(['S11', 'S12']), seed >>> 4);
    case 'Q12': return makeSkillQuestion(pick(['Q01', 'Q02', 'Q03', 'Q06', 'Q09', 'Q11']), seed >>> 4);
    default: return undefined;
  }
}

export function practiceForSkill(id: string, seed: number, count: number): Question[] {
  const bank = new Map<string, Question>();
  for (let i = 0; i < count * 30 && bank.size < count; i++) {
    const question = makeSkillQuestion(id, (seed + Math.imul(i, 0x9e3779b9)) >>> 0);
    if (question) bank.set(JSON.stringify([question.prompt, question.dots, question.diagram, question.choices?.slice().sort()]), question);
  }
  return Array.from(bank.values());
}
