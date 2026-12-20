import type { WarPivotGridField, PivotDiagnostic } from './pivot-schema-types.js';

/** Orders calculated fields so dependencies come first; reports cycles. */
export function orderCalculated(
  fields: readonly WarPivotGridField[],
  diagnostics: PivotDiagnostic[],
): { order: WarPivotGridField[]; broken: Set<string> } {
  const calc = new Map(
    fields.filter((f) => f.calculate).map((f) => [f.name, f]),
  );
  const order: WarPivotGridField[] = [];
  const broken = new Set<string>();
  const state = new Map<string, 1 | 2>();
  const visit = (name: string, stack: string[]): boolean => {
    const f = calc.get(name);
    if (!f) return true;
    if (state.get(name) === 2) return !broken.has(name);
    if (state.get(name) === 1) {
      for (const s of stack.slice(stack.indexOf(name))) broken.add(s);
      diagnostics.push({
        code: 'circular-dependency',
        field: name,
        message: `Circular dependsOn: ${[...stack.slice(stack.indexOf(name)), name].join(' > ')}`,
      });
      return false;
    }
    state.set(name, 1);
    let ok = true;
    for (const d of f.dependsOn ?? [])
      if (!visit(d, [...stack, name])) ok = false;
    state.set(name, 2);
    if (!ok) broken.add(name);
    order.push(f);
    return ok;
  };
  for (const name of calc.keys()) visit(name, []);
  return { order, broken };
}
