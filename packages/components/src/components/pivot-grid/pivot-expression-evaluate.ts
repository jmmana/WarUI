import type { PivotExprFunction, PivotExprFunctionSignature, PivotExprLimits, PivotExprNode } from './pivot-expression-types.js';
import { DEFAULT_LIMITS, PivotExprError } from './pivot-expression-types.js';
import { PIVOT_EXPRESSION_FUNCTIONS, PIVOT_MEASURE_FUNCTIONS, parseNumber, formatText } from './pivot-expression-functions.js';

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

type Node<T extends PivotExprNode['type']> = Extract<PivotExprNode, { type: T }>;
type Run = (n: PivotExprNode) => unknown;

/** Comparison operators; undefined when `op` is not one. */
function computeComparison(op: string, a: unknown, b: unknown): unknown {
  switch (op) {
    case '=':
    case '==':
      return (
        a === b ||
        (a instanceof Date && b instanceof Date && a.getTime() === b.getTime())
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
  return undefined;
}

/** Arithmetic on two present operands. */
function computeArithmetic(op: string, a: unknown, b: unknown): unknown {
  const x = parseNumber(a);
  const y = parseNumber(b);
  switch (op) {
    case '+':
      return typeof a === 'string' || typeof b === 'string'
        ? formatText(a) + formatText(b)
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

/** Evaluates a binary node. */
function computeBinary(n: Node<'bin'>, run: Run): unknown {
  if (n.op === 'and' || n.op === '&&')
    return Boolean(run(n.left)) && Boolean(run(n.right));
  if (n.op === 'or' || n.op === '||')
    return Boolean(run(n.left)) || Boolean(run(n.right));
  const a = run(n.left);
  const b = run(n.right);
  const compared = computeComparison(n.op, a, b);
  if (compared !== undefined) return compared;
  if (a === null || a === undefined || b === null || b === undefined)
    return null;
  return computeArithmetic(n.op, a, b);
}

/** Evaluates a call node: aggregate, `IF`, or a registered function. */
function computeCall(n: Node<'call'>, env: PivotExprEnv, run: Run): unknown {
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
  const entry = env.functions?.[upper] ?? PIVOT_EXPRESSION_FUNCTIONS[upper];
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

/** Evaluates an expression tree against an environment. */
export function computeExpression(
  node: PivotExprNode,
  env: PivotExprEnv,
): unknown {
  const max =
    env.limits?.maxEvaluationSteps ?? DEFAULT_LIMITS.maxEvaluationSteps;
  let steps = 0;
  const run: Run = (n) => {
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
        if (n.op === '-') return v === null ? null : -parseNumber(v);
        if (n.op === '+') return v === null ? null : parseNumber(v);
        return !v;
      }
      case 'bin':
        return computeBinary(n, run);
      case 'call':
        return computeCall(n, env, run);
    }
  };
  return run(node);
}
