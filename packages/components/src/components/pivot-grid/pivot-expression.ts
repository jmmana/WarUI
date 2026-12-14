/**
 * The safe expression language of calculated fields and items.
 * A hand written parser and tree walker: no dynamic code evaluation of any kind.
 */

export interface PivotExprRange {
  start: number;
  end: number;
}
export interface PivotExprDiagnostic {
  code: string;
  message: string;
  range: PivotExprRange;
}
export interface PivotExprLimits {
  maxLength?: number;
  maxDepth?: number;
  maxEvaluationSteps?: number;
}
export interface PivotExprFunctionSignature {
  /** Minimum and maximum argument count. */
  arity: [min: number, max: number];
  returns?: 'number' | 'string' | 'boolean' | 'date' | 'any';
}
export type PivotExprFunction = (...args: unknown[]) => unknown;

export type PivotExprNode =
  | { type: 'num'; value: number; range: PivotExprRange }
  | { type: 'str'; value: string; range: PivotExprRange }
  | { type: 'bool'; value: boolean; range: PivotExprRange }
  | { type: 'ref'; name: string; range: PivotExprRange }
  | { type: 'unary'; op: string; arg: PivotExprNode; range: PivotExprRange }
  | {
      type: 'bin';
      op: string;
      left: PivotExprNode;
      right: PivotExprNode;
      range: PivotExprRange;
    }
  | {
      type: 'call';
      name: string;
      args: PivotExprNode[];
      range: PivotExprRange;
    };

export class PivotExprError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly range: PivotExprRange,
  ) {
    super(message);
  }
}

const DEFAULT_LIMITS = {
  maxLength: 2000,
  maxDepth: 40,
  maxEvaluationSteps: 20000,
};

interface Token {
  kind: 'num' | 'str' | 'ref' | 'id' | 'op' | 'eof';
  text: string;
  start: number;
  end: number;
}

function tokenize(src: string): Token[] {
  const out: Token[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src.charAt(i);
    if (/\s/.test(c)) {
      i += 1;
      continue;
    }
    const start = i;
    if (/[0-9.]/.test(c)) {
      while (i < src.length && /[0-9.eE]/.test(src.charAt(i))) {
        if (/[eE]/.test(src.charAt(i)) && /[+-]/.test(src.charAt(i + 1)))
          i += 1;
        i += 1;
      }
      out.push({ kind: 'num', text: src.slice(start, i), start, end: i });
    } else if (c === '"' || c === "'") {
      i += 1;
      let text = '';
      while (i < src.length && src.charAt(i) !== c) {
        if (src.charAt(i) === '\\') i += 1;
        text += src.charAt(i);
        i += 1;
      }
      if (i >= src.length)
        throw new PivotExprError(
          'EXPR_UNTERMINATED_STRING',
          'Unterminated string',
          { start, end: i },
        );
      i += 1;
      out.push({ kind: 'str', text, start, end: i });
    } else if (c === '[') {
      const close = src.indexOf(']', i);
      if (close < 0)
        throw new PivotExprError(
          'EXPR_UNTERMINATED_REFERENCE',
          'Unterminated [reference]',
          { start, end: src.length },
        );
      out.push({
        kind: 'ref',
        text: src.slice(i + 1, close),
        start,
        end: close + 1,
      });
      i = close + 1;
    } else if (/[A-Za-z_]/.test(c)) {
      while (i < src.length && /[A-Za-z0-9_]/.test(src.charAt(i))) i += 1;
      out.push({ kind: 'id', text: src.slice(start, i), start, end: i });
    } else {
      const two = src.slice(i, i + 2);
      const op = ['<=', '>=', '<>', '!=', '==', '&&', '||'].includes(two)
        ? two
        : c;
      if (!'+-*/%^()<>=,!'.includes(op.charAt(0)))
        throw new PivotExprError(
          'EXPR_UNEXPECTED_CHARACTER',
          `Unexpected character "${c}"`,
          { start, end: i + 1 },
        );
      i += op.length;
      out.push({ kind: 'op', text: op, start, end: i });
    }
  }
  out.push({ kind: 'eof', text: '', start: src.length, end: src.length });
  return out;
}

/** Binary operators: higher binds tighter. `^` is right associative. */
const PRECEDENCE: Record<string, number> = {
  or: 1,
  '||': 1,
  and: 2,
  '&&': 2,
  '=': 3,
  '==': 3,
  '<>': 3,
  '!=': 3,
  '<': 4,
  '<=': 4,
  '>': 4,
  '>=': 4,
  '+': 5,
  '-': 5,
  '*': 6,
  '/': 6,
  '%': 6,
  '^': 8,
};

export function parseExpression(
  src: string,
  limits: PivotExprLimits = {},
): PivotExprNode {
  const lim = { ...DEFAULT_LIMITS, ...limits };
  if (src.length > lim.maxLength)
    throw new PivotExprError(
      'EXPR_LIMIT_EXCEEDED',
      `Expression longer than ${lim.maxLength} characters`,
      { start: 0, end: src.length },
    );
  const tokens = tokenize(src);
  let pos = 0;
  const peek = () => tokens[pos] as Token;
  const next = () => tokens[pos++] as Token;
  const range = (a: PivotExprRange, b: PivotExprRange) => ({
    start: a.start,
    end: b.end,
  });
  const parse = (minPrec: number, depth: number): PivotExprNode => {
    if (depth > lim.maxDepth)
      throw new PivotExprError(
        'EXPR_LIMIT_EXCEEDED',
        `Expression nested deeper than ${lim.maxDepth}`,
        { start: peek().start, end: peek().end },
      );
    let left = unary(depth);
    for (;;) {
      const t = peek();
      const op = t.kind === 'id' ? t.text.toLowerCase() : t.text;
      const prec =
        t.kind === 'op' || (t.kind === 'id' && (op === 'and' || op === 'or'))
          ? PRECEDENCE[op]
          : undefined;
      if (prec === undefined || prec < minPrec) return left;
      next();
      const right = parse(op === '^' ? prec : prec + 1, depth + 1);
      left = {
        type: 'bin',
        op,
        left,
        right,
        range: range(left.range, right.range),
      };
    }
  };
  const unary = (depth: number): PivotExprNode => {
    const t = peek();
    if (
      t.kind === 'op' &&
      (t.text === '-' || t.text === '+' || t.text === '!')
    ) {
      next();
      const arg = parse(7, depth + 1);
      return { type: 'unary', op: t.text, arg, range: range(t, arg.range) };
    }
    if (t.kind === 'id' && t.text.toLowerCase() === 'not') {
      next();
      const arg = parse(3, depth + 1);
      return { type: 'unary', op: 'not', arg, range: range(t, arg.range) };
    }
    return primary(depth);
  };
  const primary = (depth: number): PivotExprNode => {
    const t = next();
    const r = { start: t.start, end: t.end };
    if (t.kind === 'num') {
      const n = Number(t.text);
      if (!Number.isFinite(n))
        throw new PivotExprError(
          'EXPR_BAD_NUMBER',
          `Bad number "${t.text}"`,
          r,
        );
      return { type: 'num', value: n, range: r };
    }
    if (t.kind === 'str') return { type: 'str', value: t.text, range: r };
    if (t.kind === 'ref') return { type: 'ref', name: t.text, range: r };
    if (t.kind === 'id') {
      const lower = t.text.toLowerCase();
      if (lower === 'true' || lower === 'false')
        return { type: 'bool', value: lower === 'true', range: r };
      if (peek().kind === 'op' && peek().text === '(') {
        next();
        const args: PivotExprNode[] = [];
        if (!(peek().kind === 'op' && peek().text === ')'))
          for (;;) {
            args.push(parse(1, depth + 1));
            if (peek().kind === 'op' && peek().text === ',') next();
            else break;
          }
        const close = next();
        if (close.text !== ')')
          throw new PivotExprError('EXPR_EXPECTED_PAREN', 'Expected ")"', {
            start: close.start,
            end: close.end,
          });
        return {
          type: 'call',
          name: t.text,
          args,
          range: { start: t.start, end: close.end },
        };
      }
      return { type: 'ref', name: t.text, range: r };
    }
    if (t.kind === 'op' && t.text === '(') {
      const inner = parse(1, depth + 1);
      const close = next();
      if (close.text !== ')')
        throw new PivotExprError('EXPR_EXPECTED_PAREN', 'Expected ")"', {
          start: close.start,
          end: close.end,
        });
      return inner;
    }
    throw new PivotExprError(
      'EXPR_UNEXPECTED_TOKEN',
      t.kind === 'eof'
        ? 'Unexpected end of expression'
        : `Unexpected "${t.text}"`,
      r,
    );
  };
  const root = parse(1, 0);
  if (peek().kind !== 'eof')
    throw new PivotExprError(
      'EXPR_UNEXPECTED_TOKEN',
      `Unexpected "${peek().text}"`,
      { start: peek().start, end: peek().end },
    );
  return root;
}

// ------------------------------------------------------------- functions

const num = (v: unknown): number => (typeof v === 'number' ? v : Number(v));
const text = (v: unknown): string =>
  v === null || v === undefined
    ? ''
    : typeof v === 'object'
      ? JSON.stringify(v)
      : (v as string | number | boolean).toString();
const blank = (v: unknown): boolean =>
  v === null || v === undefined || v === '';
const date = (v: unknown): Date | undefined => {
  const d = v instanceof Date ? v : new Date(v as string | number);
  return Number.isNaN(d.getTime()) ? undefined : d;
};

export const PIVOT_EXPRESSION_FUNCTIONS: Record<
  string,
  { fn: PivotExprFunction; sig: PivotExprFunctionSignature }
> = {
  IF: { fn: (c, a, b) => (c ? a : b), sig: { arity: [3, 3] } },
  IFS: {
    fn: (...a) => {
      for (let i = 0; i + 1 < a.length; i += 2) if (a[i]) return a[i + 1];
      return null;
    },
    sig: { arity: [2, 40] },
  },
  AND: {
    fn: (...a) => a.every(Boolean),
    sig: { arity: [1, 40], returns: 'boolean' },
  },
  OR: {
    fn: (...a) => a.some(Boolean),
    sig: { arity: [1, 40], returns: 'boolean' },
  },
  NOT: { fn: (a) => !a, sig: { arity: [1, 1], returns: 'boolean' } },
  ISBLANK: { fn: (a) => blank(a), sig: { arity: [1, 1], returns: 'boolean' } },
  COALESCE: {
    fn: (...a) => a.find((v) => !blank(v)) ?? null,
    sig: { arity: [1, 40] },
  },
  ABS: {
    fn: (a) => Math.abs(num(a)),
    sig: { arity: [1, 1], returns: 'number' },
  },
  ROUND: {
    fn: (a, d = 0) => {
      const f = 10 ** num(d);
      return Math.round((num(a) + Number.EPSILON) * f) / f;
    },
    sig: { arity: [1, 2], returns: 'number' },
  },
  MIN: {
    fn: (...a) => Math.min(...a.map(num)),
    sig: { arity: [1, 40], returns: 'number' },
  },
  MAX: {
    fn: (...a) => Math.max(...a.map(num)),
    sig: { arity: [1, 40], returns: 'number' },
  },
  POW: {
    fn: (a, b) => num(a) ** num(b),
    sig: { arity: [2, 2], returns: 'number' },
  },
  SQRT: {
    fn: (a) => Math.sqrt(num(a)),
    sig: { arity: [1, 1], returns: 'number' },
  },
  LOG: {
    fn: (a, b) =>
      b === undefined ? Math.log(num(a)) : Math.log(num(a)) / Math.log(num(b)),
    sig: { arity: [1, 2], returns: 'number' },
  },
  CONCAT: {
    fn: (...a) => a.map(text).join(''),
    sig: { arity: [1, 40], returns: 'string' },
  },
  LEFT: {
    fn: (a, n = 1) => text(a).slice(0, num(n)),
    sig: { arity: [1, 2], returns: 'string' },
  },
  RIGHT: {
    fn: (a, n = 1) => (num(n) <= 0 ? '' : text(a).slice(-num(n))),
    sig: { arity: [1, 2], returns: 'string' },
  },
  LEN: { fn: (a) => text(a).length, sig: { arity: [1, 1], returns: 'number' } },
  UPPER: {
    fn: (a) => text(a).toUpperCase(),
    sig: { arity: [1, 1], returns: 'string' },
  },
  LOWER: {
    fn: (a) => text(a).toLowerCase(),
    sig: { arity: [1, 1], returns: 'string' },
  },
  YEAR: {
    fn: (a) => date(a)?.getUTCFullYear() ?? null,
    sig: { arity: [1, 1], returns: 'number' },
  },
  MONTH: {
    fn: (a) => (date(a) ? date(a)!.getUTCMonth() + 1 : null),
    sig: { arity: [1, 1], returns: 'number' },
  },
  DAY: {
    fn: (a) => date(a)?.getUTCDate() ?? null,
    sig: { arity: [1, 1], returns: 'number' },
  },
  DATEDIFF: {
    fn: (a, b, unit = 'day') => {
      const x = date(a);
      const y = date(b);
      if (!x || !y) return null;
      const ms = y.getTime() - x.getTime();
      return unit === 'year'
        ? y.getUTCFullYear() - x.getUTCFullYear()
        : unit === 'month'
          ? (y.getUTCFullYear() - x.getUTCFullYear()) * 12 +
            y.getUTCMonth() -
            x.getUTCMonth()
          : Math.trunc(ms / 86400000);
    },
    sig: { arity: [2, 3], returns: 'number' },
  },
};

/** Aggregate calls usable in measure scope. */
export const PIVOT_MEASURE_FUNCTIONS = [
  'SUM',
  'AVG',
  'COUNT',
  'MIN',
  'MAX',
] as const;

export interface PivotExprEnv {
  /** Value of a field reference. */
  ref(name: string): unknown;
  /** Value of an aggregate call such as Sum(Field); measure scope only. */
  aggregate?(fn: string, field: string): unknown;
  functions?: Record<
    string,
    { fn: PivotExprFunction; sig: PivotExprFunctionSignature }
  >;
  limits?: PivotExprLimits;
}

export function evaluateExpression(
  node: PivotExprNode,
  env: PivotExprEnv,
): unknown {
  const max =
    env.limits?.maxEvaluationSteps ?? DEFAULT_LIMITS.maxEvaluationSteps;
  let steps = 0;
  const run = (n: PivotExprNode): unknown => {
    steps += 1;
    if (steps > max)
      throw new PivotExprError(
        'EXPR_LIMIT_EXCEEDED',
        `More than ${max} evaluation steps`,
        n.range,
      );
    switch (n.type) {
      case 'num':
      case 'str':
      case 'bool':
        return n.value;
      case 'ref':
        return env.ref(n.name);
      case 'unary': {
        const v = run(n.arg);
        if (n.op === '-') return v === null ? null : -num(v);
        if (n.op === '+') return v === null ? null : num(v);
        return !v;
      }
      case 'bin': {
        if (n.op === 'and' || n.op === '&&')
          return Boolean(run(n.left)) && Boolean(run(n.right));
        if (n.op === 'or' || n.op === '||')
          return Boolean(run(n.left)) || Boolean(run(n.right));
        const a = run(n.left);
        const b = run(n.right);
        switch (n.op) {
          case '=':
          case '==':
            return (
              a === b ||
              (a instanceof Date &&
                b instanceof Date &&
                a.getTime() === b.getTime())
            );
          case '<>':
          case '!=':
            return a !== b;
          case '<':
            return (a as number) < (b as number);
          case '<=':
            return (a as number) <= (b as number);
          case '>':
            return (a as number) > (b as number);
          case '>=':
            return (a as number) >= (b as number);
        }
        if (a === null || a === undefined || b === null || b === undefined)
          return null;
        const x = num(a);
        const y = num(b);
        switch (n.op) {
          case '+':
            return typeof a === 'string' || typeof b === 'string'
              ? text(a) + text(b)
              : x + y;
          case '-':
            return x - y;
          case '*':
            return x * y;
          case '/':
            return y === 0 ? null : x / y;
          case '%':
            return y === 0 ? null : x % y;
          default:
            return x ** y;
        }
      }
      case 'call': {
        const upper = n.name.toUpperCase();
        if ((PIVOT_MEASURE_FUNCTIONS as readonly string[]).includes(upper)) {
          const arg = n.args[0];
          if (!env.aggregate || arg?.type !== 'ref')
            throw new PivotExprError(
              'EXPR_AGGREGATE_SCOPE',
              `${n.name}() is only available in measure scope with a field argument`,
              n.range,
            );
          return env.aggregate(upper, arg.name);
        }
        const entry =
          env.functions?.[upper] ?? PIVOT_EXPRESSION_FUNCTIONS[upper];
        if (!entry)
          throw new PivotExprError(
            'EXPR_UNKNOWN_FUNCTION',
            `Unknown function ${n.name}`,
            n.range,
          );
        if (upper === 'IF')
          return run(n.args[0] as PivotExprNode)
            ? run(n.args[1] as PivotExprNode)
            : run(n.args[2] as PivotExprNode);
        return entry.fn(...n.args.map(run));
      }
    }
  };
  return run(node);
}

export interface PivotExprValidation {
  valid: boolean;
  diagnostics: PivotExprDiagnostic[];
  references: string[];
  valueType: 'number' | 'string' | 'boolean' | 'date' | 'any';
}

/** Parses and checks an expression. No side effects. */
export function validateExpression(
  src: string,
  options: {
    limits?: PivotExprLimits;
    functions?: Record<
      string,
      { fn: PivotExprFunction; sig: PivotExprFunctionSignature }
    >;
    measure?: boolean;
  } = {},
): PivotExprValidation {
  const diagnostics: PivotExprDiagnostic[] = [];
  const references: string[] = [];
  let valueType: PivotExprValidation['valueType'] = 'any';
  try {
    const ast = parseExpression(src, options.limits);
    const walk = (n: PivotExprNode): void => {
      if (n.type === 'ref') {
        if (!references.includes(n.name)) references.push(n.name);
      } else if (n.type === 'unary') walk(n.arg);
      else if (n.type === 'bin') {
        walk(n.left);
        walk(n.right);
      } else if (n.type === 'call') {
        const upper = n.name.toUpperCase();
        const measure = (PIVOT_MEASURE_FUNCTIONS as readonly string[]).includes(
          upper,
        );
        const entry =
          options.functions?.[upper] ?? PIVOT_EXPRESSION_FUNCTIONS[upper];
        if (measure) {
          if (!options.measure)
            diagnostics.push({
              code: 'EXPR_AGGREGATE_SCOPE',
              message: `${n.name}() needs measure scope`,
              range: n.range,
            });
        } else if (!entry)
          diagnostics.push({
            code: 'EXPR_UNKNOWN_FUNCTION',
            message: `Unknown function ${n.name}`,
            range: n.range,
          });
        else if (
          n.args.length < entry.sig.arity[0] ||
          n.args.length > entry.sig.arity[1]
        )
          diagnostics.push({
            code: 'EXPR_ARITY',
            message: `${n.name} takes ${entry.sig.arity[0]} to ${entry.sig.arity[1]} arguments`,
            range: n.range,
          });
        n.args.forEach(walk);
      }
    };
    walk(ast);
    valueType =
      ast.type === 'num'
        ? 'number'
        : ast.type === 'str'
          ? 'string'
          : ast.type === 'bool'
            ? 'boolean'
            : ast.type === 'bin'
              ? ['+', '-', '*', '/', '%', '^'].includes(ast.op)
                ? 'number'
                : 'boolean'
              : ast.type === 'call'
                ? (PIVOT_EXPRESSION_FUNCTIONS[ast.name.toUpperCase()]?.sig
                    .returns ?? 'any')
                : 'any';
  } catch (error) {
    if (error instanceof PivotExprError)
      diagnostics.push({
        code: error.code,
        message: error.message,
        range: error.range,
      });
    else throw error;
  }
  return {
    valid: diagnostics.length === 0,
    diagnostics,
    references,
    valueType,
  };
}
