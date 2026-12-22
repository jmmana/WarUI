/** Logic, type checks, XLOOKUP and time parts. */
import { SheetError, isSheetError } from '../grid/sheet-errors.js';
import {
  first,
  type FunctionRegistry,
  type Scalar,
} from '../grid/sheet-functions.js';
import { cellsOf, definer, numberArg } from './function-arguments.js';

const same = (a: Scalar, b: Scalar): boolean =>
  typeof a === 'string' && typeof b === 'string'
    ? a.toLowerCase() === b.toLowerCase()
    : a === b;

/** Registers IFS, IFNA, XOR, ISNUMBER, ISTEXT, ISERROR, XLOOKUP, HOUR, MINUTE and SECOND. */
export function registerInfoFunctions(registry: FunctionRegistry): void {
  const reg = definer(registry);
  reg('IFS', 2, undefined, (args) => {
    for (let i = 0; i + 1 < args.length; i += 2) {
      const condition = first(args[i]);
      if (isSheetError(condition)) return condition;
      if (numberArg(condition)) return first(args[i + 1]);
    }
    return new SheetError('#N/A');
  });
  reg('IFNA', 2, 2, ([value, other]) => {
    const v = first(value);
    return isSheetError(v) && v.code === '#N/A' ? first(other) : v;
  });
  reg(
    'XOR',
    1,
    undefined,
    (args) =>
      args.flatMap((a) => cellsOf(a)).filter((v) => numberArg(v) !== 0).length %
        2 ===
      1,
  );
  reg('ISNUMBER', 1, 1, ([a]) => typeof first(a) === 'number');
  reg('ISTEXT', 1, 1, ([a]) => typeof first(a) === 'string');
  reg('ISERROR', 1, 1, ([a]) => isSheetError(first(a)));
  reg('XLOOKUP', 3, 4, ([value, keys, results, missing]) => {
    const at = cellsOf(keys).findIndex((k) => same(k, first(value)));
    if (at >= 0) return cellsOf(results)[at] ?? null;
    return missing === undefined ? new SheetError('#N/A') : first(missing);
  });
  const seconds = (n: number) => Math.round((n - Math.floor(n)) * 86_400);
  reg('HOUR', 1, 1, ([a]) => Math.floor(seconds(numberArg(a)) / 3600) % 24);
  reg('MINUTE', 1, 1, ([a]) => Math.floor(seconds(numberArg(a)) / 60) % 60);
  reg('SECOND', 1, 1, ([a]) => seconds(numberArg(a)) % 60);
}
