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

const text = (arg: SheetArg | undefined): string => toText(first(arg));
const count = (arg: SheetArg | undefined): number => {
  const n = toNumber(first(arg));
  if (isSheetError(n)) throw n;
  return Math.trunc(n);
};
const truthy = (arg: SheetArg | undefined): boolean => {
  const v = first(arg);
  if (isSheetError(v)) throw v;
  if (typeof v === 'string') {
    if (/^true$/i.test(v)) return true;
    if (/^false$/i.test(v)) return false;
    throw new SheetError('#VALUE!', `"${v}" is not a logical value`);
  }
  return typeof v === 'number' ? v !== 0 : Boolean(v);
};

/** Registers IF, AND, OR, NOT, IFERROR, ISBLANK, CONCAT, LEFT, RIGHT, MID, LEN, UPPER, LOWER and TRIM. */
export function registerLogicTextFunctions(registry: FunctionRegistry): void {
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
  const pick = (arg: SheetArg | undefined): Scalar => first(arg);
  const flat = (args: readonly SheetArg[]) =>
    args.flatMap((a) => (isRange(a) ? [...a.values] : [a]));
  reg(
    'IF',
    2,
    3,
    'Returns the second argument when the condition is true, otherwise the third (FALSE by default).',
    ([c, a, b]) => (truthy(c) ? pick(a) : b === undefined ? false : pick(b)),
  );
  reg('AND', 1, undefined, 'True when every argument is true.', (a) =>
    flat(a).every((v) => truthy(v)),
  );
  reg('OR', 1, undefined, 'True when any argument is true.', (a) =>
    flat(a).some((v) => truthy(v)),
  );
  reg('NOT', 1, 1, 'Inverts a logical value.', ([a]) => !truthy(a));
  reg(
    'IFERROR',
    2,
    2,
    'Returns the fallback when the first argument is an error.',
    ([a, b]) => (isSheetError(pick(a)) ? pick(b) : pick(a)),
  );
  reg('ISBLANK', 1, 1, 'True for an empty cell.', ([a]) => pick(a) === null);
  reg('CONCAT', 1, undefined, 'Joins text.', (a) =>
    flat(a)
      .map((v) => toText(v))
      .join(''),
  );
  reg('LEFT', 1, 2, 'First characters.', ([s, n]) =>
    [...text(s)].slice(0, n === undefined ? 1 : count(n)).join(''),
  );
  reg('RIGHT', 1, 2, 'Last characters.', ([s, n]) => {
    const chars = [...text(s)];
    const k = n === undefined ? 1 : count(n);
    return k <= 0 ? '' : chars.slice(-k).join('');
  });
  reg('MID', 3, 3, 'Characters from a 1-based position.', ([s, start, n]) => {
    if (count(start) < 1 || count(n) < 0) return new SheetError('#VALUE!');
    return [...text(s)]
      .slice(count(start) - 1, count(start) - 1 + count(n))
      .join('');
  });
  reg('LEN', 1, 1, 'Number of characters.', ([s]) => [...text(s)].length);
  reg('UPPER', 1, 1, 'Upper case.', ([s]) => text(s).toUpperCase());
  reg('LOWER', 1, 1, 'Lower case.', ([s]) => text(s).toLowerCase());
  reg('TRIM', 1, 1, 'Removes outer spaces and collapses inner runs.', ([s]) =>
    text(s).trim().replace(/ +/g, ' '),
  );
}
