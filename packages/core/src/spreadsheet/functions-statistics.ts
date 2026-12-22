/** Maths and statistics beyond the shared set. */
import { SheetError } from '../grid/sheet-errors.js';
import {
  isRange,
  type FunctionRegistry,
  type Scalar,
  type SheetArg,
} from '../grid/sheet-functions.js';
import { matchesCriteria, numbersOf } from '../grid/sheet-math-functions.js';
import {
  cellsOf,
  definer,
  finiteResult,
  numberArg,
} from './function-arguments.js';

const total = (values: readonly number[]) => values.reduce((a, b) => a + b, 0);

function rounded(args: readonly SheetArg[], how: (n: number) => number) {
  const factor =
    10 ** Math.trunc(args[1] === undefined ? 0 : numberArg(args[1]));
  const n = numberArg(args[0]);
  const scaled = Number((Math.abs(n) * factor).toPrecision(15));
  return finiteResult((Math.sign(n) * how(scaled)) / factor || 0);
}

/** CEILING and FLOOR: round to a multiple. */
function multiple(args: readonly SheetArg[], how: (n: number) => number) {
  const n = numberArg(args[0]);
  const step = args[1] === undefined ? 1 : numberArg(args[1]);
  if (step === 0) return 0;
  return finiteResult(Number((how(n / step) * step).toPrecision(15)));
}

/** Positions that satisfy every (range, criteria) pair. */
function matching(pairs: readonly SheetArg[]): number[] {
  if (pairs.length % 2) throw new SheetError('#VALUE!');
  const size = cellsOf(pairs[0]).length;
  const out: number[] = [];
  for (let i = 0; i < size; i++) {
    let ok = true;
    for (let p = 0; ok && p < pairs.length; p += 2)
      ok = matchesCriteria(
        cellsOf(pairs[p])[i] ?? null,
        cellsOf(pairs[p + 1])[0] ?? null,
      );
    if (ok) out.push(i);
  }
  return out;
}

const pick = (values: SheetArg | undefined, at: readonly number[]) => {
  const cells = cellsOf(values);
  return at
    .map((i) => cells[i])
    .filter((v): v is number => typeof v === 'number');
};

const mean = (values: readonly number[]): Scalar =>
  values.length ? total(values) / values.length : new SheetError('#DIV/0!');

function variance(args: readonly SheetArg[]): number {
  const n = numbersOf(args);
  if (n.length < 2) throw new SheetError('#DIV/0!');
  const m = total(n) / n.length;
  return total(n.map((x) => (x - m) ** 2)) / (n.length - 1);
}

function registerConditional(registry: FunctionRegistry): void {
  const reg = definer(registry);
  reg('SUMIFS', 3, undefined, ([sum, ...pairs]) =>
    total(pick(sum, matching(pairs))),
  );
  reg('COUNTIFS', 2, undefined, (pairs) => matching(pairs).length);
  reg('AVERAGEIFS', 3, undefined, ([values, ...pairs]) =>
    mean(pick(values, matching(pairs))),
  );
  reg('AVERAGEIF', 2, 3, ([range, criteria, values]) =>
    mean(pick(values ?? range, matching([range!, criteria!]))),
  );
  reg(
    'MAXIFS',
    3,
    undefined,
    ([values, ...pairs]) =>
      pick(values, matching(pairs)).reduce(
        (a, b) => Math.max(a, b),
        -Infinity,
      ) || 0,
  );
  reg('MINIFS', 3, undefined, ([values, ...pairs]) => {
    const found = pick(values, matching(pairs));
    return found.length ? found.reduce((a, b) => Math.min(a, b)) : 0;
  });
}

function registerOrdering(registry: FunctionRegistry): void {
  const reg = definer(registry);
  const sorted = (args: readonly SheetArg[]) =>
    numbersOf(args).sort((a, b) => a - b);
  const nth = (values: number[], k: number): Scalar =>
    values[Math.trunc(k) - 1] ?? new SheetError('#NUM!');
  reg('MEDIAN', 1, undefined, (args) => {
    const n = sorted(args);
    if (!n.length) return new SheetError('#NUM!');
    const half = n.length >> 1;
    return n.length % 2 ? n[half]! : (n[half - 1]! + n[half]!) / 2;
  });
  reg('MODE', 1, undefined, (args) => {
    const seen = new Map<number, number>();
    let best: number | undefined;
    for (const n of numbersOf(args)) {
      const count = (seen.get(n) ?? 0) + 1;
      seen.set(n, count);
      if (count > 1 && count > (seen.get(best!) ?? 0)) best = n;
    }
    return best ?? new SheetError('#N/A');
  });
  reg('SMALL', 2, 2, ([range, k]) => nth(sorted([range!]), numberArg(k)));
  reg('LARGE', 2, 2, ([range, k]) =>
    nth(sorted([range!]).reverse(), numberArg(k)),
  );
  reg('RANK', 2, 3, ([value, range, order]) => {
    const n = sorted([range!]);
    if (order === undefined || numberArg(order) === 0) n.reverse();
    const at = n.indexOf(numberArg(value));
    return at < 0 ? new SheetError('#N/A') : at + 1;
  });
  reg('VAR', 1, undefined, (args) => variance(args));
  reg('STDEV', 1, undefined, (args) => Math.sqrt(variance(args)));
}

function registerMaths(registry: FunctionRegistry): void {
  const reg = definer(registry);
  reg('ROUNDUP', 1, 2, (args) => rounded(args, Math.ceil));
  reg('ROUNDDOWN', 1, 2, (args) => rounded(args, Math.floor));
  reg('TRUNC', 1, 2, (args) => rounded(args, Math.floor));
  reg('INT', 1, 1, ([a]) => Math.floor(numberArg(a)));
  reg('CEILING', 1, 2, (args) => multiple(args, Math.ceil));
  reg('FLOOR', 1, 2, (args) => multiple(args, Math.floor));
  reg('SIGN', 1, 1, ([a]) => Math.sign(numberArg(a)));
  reg('EXP', 1, 1, ([a]) => finiteResult(Math.exp(numberArg(a))));
  reg('LN', 1, 1, ([a]) => finiteResult(Math.log(numberArg(a))));
  reg('LOG10', 1, 1, ([a]) => finiteResult(Math.log10(numberArg(a))));
  reg('LOG', 1, 2, ([a, base]) =>
    finiteResult(
      Math.log(numberArg(a)) /
        Math.log(base === undefined ? 10 : numberArg(base)),
    ),
  );
  reg('PI', 0, 0, () => Math.PI);
  reg('PRODUCT', 1, undefined, (args) =>
    finiteResult(numbersOf(args).reduce((a, b) => a * b, 1)),
  );
  reg('SUMPRODUCT', 1, undefined, (args) => {
    const size = cellsOf(args[0]).length;
    if (args.some((a) => !isRange(a) || a.values.length !== size))
      return new SheetError('#VALUE!');
    let sum = 0;
    for (let i = 0; i < size; i++)
      sum += args.reduce<number>((product, a) => {
        const v = cellsOf(a)[i];
        return product * (typeof v === 'number' ? v : 0);
      }, 1);
    return finiteResult(sum);
  });
}

/** Registers the added maths and statistics functions. */
export function registerStatisticsFunctions(registry: FunctionRegistry): void {
  registerMaths(registry);
  registerOrdering(registry);
  registerConditional(registry);
}
