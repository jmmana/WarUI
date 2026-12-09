import { SheetError, isSheetError } from './sheet-errors.js';
import {
  first,
  isRange,
  toNumber,
  type FunctionRegistry,
  type Scalar,
  type SheetArg,
} from './sheet-functions.js';

const table = (arg: SheetArg | undefined) => {
  if (!arg || !isRange(arg))
    throw new SheetError('#VALUE!', 'A range is required');
  return arg;
};
const idx = (arg: SheetArg | undefined) => {
  const v = first(arg);
  const n = toNumber(v);
  if (isSheetError(n)) throw n;
  return Math.trunc(n);
};
const key = (v: Scalar) => (typeof v === 'string' ? v.toLowerCase() : v);
const scalarOf = (arg: SheetArg | undefined): Scalar => first(arg);

/** Registers MATCH, INDEX, VLOOKUP, HLOOKUP and CHOOSE. */
export function registerLookupFunctions(registry: FunctionRegistry): void {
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
  const find = (
    needle: Scalar,
    values: readonly Scalar[],
    exact: boolean,
  ): number => {
    if (exact)
      return values.findIndex((v) => v !== null && key(v) === key(needle));
    let best = -1;
    for (let i = 0; i < values.length; i++) {
      const v = values[i]!;
      if (v !== null && typeof v === typeof needle && key(v)! <= key(needle)!)
        best = i;
    }
    return best;
  };
  reg(
    'MATCH',
    2,
    3,
    'Position of a value in a one-dimensional range. Type 0 is exact, 1 (default) is the largest value not above it in sorted data.',
    ([v, r, t]) => {
      const pos = find(
        scalarOf(v),
        table(r).values,
        t !== undefined && idx(t) === 0,
      );
      return pos < 0 ? new SheetError('#N/A') : pos + 1;
    },
  );
  reg(
    'INDEX',
    2,
    3,
    'Value at a row (and column) of a range.',
    ([r, row, col]) => {
      const t = table(r);
      const i = idx(row);
      const j = col === undefined ? 1 : idx(col);
      if (i < 1 || j < 1 || i > t.rows || j > t.cols)
        return new SheetError('#REF!');
      return t.values[(i - 1) * t.cols + (j - 1)] ?? null;
    },
  );
  reg(
    'VLOOKUP',
    3,
    4,
    'Looks a value up in the first column and returns another column. The last argument FALSE means exact match.',
    ([v, r, c, approx]) => {
      const t = table(r);
      const col = idx(c);
      if (col < 1 || col > t.cols) return new SheetError('#REF!');
      const firstColumn = Array.from(
        { length: t.rows },
        (_, i) => t.values[i * t.cols]!,
      );
      const exact = approx !== undefined && scalarOf(approx) === false;
      const pos = find(scalarOf(v), firstColumn, exact);
      return pos < 0
        ? new SheetError('#N/A')
        : (t.values[pos * t.cols + col - 1] ?? null);
    },
  );
  reg(
    'HLOOKUP',
    3,
    4,
    'Looks a value up in the first row and returns another row.',
    ([v, r, c, approx]) => {
      const t = table(r);
      const row = idx(c);
      if (row < 1 || row > t.rows) return new SheetError('#REF!');
      const exact = approx !== undefined && scalarOf(approx) === false;
      const pos = find(scalarOf(v), t.values.slice(0, t.cols), exact);
      return pos < 0
        ? new SheetError('#N/A')
        : (t.values[(row - 1) * t.cols + pos] ?? null);
    },
  );
  reg(
    'CHOOSE',
    2,
    undefined,
    'Picks an argument by 1-based index.',
    ([i, ...rest]) => {
      const n = idx(i);
      return n < 1 || n > rest.length
        ? new SheetError('#VALUE!')
        : scalarOf(rest[n - 1]);
    },
  );
}
