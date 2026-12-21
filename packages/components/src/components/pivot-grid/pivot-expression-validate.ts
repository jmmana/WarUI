import type { PivotExprDiagnostic, PivotExprFunction, PivotExprFunctionSignature, PivotExprLimits, PivotExprNode } from './pivot-expression-types.js';
import { PivotExprError } from './pivot-expression-types.js';
import { parseExpression } from './pivot-expression-parse.js';
import { PIVOT_EXPRESSION_FUNCTIONS, PIVOT_MEASURE_FUNCTIONS } from './pivot-expression-functions.js';

export interface PivotExprValidation {
  valid: boolean;
  diagnostics: PivotExprDiagnostic[];
  references: string[];
  valueType: 'number' | 'string' | 'boolean' | 'date' | 'any';
}

type ValidateOptions = {
  limits?: PivotExprLimits;
  functions?: Record<
    string,
    { fn: PivotExprFunction; sig: PivotExprFunctionSignature }
  >;
  measure?: boolean;
};

/** Checks one call node: scope, existence and arity. */
function updateCallDiagnostics(
  n: Extract<PivotExprNode, { type: 'call' }>,
  options: ValidateOptions,
  diagnostics: PivotExprDiagnostic[],
) {
  const upper = n.name.toUpperCase();
  const measure = (PIVOT_MEASURE_FUNCTIONS as readonly string[]).includes(upper);
  const entry = options.functions?.[upper] ?? PIVOT_EXPRESSION_FUNCTIONS[upper];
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
}

/** Collects references and call diagnostics of a tree. */
function updateTreeDiagnostics(
  n: PivotExprNode,
  options: ValidateOptions,
  diagnostics: PivotExprDiagnostic[],
  references: string[],
): void {
  if (n.type === 'ref') {
    if (!references.includes(n.name)) references.push(n.name);
  } else if (n.type === 'unary') updateTreeDiagnostics(n.arg, options, diagnostics, references);
  else if (n.type === 'bin') {
    updateTreeDiagnostics(n.left, options, diagnostics, references);
    updateTreeDiagnostics(n.right, options, diagnostics, references);
  } else if (n.type === 'call') {
    updateCallDiagnostics(n, options, diagnostics);
    for (const arg of n.args) updateTreeDiagnostics(arg, options, diagnostics, references);
  }
}

/** Type of the value a tree produces. */
function getValueType(ast: PivotExprNode): PivotExprValidation['valueType'] {
  if (ast.type === 'num') return 'number';
  if (ast.type === 'str') return 'string';
  if (ast.type === 'bool') return 'boolean';
  if (ast.type === 'bin')
    return ['+', '-', '*', '/', '%', '^'].includes(ast.op) ? 'number' : 'boolean';
  if (ast.type === 'call')
    return (
      PIVOT_EXPRESSION_FUNCTIONS[ast.name.toUpperCase()]?.sig.returns ?? 'any'
    );
  return 'any';
}

/** Parses and checks an expression. No side effects. */
export function getExpressionValidation(
  src: string,
  options: ValidateOptions = {},
): PivotExprValidation {
  const diagnostics: PivotExprDiagnostic[] = [];
  const references: string[] = [];
  let valueType: PivotExprValidation['valueType'] = 'any';
  try {
    const ast = parseExpression(src, options.limits);
    updateTreeDiagnostics(ast, options, diagnostics, references);
    valueType = getValueType(ast);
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
