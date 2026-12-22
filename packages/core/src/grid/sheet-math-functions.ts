import { SheetError, isSheetError } from './sheet-errors.js';
import {
  first,
  isRange,
  toNumber,
  toText,
  type FunctionRegistry,
  type Scalar,
  type SheetArg,
} from './sheet-functions.js';

/** Numbers of a call: ranges contribute only real numbers (text, booleans and blanks are skipped); direct arguments are coerced. */
export function numbersOf(args: readonly SheetArg[]): number[] {
  const out: number[] = [];
  for (const arg of args) {
    if (isRange(arg)) {
      for (const v of arg.values) {
        if (isSheetError(v)) throw v;
        if (typeof v === 'number') out.push(v);
      }
    } else {
      const n = toNumber(arg);
      if (isSheetError(n)) throw n;
      out.push(n);
    }
  }
  return out;
}

const cellsOf = (arg: SheetArg): Scalar[] =>
  isRange(arg) ? [...arg.values] : [arg];

/** Criteria such as 5, ">10", "<>x", "a*" (wildcards * and ?). */
export function matchesCriteria(value: Scalar, criteria: Scalar): boolean {
  const text = toText(criteria);
  const m = /^(<=|>=|<>|<|>|=)?(.*)$/s.exec(text)!;
  const op = m[1] ?? '=';
  const operand = m[2]!;
  const numeric = operand.trim() !== '' && !Number.isNaN(Number(operand));
  if (numeric && typeof value === 'number') {
    const n = Number(operand);
    return op === '='
      ? value === n
      : op === '<>'
        ? value !== n
        : op === '<'
          ? value < n
          : op === '>'
            ? value > n
            : op === '<='
              ? value <= n
              : value >= n;
  }
  if (numeric && op !== '=' && op !== '<>') return false;
  const re = new RegExp(
    '^' +
      operand
        .replace(/[.+^${}()|[\]\\]/g, '\\$&')
        .replace(/\*/g, '.*')
        .replace(/\?/g, '.') +
      '$',
    'i',
  );
  const hit = value !== null && re.test(toText(value));
  return op === '<>' ? !hit : op === '=' ? hit : false;
}

/** Registers SUM, AVERAGE, MIN, MAX, COUNT, COUNTA, ROUND, ABS, MOD, POWER, SQRT, SUMIF and COUNTIF. */
/** The smallest or largest number without spreading it, 0 when there are none. */
const extreme = (values: number[], pick: (a: number, b: number) => number) =>
  values.length ? values.reduce((a, b) => pick(a, b)) : 0;

export function registerMathFunctions(registry: FunctionRegistry): void {
  const reg = (
    name: string,
    minArgs: number,
    maxArgs: number | undefined,
    summary: string,
    impl: (args: readonly SheetArg[]) => Scalar,
  ) =>
    registry.register({
      name,
      minArgs,
      maxArgs,
      summary,
      impl: (args) => impl(args),
    });
  const one = (arg: SheetArg | undefined) => {
    const n = toNumber(first(arg));
    if (isSheetError(n)) throw n;
    return n;
  };
  reg(
    'SUM',
    1,
    undefined,
    'Adds numbers; text and blanks in ranges are ignored.',
    (a) => numbersOf(a).reduce((x, y) => x + y, 0),
  );
  reg(
    'AVERAGE',
    1,
    undefined,
    'Mean of the numbers; #DIV/0! when there are none.',
    (a) => {
      const n = numbersOf(a);
      return n.length
        ? n.reduce((x, y) => x + y, 0) / n.length
        : new SheetError('#DIV/0!');
    },
  );
  reg('MIN', 1, undefined, 'Smallest number, 0 when there are none.', (a) =>
    extreme(numbersOf(a), Math.min),
  );
  reg('MAX', 1, undefined, 'Largest number, 0 when there are none.', (a) =>
    extreme(numbersOf(a), Math.max),
  );
  reg(
    'COUNT',
    1,
    undefined,
    'Counts numbers.',
    (a) =>
      a
        .flatMap((x) => (isRange(x) ? [...x.values] : [x]))
        .filter((v) => typeof v === 'number').length,
  );
  reg(
    'COUNTA',
    1,
    undefined,
    'Counts non-blank cells.',
    (a) =>
      a
        .flatMap((x) => (isRange(x) ? [...x.values] : [x]))
        .filter((v) => v !== null && v !== '').length,
  );
  reg(
    'ROUND',
    2,
    2,
    'Rounds to a number of digits; negative digits round left of the point.',
    ([v, d]) => {
      const f = Math.pow(10, Math.trunc(one(d)));
      const n = one(v);
      return (
        Math.sign(n) *
          (Math.round(Math.abs(n) * f + Number.EPSILON * Math.abs(n) * f) /
            f) || 0
      );
    },
  );
  reg('ABS', 1, 1, 'Absolute value.', ([v]) => Math.abs(one(v)));
  reg('MOD', 2, 2, 'Remainder with the sign of the divisor.', ([a, b]) => {
    const d = one(b);
    return d === 0
      ? new SheetError('#DIV/0!')
      : one(a) - d * Math.floor(one(a) / d);
  });
  reg('POWER', 2, 2, 'Raises to a power.', ([a, b]) => {
    const r = Math.pow(one(a), one(b));
    return Number.isFinite(r) ? r : new SheetError('#NUM!');
  });
  reg('SQRT', 1, 1, 'Square root; #NUM! for negatives.', ([a]) =>
    one(a) < 0 ? new SheetError('#NUM!') : Math.sqrt(one(a)),
  );
  reg(
    'COUNTIF',
    2,
    2,
    'Counts cells that match the criteria.',
    ([range, criteria]) =>
      cellsOf(range!).filter((v) => matchesCriteria(v, criteria as Scalar))
        .length,
  );
  reg(
    'SUMIF',
    2,
    3,
    'Adds cells whose range matches the criteria.',
    ([range, criteria, sumRange]) => {
      const test = cellsOf(range!);
      const sums = cellsOf(sumRange ?? range!);
      return test.reduce<number>(
        (total, v, i) =>
          matchesCriteria(v, criteria as Scalar) && typeof sums[i] === 'number'
            ? total + sums[i]
            : total,
        0,
      );
    },
  );
}
