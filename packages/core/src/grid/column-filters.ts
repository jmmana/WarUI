import type { GridApi } from './create-grid.js';
import { evaluateFilterLeaf, validateFilterLeaf } from './filter-nodes.js';
import type { FilterLeaf } from './filter-nodes.js';
import type { GridPipeline } from './pipeline.js';

export interface ColumnFilterDef {
  readonly id: string;
  /** Text used in the accessible name of the filter input. Defaults to the id. */
  readonly headerName?: string;
  /** Set false to leave the column out of the filter row and of filtering. Defaults to true. */
  readonly filterable?: boolean;
}

export interface FilterChanged {
  /** Active filter text by column id, only for filterable columns. */
  readonly filters: Readonly<Record<string, string>>;
  readonly displayedRowCount: number;
}

export interface ColumnFilterOptions {
  /** Master switch. Defaults to false. */
  readonly enableFiltering?: boolean;
  /** Whether the filter row is rendered while filtering is enabled. Defaults to true. */
  readonly showFilterRow?: boolean;
  /** Column metadata. Columns of the grid that are not listed are filterable. */
  readonly columnDefs?: readonly ColumnFilterDef[];
  readonly onFilterChanged?: (event: FilterChanged) => void;
}

/** One cell of the filter row, with an empty inert cell for non-filterable columns. */
export interface FilterRowCell {
  readonly columnId: string;
  readonly filterable: boolean;
  /** Accessible name of the input, e.g. "Priority filter". Empty when not filterable. */
  readonly label: string;
  readonly value: string;
}

export interface ColumnFilters {
  isFilteringEnabled(): boolean;
  setEnableFiltering(enabled: boolean): void;
  /** True only when filtering is enabled and showFilterRow is true. */
  isFilterRowVisible(): boolean;
  setShowFilterRow(show: boolean): void;
  isColumnFilterable(columnId: string): boolean;
  setColumnFilterable(columnId: string, filterable: boolean): void;
  /** Filter row cells in column order. Empty while the row is not visible. */
  getFilterRow(): readonly FilterRowCell[];
  /** Stored filter text of a column, even while filtering is disabled. */
  getFilter(columnId: string): string;
  /** Commits text for a column. Empty text clears it. Unknown ids throw. */
  setFilter(columnId: string, text: string): void;
  clearFilters(): void;
  /** Applied filter text by column id. Empty while filtering is disabled. */
  getActiveFilters(): Readonly<Record<string, string>>;
  getDisplayedRowCount(): number;
  /** Polite live-region text, e.g. "3 of 200 rows". */
  getResultAnnouncement(): string;
  dispose(): void;
}

const cellText = (value: unknown): string =>
  typeof value === 'string'
    ? value
    : typeof value === 'number' ||
        typeof value === 'boolean' ||
        typeof value === 'bigint'
      ? String(value)
      : (JSON.stringify(value) ?? '');

/**
 * Opt-in per-column text filtering. Each filter is a typed `contains` leaf
 * (see `validateFilterLeaf`), combined with AND into the grid pipeline filter.
 * It replaces any `filter` or `filterText` already set on the pipeline and keeps
 * grouping and paging. Hiding a column does not remove its filter.
 */
export function createColumnFilters<TRow extends object>(
  api: GridApi<TRow>,
  options: ColumnFilterOptions = {},
): ColumnFilters {
  const columns = api.getColumns();
  const known = new Set(columns.map((column) => column.id));
  const names = new Map<string, string>();
  const optOut = new Set<string>();
  for (const def of options.columnDefs ?? []) {
    if (!known.has(def.id))
      throw new Error(`columnDefs: unknown column "${def.id}"`);
    if (def.headerName !== undefined) names.set(def.id, def.headerName);
    if (def.filterable === false) optOut.add(def.id);
  }
  let enabled = options.enableFiltering === true;
  let showRow = options.showFilterRow !== false;
  let disposed = false;
  const stored = new Map<string, string>();
  const requireColumn = (id: string) => {
    if (!known.has(id)) throw new Error(`unknown column "${id}"`);
  };
  const filterable = (id: string) => !optOut.has(id);
  const active = (): Record<string, string> => {
    const result: Record<string, string> = {};
    if (!enabled) return result;
    for (const column of columns) {
      const text = stored.get(column.id);
      if (text && filterable(column.id)) result[column.id] = text;
    }
    return result;
  };
  const signature = (filters: Record<string, string>) =>
    JSON.stringify(filters);
  let applied = '{}';

  const apply = (): void => {
    if (disposed || api.isDisposed()) return;
    const filters = active();
    const next = signature(filters);
    const leaves = Object.entries(filters).map(([columnId, text]) => {
      const result = validateFilterLeaf(
        { field: columnId, op: 'contains', value: text },
        { [columnId]: { type: 'string' } },
      );
      return result.leaf as FilterLeaf;
    });
    const rest: Record<string, unknown> = { ...api.getState().query.pipeline };
    delete rest.filter;
    delete rest.filterText;
    const pipeline: GridPipeline<TRow> = leaves.length
      ? {
          ...rest,
          filter: (row) =>
            leaves.every((leaf) => {
              const raw = api.getCellValue(row, leaf.field);
              if (raw === null || raw === undefined) return false;
              return evaluateFilterLeaf(leaf, cellText(raw), 'string');
            }),
        }
      : rest;
    if (next === applied) return;
    const changed = next !== applied;
    applied = next;
    api.setPipeline(pipeline);
    api.flush();
    if (changed)
      options.onFilterChanged?.({
        filters,
        displayedRowCount: api.getRowCount(),
      });
  };

  const controller: ColumnFilters = {
    isFilteringEnabled: () => enabled,
    setEnableFiltering(value) {
      enabled = value;
      apply();
    },
    isFilterRowVisible: () => enabled && showRow,
    setShowFilterRow(value) {
      showRow = value;
    },
    isColumnFilterable(id) {
      requireColumn(id);
      return filterable(id);
    },
    setColumnFilterable(id, value) {
      requireColumn(id);
      if (value) optOut.delete(id);
      else optOut.add(id);
      apply();
    },
    getFilterRow() {
      if (!enabled || !showRow) return [];
      return columns.map((column) => {
        const can = filterable(column.id);
        return {
          columnId: column.id,
          filterable: can,
          label: can ? `${names.get(column.id) ?? column.id} filter` : '',
          value: can ? (stored.get(column.id) ?? '') : '',
        };
      });
    },
    getFilter(id) {
      requireColumn(id);
      return stored.get(id) ?? '';
    },
    setFilter(id, text) {
      requireColumn(id);
      if (text) stored.set(id, text);
      else stored.delete(id);
      apply();
    },
    clearFilters() {
      stored.clear();
      apply();
    },
    getActiveFilters: active,
    getDisplayedRowCount: () => api.getRowCount(),
    getResultAnnouncement() {
      const total = api.getState().rows.length;
      return `${api.getRowCount()} of ${total} rows`;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
    },
  };
  api.onDispose(() => controller.dispose());
  apply();
  return controller;
}
