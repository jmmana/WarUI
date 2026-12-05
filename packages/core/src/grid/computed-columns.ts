import { GridConfigError } from './create-grid.js';

export interface ComputedColumnParams<TRow extends object> {
  readonly data: TRow;
  /** Value of another column for the same row. Computed columns are resolved once per pass. */
  readonly getValue: (columnId: string) => unknown;
}

export interface ComputedColumnDef<TRow extends object> {
  readonly id: string;
  /** Column ids (or fields of plain columns) this column reads. */
  readonly dependsOn?: readonly string[];
  readonly valueGetter?: (params: ComputedColumnParams<TRow>) => unknown;
}

export interface ComputedColumnsOptions<TRow extends object> {
  readonly columns: readonly ComputedColumnDef<TRow>[];
  /** Ids of the non-computed columns that dependsOn may name. Unknown ids throw. */
  readonly sourceColumnIds?: readonly string[];
  /** Reads a non-computed column. Defaults to reading `row[columnId]`. */
  readonly getSourceValue?: (row: TRow, columnId: string) => unknown;
}

export interface ComputedColumns<TRow extends object> {
  /** Transitive dependents of the changed columns, in topological order. Empty when disabled. */
  getDependents(changed: readonly string[]): readonly string[];
  /** Evaluates the given computed columns once each, in order. Dependencies are read from the row or from earlier results. */
  computeRow(row: TRow, columnIds: readonly string[]): Record<string, unknown>;
  /** Value of any column, evaluating computed ones on demand. */
  getValue(row: TRow, columnId: string): unknown;
  /** Turns automatic refresh on or off (off: getDependents returns nothing). */
  setEnabled(enabled: boolean): void;
  isEnabled(): boolean;
  /** Number of getter invocations so far. */
  getInvocationCount(): number;
}

/**
 * Computed columns with declared dependencies. The dependency graph is
 * validated at definition time (unknown column, cycle) and a change refreshes
 * only the transitive dependents in topological order.
 */
export function createComputedColumns<TRow extends object>(
  options: ComputedColumnsOptions<TRow>,
): ComputedColumns<TRow> {
  const defs = new Map<string, ComputedColumnDef<TRow>>();
  options.columns.forEach((c, i) => {
    if (!c || typeof c.id !== 'string' || !c.id)
      throw new GridConfigError(`columns[${i}].id`, 'expected a column id');
    if (defs.has(c.id))
      throw new GridConfigError(`columns[${i}].id`, `duplicate "${c.id}"`);
    defs.set(c.id, c);
  });
  const sources = new Set(options.sourceColumnIds ?? []);
  const known = (id: string) => defs.has(id) || sources.has(id);
  for (const def of defs.values())
    for (const dep of def.dependsOn ?? [])
      if (options.sourceColumnIds && !known(dep))
        throw new GridConfigError(
          `columns.${def.id}.dependsOn`,
          `unknown column "${dep}"`,
        );
  // Cycle detection (depth-first, reports the path).
  const state = new Map<string, 1 | 2>();
  const stack: string[] = [];
  const visit = (id: string) => {
    if (state.get(id) === 2 || !defs.has(id)) return;
    if (state.get(id) === 1) {
      const path = [...stack.slice(stack.indexOf(id)), id];
      throw new GridConfigError(
        'dependsOn',
        `cycle detected: ${path.join(' -> ')}`,
      );
    }
    state.set(id, 1);
    stack.push(id);
    for (const dep of defs.get(id)?.dependsOn ?? []) visit(dep);
    stack.pop();
    state.set(id, 2);
  };
  for (const id of defs.keys()) visit(id);
  // Reverse edges and a global topological rank (dependencies first).
  const dependentsOf = new Map<string, string[]>();
  for (const def of defs.values())
    for (const dep of def.dependsOn ?? [])
      dependentsOf.set(dep, [...(dependentsOf.get(dep) ?? []), def.id]);
  const rank = new Map<string, number>();
  const order = (id: string): number => {
    const known = rank.get(id);
    if (known !== undefined) return known;
    const r =
      1 +
      Math.max(
        -1,
        ...(defs.get(id)?.dependsOn ?? []).map((d) =>
          defs.has(d) ? order(d) : -1,
        ),
      );
    rank.set(id, r);
    return r;
  };
  for (const id of defs.keys()) order(id);
  let enabled = true;
  let calls = 0;
  const readSource =
    options.getSourceValue ??
    ((row: TRow, id: string) => (row as Record<string, unknown>)[id]);

  const api: ComputedColumns<TRow> = {
    getDependents(changed) {
      if (!enabled) return [];
      const out = new Set<string>();
      const walk = (id: string) => {
        for (const next of dependentsOf.get(id) ?? [])
          if (!out.has(next)) {
            out.add(next);
            walk(next);
          }
      };
      changed.forEach(walk);
      return [...out].sort(
        (a, b) => (rank.get(a) ?? 0) - (rank.get(b) ?? 0) || a.localeCompare(b),
      );
    },
    computeRow(row, columnIds) {
      const result: Record<string, unknown> = {};
      const get = (id: string): unknown => {
        if (id in result) return result[id];
        const def = defs.get(id);
        if (!def?.valueGetter) return readSource(row, id);
        calls += 1;
        result[id] = def.valueGetter({ data: row, getValue: get });
        return result[id];
      };
      const sorted = [...columnIds].sort(
        (a, b) => (rank.get(a) ?? 0) - (rank.get(b) ?? 0),
      );
      sorted.forEach((id) => {
        if (!defs.has(id))
          throw new GridConfigError('columnIds', `unknown column "${id}"`);
        get(id);
      });
      return result;
    },
    getValue(row, columnId) {
      return defs.has(columnId)
        ? api.computeRow(row, [columnId])[columnId]
        : readSource(row, columnId);
    },
    setEnabled(value) {
      enabled = value;
    },
    isEnabled: () => enabled,
    getInvocationCount: () => calls,
  };
  return api;
}
