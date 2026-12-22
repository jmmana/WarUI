/**
 * Compiles a formula into the syntax tree of the shared safe parser and
 * evaluates it. Nothing is ever run as JavaScript.
 */
import {
  createFormulaEngine,
  formulaAstChildren,
  type FormulaAst,
  type FormulaBinaryOp,
} from '../grid/formula-parser.js';
import {
  SheetError,
  isSheetError,
  type SheetErrorCode,
} from '../grid/sheet-errors.js';
import {
  compareScalars,
  isRange,
  toNumber,
  toText,
  type FunctionContext,
  type FunctionRegistry,
  type Scalar,
  type SheetArg,
} from '../grid/sheet-functions.js';
import { mapReferences, type FormulaReference } from './references.js';

/** The value of a formula that depends on itself. */
export const circularError = new SheetError('#CIRC!' as SheetErrorCode);

export interface CompiledFormula {
  readonly ast?: FormulaAst;
  /** References of the formula; node `_rN` reads number N. */
  readonly refs: readonly FormulaReference[];
  readonly error?: SheetError;
  readonly volatile: boolean;
}

const parser = createFormulaEngine({
  formulas: { maxFormulaLength: 8192, maxAstDepth: 96 },
});
const placeholderRe = /(?<![\p{L}\p{N}_])_r\d+/u;

function inspect(ast: FormulaAst, registry: FunctionRegistry): boolean {
  const stack = [ast];
  let volatile = false;
  for (let node = stack.pop(); node; node = stack.pop()) {
    if (node.type === 'call')
      volatile ||= registry.getFunctionInfo(node.name)?.volatile === true;
    stack.push(...formulaAstChildren(node));
  }
  return volatile;
}

/** Parses a formula (with its `=`). Never throws. */
export function compileFormula(
  formula: string,
  registry: FunctionRegistry,
): CompiledFormula {
  const refs: FormulaReference[] = [];
  const failed = (code: SheetErrorCode): CompiledFormula => ({
    refs,
    error: new SheetError(code),
    volatile: false,
  });
  if (formula.includes('#REF!')) return failed('#REF!');
  if (placeholderRe.test(formula)) return failed('#NAME?');
  const source = mapReferences(formula, (ref) => `_r${refs.push(ref) - 1}`);
  const parsed = parser.parse(source);
  if (!parsed.ok) return failed('#NAME?');
  return { ast: parsed.ast, refs, volatile: inspect(parsed.ast, registry) };
}

export interface FormulaScope {
  readonly registry: FunctionRegistry;
  readonly context: FunctionContext;
  /** Value of reference number `index`. */
  reference(index: number): SheetArg;
}

const scalar = (arg: SheetArg): Scalar =>
  isRange(arg) ? (arg.values[0] ?? null) : arg;

const finite = (n: number): Scalar =>
  Number.isFinite(n) ? n : new SheetError('#NUM!');

function arithmetic(op: FormulaBinaryOp, a: number, b: number): Scalar {
  if (op === '+') return finite(a + b);
  if (op === '-') return finite(a - b);
  if (op === '*') return finite(a * b);
  if (op === '^') return finite(a ** b);
  return b === 0 ? new SheetError('#DIV/0!') : finite(a / b);
}

function binary(op: FormulaBinaryOp, left: Scalar, right: Scalar): Scalar {
  if (isSheetError(left)) return left;
  if (isSheetError(right)) return right;
  if (op === '&') return toText(left) + toText(right);
  if (op === '+' || op === '-' || op === '*' || op === '/' || op === '^') {
    const a = toNumber(left);
    if (isSheetError(a)) return a;
    const b = toNumber(right);
    return isSheetError(b) ? b : arithmetic(op, a, b);
  }
  return compareScalars(op, left, right);
}

/** Functions that receive error values instead of passing them on. */
const tolerant = new Set([
  'IFERROR',
  'IFNA',
  'ISERROR',
  'ISBLANK',
  'ISNUMBER',
  'ISTEXT',
  'COUNT',
  'COUNTA',
  'COUNTIF',
  'COUNTIFS',
]);
/** Functions that only need their first argument to be free of errors. */
const firstOnly = new Set(['IF', 'CHOOSE', 'IFS', 'XLOOKUP']);

const errorIn = (arg: SheetArg): SheetError | undefined => {
  if (!isRange(arg)) return isSheetError(arg) ? arg : undefined;
  return arg.values.find(isSheetError);
};

function call(name: string, args: SheetArg[], scope: FormulaScope): Scalar {
  if (!tolerant.has(name)) {
    const checked = firstOnly.has(name) ? args.slice(0, 1) : args;
    for (const arg of checked) {
      const error = errorIn(arg);
      if (error) return error;
    }
  }
  const result = scope.registry.call(name, args, scope.context);
  return typeof result === 'number' ? finite(result) : result;
}

function evaluateNode(node: FormulaAst, scope: FormulaScope): SheetArg {
  switch (node.type) {
    case 'number':
    case 'string':
    case 'boolean':
      return node.value;
    case 'name': {
      const m = /^_r(\d+)$/.exec(node.name);
      return m ? scope.reference(Number(m[1])) : new SheetError('#NAME?');
    }
    case 'unary':
    case 'percent': {
      const value = scalar(evaluateNode(node.operand, scope));
      const n = toNumber(value);
      if (isSheetError(n)) return n;
      if (node.type === 'percent') return n / 100;
      return node.op === '-' ? -n : n;
    }
    case 'binary':
      return binary(
        node.op,
        scalar(evaluateNode(node.left, scope)),
        scalar(evaluateNode(node.right, scope)),
      );
    case 'call':
      return call(
        node.name,
        node.args.map((arg) => evaluateNode(arg, scope)),
        scope,
      );
    default:
      return new SheetError('#REF!');
  }
}

/** The value of a compiled formula. */
export function evaluateCompiled(
  compiled: CompiledFormula,
  scope: FormulaScope,
): Scalar {
  if (!compiled.ast) return compiled.error ?? new SheetError('#NAME?');
  return scalar(evaluateNode(compiled.ast, scope));
}
