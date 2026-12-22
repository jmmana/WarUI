import { SheetError, isSheetError } from './sheet-errors.js';

export type Scalar = number | string | boolean | null | SheetError;
/** A rectangular block of cells, row by row. */
export interface SheetRange {
  readonly rows: number;
  readonly cols: number;
  readonly values: readonly Scalar[];
}
export type SheetArg = Scalar | SheetRange;

export interface FunctionContext {
  readonly now: Date;
}

export interface SheetFunction {
  readonly name: string;
  readonly minArgs: number;
  readonly maxArgs?: number;
  /** Volatile functions are recalculated on every pass. */
  readonly volatile?: boolean;
  readonly summary?: string;
  readonly impl: (
    args: readonly SheetArg[],
    context: FunctionContext,
  ) => Scalar;
}

export interface FunctionRegistry {
  register(fn: SheetFunction): void;
  has(name: string): boolean;
  listFunctions(): string[];
  getFunctionInfo(name: string): Omit<SheetFunction, 'impl'> | undefined;
  call(
    name: string,
    args: readonly SheetArg[],
    context?: FunctionContext,
  ): Scalar;
}

export const isRange = (arg: SheetArg): arg is SheetRange =>
  typeof arg === 'object' && arg !== null && !isSheetError(arg);

/** First value of an argument: the value itself, or the top-left cell of a range. */
export function first(arg: SheetArg | undefined): Scalar {
  return arg === undefined
    ? null
    : isRange(arg)
      ? (arg.values[0] ?? null)
      : arg;
}

/** Creates a registry. With `allow`, only those names (upper case) can be called; others give #NAME?. */
export function createFunctionRegistry(
  options: { allow?: readonly string[] } = {},
): FunctionRegistry {
  const table = new Map<string, SheetFunction>();
  const allow = options.allow
    ? new Set(options.allow.map((n) => n.toUpperCase()))
    : undefined;
  return {
    register(fn) {
      const name = fn.name.toUpperCase();
      if (!/^[A-Z][A-Z0-9._]*$/.test(name))
        throw new Error(`Invalid function name "${fn.name}"`);
      table.set(name, { ...fn, name });
    },
    has: (name) =>
      table.has(name.toUpperCase()) &&
      (!allow || allow.has(name.toUpperCase())),
    listFunctions() {
      return [...table.keys()].filter((n) => !allow || allow.has(n)).sort();
    },
    getFunctionInfo(name) {
      const fn = table.get(name.toUpperCase());
      if (!fn || (allow && !allow.has(fn.name))) return undefined;
      return {
        name: fn.name,
        minArgs: fn.minArgs,
        maxArgs: fn.maxArgs,
        volatile: fn.volatile,
        summary: fn.summary,
      };
    },
    call(name, args, context = { now: new Date() }) {
      const key = name.toUpperCase();
      const fn = table.get(key);
      if (!fn || (allow && !allow.has(key)))
        return new SheetError('#NAME?', name);
      if (
        args.length < fn.minArgs ||
        (fn.maxArgs !== undefined && args.length > fn.maxArgs)
      )
        return new SheetError(
          '#VALUE!',
          `${key} takes ${fn.minArgs}${fn.maxArgs === fn.minArgs ? '' : '-' + String(fn.maxArgs ?? 'many')} arguments`,
        );
      try {
        return fn.impl(args, context);
      } catch (error) {
        return new SheetError(
          '#VALUE!',
          error instanceof Error ? error.message : 'error',
        );
      }
    },
  };
}

/** Number coercion of one value: numbers pass, numeric text converts, booleans are 1/0, blank is 0. */
export function toNumber(value: Scalar): number | SheetError {
  if (isSheetError(value)) return value;
  if (typeof value === 'number') return value;
  if (typeof value === 'boolean') return value ? 1 : 0;
  if (value === null || value === '') return 0;
  const n = Number(value.trim());
  return Number.isNaN(n)
    ? new SheetError('#VALUE!', `"${value}" is not a number`)
    : n;
}

export function toText(value: Scalar): string {
  if (isSheetError(value)) return value.code;
  if (value === null) return '';
  if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
  return String(value);
}

/** Rounding policy: results show 15 significant digits, so 0.1+0.2 displays as 0.3. */
export function formatSheetNumber(n: number): string {
  return String(Number(n.toPrecision(15)));
}

export interface EvaluationEnvironment {
  cell(column: number, row: number): Scalar;
  context?: FunctionContext;
}

type Token = { t: 'num' | 'str' | 'id' | 'op' | 'end'; v: string };

function tokenize(src: string): Token[] {
  const out: Token[] = [];
  const re =
    /\s*(?:(\d+\.?\d*(?:[eE][+-]?\d+)?)|"((?:[^"]|"")*)"|([A-Za-z_][A-Za-z0-9_.]*\$?\d*(?::[A-Za-z]+\d+)?)|(<>|<=|>=|[-+*/^&=<>(),%]))/y;
  let pos = 0;
  while (pos < src.length) {
    re.lastIndex = pos;
    const m = re.exec(src);
    if (!m) {
      if (src.slice(pos).trim() === '') break;
      throw new SheetError(
        '#NAME?',
        `Unexpected "${src.slice(pos).trim()[0]}"`,
      );
    }
    if (m[1] !== undefined) out.push({ t: 'num', v: m[1] });
    else if (m[2] !== undefined)
      out.push({ t: 'str', v: m[2].replaceAll('""', '"') });
    else if (m[3] !== undefined) out.push({ t: 'id', v: m[3] });
    else out.push({ t: 'op', v: m[4]! });
    pos = re.lastIndex;
  }
  out.push({ t: 'end', v: '' });
  return out;
}

const colIndex = (letters: string) =>
  [...letters.toUpperCase()].reduce(
    (n, ch) => n * 26 + ch.charCodeAt(0) - 64,
    0,
  ) - 1;
const REF = /^([A-Za-z]+)(\d+)$/;

/** Spreadsheet comparison: text ignores case, a blank matches the other side, numbers sort before text. */
export function compareScalars(op: string, a: Scalar, b: Scalar): boolean {
  const x = a === null ? (typeof b === 'string' ? '' : 0) : a;
  const y = b === null ? (typeof a === 'string' ? '' : 0) : b;
  const cmp =
    typeof x === 'string' && typeof y === 'string'
      ? x.toLowerCase().localeCompare(y.toLowerCase())
      : typeof x === typeof y
        ? (x as number) - (y as number)
        : typeof x === 'string'
          ? 1
          : -1;
  if (op === '=') return cmp === 0;
  if (op === '<>') return cmp !== 0;
  if (op === '<') return cmp < 0;
  if (op === '>') return cmp > 0;
  return op === '<=' ? cmp <= 0 : cmp >= 0;
}

/** Evaluates a formula (without the leading =) against a registry and a cell lookup. Never throws. */
export function evaluateFormula(
  source: string,
  registry: FunctionRegistry,
  env: EvaluationEnvironment,
): Scalar {
  let tokens: Token[];
  try {
    tokens = tokenize(source);
  } catch (error) {
    return error instanceof SheetError ? error : new SheetError('#NAME?');
  }
  let i = 0;
  const peek = () => tokens[i]!;
  const take = () => tokens[i++]!;
  const isOp = (v: string) => peek().t === 'op' && peek().v === v;
  const fail = (
    code: ConstructorParameters<typeof SheetError>[0],
    detail?: string,
  ): never => {
    throw new SheetError(code, detail);
  };
  const scalar = (arg: SheetArg): Scalar =>
    isRange(arg) ? (arg.values[0] ?? null) : arg;
  const num = (arg: SheetArg): number => {
    const n = toNumber(scalar(arg));
    if (isSheetError(n)) throw n;
    return n;
  };
  const rangeOf = (a: string, b: string): SheetRange => {
    const ma = REF.exec(a);
    const mb = REF.exec(b);
    if (!ma || !mb) return fail('#REF!', `${a}:${b}`);
    const c1 = Math.min(colIndex(ma[1]!), colIndex(mb[1]!));
    const c2 = Math.max(colIndex(ma[1]!), colIndex(mb[1]!));
    const r1 = Math.min(Number(ma[2]), Number(mb[2]));
    const r2 = Math.max(Number(ma[2]), Number(mb[2]));
    const values: Scalar[] = [];
    for (let r = r1; r <= r2; r++)
      for (let c = c1; c <= c2; c++) values.push(env.cell(c, r - 1));
    return { rows: r2 - r1 + 1, cols: c2 - c1 + 1, values };
  };

  function primary(): SheetArg {
    const tok = take();
    if (tok.t === 'num') return Number(tok.v);
    if (tok.t === 'str') return tok.v;
    if (tok.t === 'op' && tok.v === '(') {
      const v = parseCompare();
      if (!isOp(')')) fail('#NAME?', 'Missing )');
      take();
      return v;
    }
    if (tok.t === 'op' && tok.v === '-') return -num(unary());
    if (tok.t === 'op' && tok.v === '+') return num(unary());
    if (tok.t === 'id') {
      const name = tok.v;
      if (isOp('(')) {
        take();
        const args: SheetArg[] = [];
        if (!isOp(')')) {
          do {
            if (isOp(',')) args.push(null);
            else {
              const mark = i;
              try {
                args.push(parseCompare());
              } catch (error) {
                if (!isSheetError(error)) throw error;
                // The argument is an error value: pass it on and skip to the next separator.
                let depth = 0;
                i = mark;
                while (
                  peek().t !== 'end' &&
                  (depth > 0 || !(isOp(',') || isOp(')')))
                ) {
                  if (isOp('(')) depth++;
                  if (isOp(')')) depth--;
                  take();
                }
                args.push(error);
              }
            }
          } while (isOp(',') && take());
        }
        if (!isOp(')')) fail('#NAME?', 'Missing )');
        take();
        const result = registry.call(name, args, env.context);
        if (isSheetError(result)) throw result;
        return result;
      }
      if (/^true$/i.test(name)) return true;
      if (/^false$/i.test(name)) return false;
      if (name.includes(':')) {
        const [a, b] = name.split(':') as [string, string];
        return rangeOf(a, b);
      }
      const m = REF.exec(name);
      if (m) return env.cell(colIndex(m[1]!), Number(m[2]) - 1);
      return fail('#NAME?', name);
    }
    return fail('#NAME?', 'Unexpected end');
  }
  function unary(): SheetArg {
    return primary();
  }
  function power(): SheetArg {
    let left = unary();
    while (isOp('^')) {
      take();
      left = Math.pow(num(left), num(unary()));
    }
    if (isOp('%')) {
      take();
      left = num(left) / 100;
    }
    return left;
  }
  function product(): SheetArg {
    let left = power();
    while (isOp('*') || isOp('/')) {
      const op = take().v;
      const right = num(power());
      if (op === '/' && right === 0) fail('#DIV/0!');
      left = op === '*' ? num(left) * right : num(left) / right;
    }
    return left;
  }
  function sum(): SheetArg {
    let left = product();
    while (isOp('+') || isOp('-')) {
      const op = take().v;
      const right = num(product());
      left = op === '+' ? num(left) + right : num(left) - right;
    }
    return left;
  }
  function concat(): SheetArg {
    let left = sum();
    while (isOp('&')) {
      take();
      left = toText(scalar(left)) + toText(scalar(sum()));
    }
    return left;
  }
  function parseCompare(): SheetArg {
    let left = concat();
    while (['=', '<>', '<', '>', '<=', '>='].some(isOp)) {
      const op = take().v;
      left = compareScalars(op, scalar(left), scalar(concat()));
    }
    return left;
  }

  try {
    const result = parseCompare();
    if (peek().t !== 'end')
      return new SheetError('#NAME?', `Unexpected "${peek().v}"`);
    return scalar(result);
  } catch (error) {
    if (isSheetError(error)) return error;
    throw error;
  }
}
