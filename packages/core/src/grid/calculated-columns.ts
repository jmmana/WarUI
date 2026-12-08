import { createExpressionColumns, type GridExpressionColumns } from './expression-engine.js';

export interface CalculatedColumnDef {
  readonly id: string;
  readonly expression: string;
  /** Fields the expression reads. A row is recomputed only when one of them changes. */
  readonly dependsOn: readonly string[];
}

export interface CalculatedColumns<TRow extends object> {
  getValue(row: TRow, columnId: string): unknown;
  /** Compare values for sort, filter and export through the same getter. */
  getRecomputeCount(columnId: string): number;
  inner: GridExpressionColumns<TRow>;
}

/** Calculated columns on the safe expression sandbox (no globals, network or DOM). Cached per row and dependency values. */
export function createCalculatedColumns<TRow extends object>(options: {
  readonly columns: readonly CalculatedColumnDef[];
  readonly fields: readonly string[];
  readonly calculatedColumnRecomputed?: (info: { readonly columnId: string; readonly row: TRow }) => void;
}): CalculatedColumns<TRow> {
  const inner = createExpressionColumns<TRow>({ columns: options.columns.map((c) => ({ id: c.id, expression: c.expression })), fields: options.fields });
  const deps = new Map(options.columns.map((c) => [c.id, c.dependsOn]));
  const cache = new WeakMap<object, Map<string, { key: string; value: unknown }>>();
  const counts = new Map<string, number>();
  return {
    inner,
    getValue(row, columnId) {
      const d = deps.get(columnId);
      if (!d) return inner.getValue(row, columnId);
      const key = JSON.stringify(d.map((f) => (row as Record<string, unknown>)[f] ?? null));
      const perRow = cache.get(row) ?? new Map<string, { key: string; value: unknown }>();
      cache.set(row, perRow);
      const hit = perRow.get(columnId);
      if (hit && hit.key === key) return hit.value;
      const value = inner.getValue(row, columnId);
      perRow.set(columnId, { key, value });
      counts.set(columnId, (counts.get(columnId) ?? 0) + 1);
      options.calculatedColumnRecomputed?.({ columnId, row });
      return value;
    },
    getRecomputeCount: (id) => counts.get(id) ?? 0,
  };
}
