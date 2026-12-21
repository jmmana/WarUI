/** Calculated fields: compiles expressions to engine fields and measures. No DOM access. */
import {
  PivotExprError,
  computeExpression,
  parseExpression,
  getExpressionValidation,
  type PivotExprDiagnostic,
  type PivotExprFunction,
  type PivotExprFunctionSignature,
  type PivotExprLimits,
} from './pivot-expression.js';
import type { WarPivotGridField, WarPivotGridRecord } from './pivot-schema.js';

export interface WarPivotGridCalculatedField {
  name: string;
  expression: string;
  /** `row` is computed per record; `measure` from the aggregates of a cell. */
  scope?: 'row' | 'measure';
  valueType?: 'number' | 'string' | 'boolean' | 'date';
  caption?: string;
  /** What a division by zero gives (default empty). */
  divisionByZero?: 'empty' | 'error';
}

export type WarPivotGridExpressionLimits = PivotExprLimits;
export type WarPivotGridExpressionDiagnostic = PivotExprDiagnostic;
export type WarPivotGridExpressionFunctionSignature =
  PivotExprFunctionSignature;
export type WarPivotGridExpressionFunction = PivotExprFunction;

export interface PivotCalcCompiled {
  fields: WarPivotGridField[];
  /** Measure scope expressions by name. */
  measures: Map<string, string>;
  /** Diagnostics by field name. */
  diagnostics: Record<string, PivotExprDiagnostic[]>;
}

type Fns = Record<
  string,
  { fn: PivotExprFunction; sig: PivotExprFunctionSignature }
>;

/** Finds a cycle among the row scope fields; returns its names or undefined. */
export function findCycle(
  graph: ReadonlyMap<string, readonly string[]>,
): string[] | undefined {
  const state = new Map<string, 1 | 2>();
  const stack: string[] = [];
  const visit = (n: string): string[] | undefined => {
    if (state.get(n) === 2) return undefined;
    if (state.get(n) === 1) return [...stack.slice(stack.indexOf(n)), n];
    state.set(n, 1);
    stack.push(n);
    for (const d of graph.get(n) ?? []) {
      if (!graph.has(d)) continue;
      const c = visit(d);
      if (c) return c;
    }
    stack.pop();
    state.set(n, 2);
    return undefined;
  };
  for (const n of graph.keys()) {
    const c = visit(n);
    if (c) return c;
  }
  return undefined;
}

type CalcOptions = {
  known?: ReadonlySet<string>;
  limits?: PivotExprLimits;
  functions?: Fns;
};

/** Validates each calculated field, fills the diagnostics and returns the reference maps. */
function updateFieldDiagnostics(
  list: readonly WarPivotGridCalculatedField[],
  options: CalcOptions,
  out: PivotCalcCompiled,
): Map<string, string[]> {
  const names = new Set(list.map((f) => f.name));
  const graph = new Map<string, string[]>();
  const refs = new Map<string, string[]>();
  for (const f of list) {
    const measure = f.scope === 'measure';
    const v = getExpressionValidation(f.expression, {
      measure,
      ...(options.limits ? { limits: options.limits } : {}),
      ...(options.functions ? { functions: options.functions } : {}),
    });
    const diags = [...v.diagnostics];
    if (options.known)
      for (const r of v.references)
        if (!options.known.has(r) && !names.has(r))
          diags.push({
            code: 'EXPR_UNKNOWN_FIELD',
            message: `Unknown field ${r}`,
            range: { start: 0, end: f.expression.length },
          });
    if (diags.length) out.diagnostics[f.name] = diags;
    refs.set(f.name, v.references);
    if (!measure) graph.set(f.name, v.references);
  }
  const cycle = findCycle(graph);
  if (cycle)
    for (const n of cycle.slice(0, -1))
      (out.diagnostics[n] ??= []).push({
        code: 'EXPR_CIRCULAR',
        message: `Circular reference ${cycle.join(' → ')}`,
        range: { start: 0, end: 0 },
      });
  return refs;
}

/** Compiles the calculated fields into measures and diagnostics. */
export function createCalculatedFields(
  list: readonly WarPivotGridCalculatedField[],
  options: CalcOptions = {},
): PivotCalcCompiled {
  const out: PivotCalcCompiled = {
    fields: [],
    measures: new Map(),
    diagnostics: {},
  };
  const refs = updateFieldDiagnostics(list, options, out);
  for (const f of list) {
    if (out.diagnostics[f.name]?.length) continue;
    if (f.scope === 'measure') {
      out.measures.set(f.name, f.expression);
      continue;
    }
    const ast = parseExpression(f.expression, options.limits);
    const fns = options.functions ? { functions: options.functions } : {};
    const lim = options.limits ? { limits: options.limits } : {};
    out.fields.push({
      name: f.name,
      ...(f.caption ? { caption: f.caption } : {}),
      dataType: f.valueType ?? 'number',
      dependsOn: refs.get(f.name) ?? [],
      calculate: (rec: WarPivotGridRecord) => {
        try {
          const r = computeExpression(ast, { ref: (n) => rec[n] ?? null, ...fns, ...lim });
          if (r === null && f.divisionByZero === 'error' && /\/|%/.test(f.expression))
            throw new Error('Division by zero');
          return r;
        } catch (error) {
          if (error instanceof PivotExprError) return null;
          throw error;
        }
      },
    });
  }
  return out;
}
export { createCalculatedFields as compileCalculatedFields };
