import type { WarPivotGridAggregator } from './pivot-aggregators.js';
import { createCalculatedFields } from './pivot-calc.js';
import type { WarPivotGridCalculatedField, WarPivotGridExpressionDiagnostic, WarPivotGridExpressionFunction, WarPivotGridExpressionFunctionSignature } from './pivot-calc.js';
import { PivotEngine } from './pivot-engine.js';
import type { WarPivotGridCalculatedItem } from './pivot-engine.js';
import { getExpressionValidation as validatePivotExpression } from './pivot-expression.js';
import type { PivotGridHost } from './pivot-grid-host.js';
import type { WarPivotGridExpressionValidation } from './pivot-grid-render-types.js';

/** Executes compiledCalc for WarPivotGrid. */
export function handleCompiledCalc(host: PivotGridHost) {
  const key = JSON.stringify([
    host.calculatedFields,
    host.expressionLimits,
    [...host.expressionFns.keys()],
  ]);
  if (host.calcCache?.key === key) return host.calcCache.out;
  const known = host.engine
    ? new Set(Object.keys(host.engine.getInferredSchema()))
    : undefined;
  const out = createCalculatedFields(host.calculatedFields, {
    ...(known ? { known } : {}),
    ...(host.expressionLimits ? { limits: host.expressionLimits } : {}),
    functions: Object.fromEntries(
      [...host.expressionFns].map(([k, v]) => [k.toUpperCase(), v]),
    ),
  });
  host.calcCache = { key, out };
  return out;
}

/** Executes getCalculatedFieldDiagnostics for WarPivotGrid. */
export function getCalculatedFieldDiagnostics(host: PivotGridHost): Record< string, WarPivotGridExpressionDiagnostic[] > {
  return host.compiledCalc().diagnostics;
}

/** Executes registerAggregator for WarPivotGrid. */
export function syncRegisterAggregator(host: PivotGridHost, name: string, definition: WarPivotGridAggregator, options: { override?: boolean } = {},): void {
  host.engine ??= new PivotEngine(host.config());
  host.engine.registerAggregator(name, definition, options);
  host.customAggregates.set(name, {
    def: definition,
    override: options.override === true,
  });
  if (host.result) void host.recompute();
}

/** Executes registerAggregate for WarPivotGrid. */
export function syncRegisterAggregate(host: PivotGridHost, name: string, definition: WarPivotGridAggregator, options: { override?: boolean } = {},): void {
  host.registerAggregator(name, definition, options);
}

/** Executes unregisterAggregate for WarPivotGrid. */
export function syncUnregisterAggregate(host: PivotGridHost, name: string): boolean {
  host.customAggregates.delete(name);
  const had = host.engine?.unregisterAggregator(name) ?? false;
  if (had) void host.recompute();
  return had;
}

/** Executes registerExpressionFunction for WarPivotGrid. */
export function syncRegisterExpressionFunction(host: PivotGridHost, name: string, fn: WarPivotGridExpressionFunction, signature: WarPivotGridExpressionFunctionSignature,): void {
  host.engine?.registerExpressionFunction(name, fn, signature);
  host.expressionFns.set(name, { fn, sig: signature });
  host.calculatedFields = [...host.calculatedFields];
}

/** Executes validateExpression for WarPivotGrid. */
export function handleValidateExpression(host: PivotGridHost, expression: string, options: { scope?: 'row' | 'measure' } = {},): WarPivotGridExpressionValidation {
  const v = validatePivotExpression(expression, {
    measure: options.scope === 'measure',
    ...(host.expressionLimits ? { limits: host.expressionLimits } : {}),
    functions: Object.fromEntries(
      [...host.expressionFns].map(([k, f]) => [k.toUpperCase(), f]),
    ),
  });
  const known = new Set([
    ...Object.keys(host.engine?.getInferredSchema() ?? {}),
    ...host.calculatedFields.map((f) => f.name),
  ]);
  const diagnostics = [...v.diagnostics];
  if (known.size)
    for (const r of v.references)
      if (!known.has(r))
        diagnostics.push({
          code: 'EXPR_UNKNOWN_FIELD',
          message: `Unknown field ${r}`,
          range: { start: 0, end: expression.length },
        });
  return { ...v, valid: diagnostics.length === 0, diagnostics };
}

/** Executes addCalculatedField for WarPivotGrid. */
export function handleAddCalculatedField(host: PivotGridHost, field: WarPivotGridCalculatedField,): WarPivotGridExpressionValidation {
  const v = host.validateExpression(field.expression, {
    scope: field.scope ?? 'row',
  });
  const names = new Set(host.calculatedFields.map((f) => f.name));
  const diagnostics = [...v.diagnostics];
  if (names.has(field.name))
    diagnostics.push({
      code: 'EXPR_DUPLICATE_NAME',
      message: `Calculated field ${field.name} already exists`,
      range: { start: 0, end: 0 },
    });
  if (diagnostics.length) {
    for (const d of diagnostics)
      host.emit('calc-field-error', { field: field.name, ...d });
    return { ...v, valid: false, diagnostics };
  }
  host.calculatedFields = [...host.calculatedFields, field];
  host.emit('calculated-field-change', { action: 'add', field });
  return v;
}

/** Executes removeCalculatedField for WarPivotGrid. */
export function handleRemoveCalculatedField(host: PivotGridHost, name: string): boolean {
  const field = host.calculatedFields.find((f) => f.name === name);
  if (!field) return false;
  host.calculatedFields = host.calculatedFields.filter((f) => f !== field);
  host.emit('calculated-field-change', { action: 'remove', field });
  return true;
}

/** Executes addCalculatedItem for WarPivotGrid. */
export function handleAddCalculatedItem(host: PivotGridHost, item: WarPivotGridCalculatedItem): boolean {
  if (
    host.calculatedItems.some(
      (i) => i.field === item.field && i.name === item.name,
    )
  )
    return false;
  host.calculatedItems = [...host.calculatedItems, item];
  host.emit('calculated-item-change', { action: 'add', item });
  return true;
}

/** Executes removeCalculatedItem for WarPivotGrid. */
export function handleRemoveCalculatedItem(host: PivotGridHost, field: string, name: string): boolean {
  const item = host.calculatedItems.find(
    (i) => i.field === field && i.name === name,
  );
  if (!item) return false;
  host.calculatedItems = host.calculatedItems.filter((i) => i !== item);
  host.emit('calculated-item-change', { action: 'remove', item });
  return true;
}
