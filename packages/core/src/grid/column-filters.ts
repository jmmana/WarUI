import type { GridApi } from './create-grid.js';
import { evaluateFilterLeaf, validateFilterLeaf } from './filter-nodes.js';
import type { FilterLeaf } from './filter-nodes.js';
import type { GridPipeline } from './pipeline.js';

export const textFilterOperators = [
  'contains',
  'notContains',
  'equals',
  'notEquals',
  'startsWith',
  'endsWith',
] as const;
export type TextFilterOperator = (typeof textFilterOperators)[number];

export interface TextFilterParams {
  /** Operators offered in the menu, in order. Defaults to all six. An empty list warns and falls back to all. */
  readonly operators?: readonly TextFilterOperator[];
  /** Initial operator. Defaults to the first available operator, usually `contains`. */
  readonly defaultOperator?: TextFilterOperator;
  /** Trim leading and trailing whitespace from typed text. Defaults to false (whitespace is kept). */
  readonly trimInput?: boolean;
  /** Formats non-string cell values for matching. Defaults to `toString`-style conversion. */
  readonly valueFormatter?: (value: unknown) => string;
}

/** The active filter of one column: `{ type, operator, value }`. */
export interface TextFilterModel {
  readonly type: 'text';
  readonly operator: TextFilterOperator;
  readonly value: string;
}

export interface ColumnFilterDef {
  readonly id: string;
  /** Text used in the accessible name of the filter input. Defaults to the id. */
  readonly headerName?: string;
  /** Set false to leave the column out of the filter row and of filtering. Defaults to true. */
  readonly filterable?: boolean;
  /** The only filter type so far. */
  readonly filterType?: 'text';
  readonly filterParams?: TextFilterParams;
}

export interface FilterChanged {
  /** Active filter text by column id, only for filterable columns. */
  readonly filters: Readonly<Record<string, string>>;
  /** Active filter models by column id. */
  readonly models: Readonly<Record<string, TextFilterModel>>;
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
  /** Receives configuration warnings, for example an empty operator list. Defaults to console.warn in development. */
  readonly onWarning?: (message: string) => void;
}

/** One cell of the filter row, with an empty inert cell for non-filterable columns. */
export interface FilterRowCell {
  readonly columnId: string;
  readonly filterable: boolean;
  /** Accessible name of the input, e.g. "Priority filter". Empty when not filterable. */
  readonly label: string;
  readonly value: string;
  /** Selected operator. */
  readonly operator: TextFilterOperator;
  /** Operators the menu offers. Empty when not filterable. */
  readonly operators: readonly TextFilterOperator[];
  /** Accessible name of the operator button, e.g. "Filter operator for Email: contains". */
  readonly operatorLabel: string;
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
  /** Operators offered for a column. */
  getAvailableOperators(columnId: string): readonly TextFilterOperator[];
  getFilterOperator(columnId: string): TextFilterOperator;
  /** Changes the operator and re-evaluates the current value. Throws for an operator the column does not offer. */
  setFilterOperator(columnId: string, operator: TextFilterOperator): void;
  /** The `{ type, operator, value }` model of a column, or undefined when it has no value. */
  getFilterModel(columnId: string): TextFilterModel | undefined;
  clearFilters(): void;
  /** Applied filter text by column id. Empty while filtering is disabled. */
  getActiveFilters(): Readonly<Record<string, string>>;
  getDisplayedRowCount(): number;
  /** Polite live-region text, e.g. "3 of 200 rows". */
  getResultAnnouncement(): string;
  dispose(): void;
}

const formatCell = (value: unknown): string =>
  typeof value === 'string'
    ? value
    : typeof value === 'number' ||
        typeof value === 'boolean' ||
        typeof value === 'bigint'
      ? String(value)
      : (JSON.stringify(value) ?? '');

const labelOf = (operator: TextFilterOperator): string =>
  operator.replace(/[A-Z]/g, (c) => ` ${c.toLowerCase()}`);

/** Truth table for one operator. Blank (null or undefined) cells only match the negated operators. */
function matchText(
  operator: TextFilterOperator,
  field: string,
  value: string,
  cell: string | undefined,
): boolean {
  if (cell === undefined)
    return operator === 'notContains' || operator === 'notEquals';
  const lower = cell.toLowerCase();
  const query = value.toLowerCase();
  switch (operator) {
    case 'contains':
    case 'startsWith':
      return evaluateFilterLeaf(
        { field, op: operator, value } satisfies FilterLeaf,
        cell,
        'string',
      );
    case 'notContains':
      return !lower.includes(query);
    case 'equals':
      return lower === query;
    case 'notEquals':
      return lower !== query;
    case 'endsWith':
      return lower.endsWith(query);
  }
}

/**
 * Opt-in per-column text filtering. Each filter is a typed leaf evaluated with
 * `evaluateFilterLeaf` (contains, startsWith) or a case-insensitive comparison
 * (the other operators), combined with AND into the grid pipeline filter.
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
  const params = new Map<
    string,
    {
      operators: readonly TextFilterOperator[];
      trim: boolean;
      format: (value: unknown) => string;
    }
  >();
  const operatorOf = new Map<string, TextFilterOperator>();
  const warn = (message: string) => {
    if (options.onWarning) options.onWarning(message);
    else if (typeof console !== 'undefined') console.warn(message);
  };
  for (const def of options.columnDefs ?? []) {
    if (!known.has(def.id))
      throw new Error(`columnDefs: unknown column "${def.id}"`);
    if (def.headerName !== undefined) names.set(def.id, def.headerName);
    if (def.filterable === false) optOut.add(def.id);
    const given = def.filterParams?.operators;
    let operators: readonly TextFilterOperator[] = textFilterOperators;
    if (given) {
      const valid = given.filter((o) => textFilterOperators.includes(o));
      if (!valid.length)
        warn(
          `columnDefs[${def.id}].filterParams.operators is empty, all operators are offered`,
        );
      else operators = [...new Set(valid)];
    }
    const initial = def.filterParams?.defaultOperator;
    if (initial !== undefined && !operators.includes(initial))
      throw new Error(
        `columnDefs[${def.id}].filterParams.defaultOperator "${initial}" is not an available operator`,
      );
    params.set(def.id, {
      operators,
      trim: def.filterParams?.trimInput === true,
      format: def.filterParams?.valueFormatter ?? formatCell,
    });
    operatorOf.set(def.id, initial ?? operators[0] ?? 'contains');
  }
  const paramsOf = (id: string) =>
    params.get(id) ?? {
      operators: textFilterOperators,
      trim: false,
      format: formatCell,
    };
  const operatorFor = (id: string): TextFilterOperator =>
    operatorOf.get(id) ?? 'contains';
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
  const models = (): Record<string, TextFilterModel> => {
    const result: Record<string, TextFilterModel> = {};
    for (const [id, value] of Object.entries(active()))
      result[id] = { type: 'text', operator: operatorFor(id), value };
    return result;
  };
  const signature = (current: Record<string, TextFilterModel>) =>
    JSON.stringify(current);
  let applied = '{}';

  const apply = (): void => {
    if (disposed || api.isDisposed()) return;
    const filters = active();
    const current = models();
    const next = signature(current);
    const leaves = Object.entries(current).map(([columnId, model]) => {
      const result = validateFilterLeaf(
        { field: columnId, op: 'contains', value: model.value },
        { [columnId]: { type: 'string' } },
      );
      return {
        field: columnId,
        operator: model.operator,
        value: (result.leaf as FilterLeaf).value as string,
        format: paramsOf(columnId).format,
      };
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
              return matchText(
                leaf.operator,
                leaf.field,
                leaf.value,
                raw === null || raw === undefined
                  ? undefined
                  : leaf.format(raw),
              );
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
        models: current,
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
          operator: operatorFor(column.id),
          operators: can ? paramsOf(column.id).operators : [],
          operatorLabel: can
            ? `Filter operator for ${names.get(column.id) ?? column.id}: ${labelOf(operatorFor(column.id))}`
            : '',
        };
      });
    },
    getFilter(id) {
      requireColumn(id);
      return stored.get(id) ?? '';
    },
    setFilter(id, text) {
      requireColumn(id);
      const value = paramsOf(id).trim ? text.trim() : text;
      if (value) stored.set(id, value);
      else stored.delete(id);
      apply();
    },
    getAvailableOperators(id) {
      requireColumn(id);
      return paramsOf(id).operators;
    },
    getFilterOperator(id) {
      requireColumn(id);
      return operatorFor(id);
    },
    setFilterOperator(id, operator) {
      requireColumn(id);
      if (!paramsOf(id).operators.includes(operator))
        throw new Error(`operator "${operator}" is not available for "${id}"`);
      operatorOf.set(id, operator);
      apply();
    },
    getFilterModel(id) {
      requireColumn(id);
      const value = stored.get(id);
      return value
        ? { type: 'text', operator: operatorFor(id), value }
        : undefined;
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
