import type { GridApi } from './create-grid.js';
import { evaluateFilterLeaf, validateFilterLeaf } from './filter-nodes.js';
import type { FilterLeaf } from './filter-nodes.js';
import type { GridPipeline } from './pipeline.js';
import {
  createNumberParser,
  matchNumber,
  numberFilterOperators,
  type InRangeInclusive,
  type NumberFilterModel,
  type NumberFilterOperator,
  type NumberFilterParams,
} from './number-filter.js';

export type FilterOperator = TextFilterOperator | NumberFilterOperator;
export type FilterModel = TextFilterModel | NumberFilterModel;
/** Why a typed value is not applied. */
export type FilterInputError = 'unparseable' | 'range';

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

interface ColumnFilterBase {
  readonly id: string;
  /** Text used in the accessible name of the filter input. Defaults to the id. */
  readonly headerName?: string;
  /** Set false to leave the column out of the filter row and of filtering. Defaults to true. */
  readonly filterable?: boolean;
}

export type ColumnFilterDef = ColumnFilterBase &
  (
    | {
        /** Defaults to 'text'. */
        readonly filterType?: 'text';
        readonly filterParams?: TextFilterParams;
      }
    | {
        readonly filterType: 'number';
        readonly filterParams?: NumberFilterParams;
      }
  );

export interface FilterChanged {
  /** Active filter text by column id, only for filterable columns. */
  readonly filters: Readonly<Record<string, string>>;
  /** Active filter models by column id. */
  readonly models: Readonly<Record<string, FilterModel>>;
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
  readonly operator: FilterOperator;
  readonly type: 'text' | 'number';
  /** Operators the menu offers. Empty when not filterable. */
  readonly operators: readonly FilterOperator[];
  /** Text of the second input, only used by the number inRange operator. */
  readonly valueTo: string;
  /** True when a second 'To' input is needed (number inRange). */
  readonly range: boolean;
  /** Accessible name of the 'To' input, or an empty string. */
  readonly labelTo: string;
  /** Set when the typed value is not applied. */
  readonly error: FilterInputError | undefined;
  /** Human-readable text for `error`, for an aria-describedby message. */
  readonly errorMessage: string;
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
  getAvailableOperators(columnId: string): readonly FilterOperator[];
  getFilterOperator(columnId: string): FilterOperator;
  /** Changes the operator and re-evaluates the current value. Throws for an operator the column does not offer. */
  setFilterOperator(columnId: string, operator: FilterOperator): void;
  /** Commits the upper bound text of a number inRange filter. */
  setFilterTo(columnId: string, text: string): void;
  /** Why the typed value of a column is not applied, or undefined. The previous valid filter stays applied. */
  getFilterError(columnId: string): FilterInputError | undefined;
  /** The `{ type, operator, value }` model of a column, or undefined when it has no value. */
  getFilterModel(columnId: string): FilterModel | undefined;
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

const labelOf = (operator: string): string =>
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

interface ColumnConfig {
  readonly type: 'text' | 'number';
  readonly operators: readonly FilterOperator[];
  readonly trim: boolean;
  readonly format: (value: unknown) => string;
  readonly parse: (text: string) => number | undefined;
  readonly cellNumber: (value: unknown) => number | undefined;
  readonly inclusive: InRangeInclusive;
  readonly epsilon: number;
}

const textDefaults: ColumnConfig = {
  type: 'text',
  operators: textFilterOperators,
  trim: false,
  format: formatCell,
  parse: () => undefined,
  cellNumber: () => undefined,
  inclusive: 'both',
  epsilon: 0,
};

/**
 * Opt-in per-column filtering with a text type and a number type. Text filters
 * use `evaluateFilterLeaf` (contains, startsWith) or a case-insensitive
 * comparison (the other operators), number filters use numeric comparison with
 * locale-aware parsing. Columns combine with AND into the grid pipeline filter.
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
  const config = new Map<string, ColumnConfig>();
  const operatorOf = new Map<string, FilterOperator>();
  const warn = (message: string) => {
    if (options.onWarning) options.onWarning(message);
    else if (typeof console !== 'undefined') console.warn(message);
  };
  const pickOperators = <T extends FilterOperator>(
    id: string,
    all: readonly T[],
    given: readonly T[] | undefined,
    initial: T | undefined,
  ): { operators: readonly T[]; initial: T } => {
    let operators = all;
    if (given) {
      const valid = given.filter((o) => all.includes(o));
      if (!valid.length)
        warn(
          `columnDefs[${id}].filterParams.operators is empty, all operators are offered`,
        );
      else operators = [...new Set(valid)];
    }
    if (initial !== undefined && !operators.includes(initial))
      throw new Error(
        `columnDefs[${id}].filterParams.defaultOperator "${initial}" is not an available operator`,
      );
    return { operators, initial: initial ?? (operators[0] as T) };
  };
  for (const def of options.columnDefs ?? []) {
    if (!known.has(def.id))
      throw new Error(`columnDefs: unknown column "${def.id}"`);
    if (def.headerName !== undefined) names.set(def.id, def.headerName);
    if (def.filterable === false) optOut.add(def.id);
    if (def.filterType === 'number') {
      const params = def.filterParams;
      const { operators, initial } = pickOperators(
        def.id,
        numberFilterOperators,
        params?.operators,
        params?.defaultOperator,
      );
      const parse =
        params?.numberParser ??
        createNumberParser(
          params?.locale ?? 'en-US',
          params?.allowedCharPattern,
        );
      config.set(def.id, {
        ...textDefaults,
        type: 'number',
        operators,
        parse: (text) => {
          const value = parse(text);
          return value === undefined || Number.isNaN(value) ? undefined : value;
        },
        cellNumber: (value) => {
          if (typeof value === 'number') return value;
          if (typeof value === 'string')
            return params?.numberParser
              ? params.numberParser(value)
              : value.trim()
                ? Number(value)
                : undefined;
          return undefined;
        },
        inclusive: params?.inRangeInclusive ?? 'both',
        epsilon: params?.epsilon ?? 0,
      });
      operatorOf.set(def.id, initial);
    } else {
      const params = def.filterParams;
      const { operators, initial } = pickOperators(
        def.id,
        textFilterOperators,
        params?.operators,
        params?.defaultOperator,
      );
      config.set(def.id, {
        ...textDefaults,
        operators,
        trim: params?.trimInput === true,
        format: params?.valueFormatter ?? formatCell,
      });
      operatorOf.set(def.id, initial);
    }
  }
  const configOf = (id: string): ColumnConfig => config.get(id) ?? textDefaults;
  const operatorFor = (id: string): FilterOperator =>
    operatorOf.get(id) ?? configOf(id).operators[0] ?? 'contains';
  let enabled = options.enableFiltering === true;
  let showRow = options.showFilterRow !== false;
  let disposed = false;
  const stored = new Map<string, string>();
  const storedTo = new Map<string, string>();
  const errors = new Map<string, FilterInputError>();
  const lastGood = new Map<string, NumberFilterModel>();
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
  /** Parses a number column. A failed parse keeps the last valid model applied. */
  const numberModel = (id: string): NumberFilterModel | undefined => {
    const settings = configOf(id);
    const operator = operatorFor(id) as NumberFilterOperator;
    const text = stored.get(id) ?? '';
    const to = storedTo.get(id) ?? '';
    errors.delete(id);
    if (!text) {
      lastGood.delete(id);
      return undefined;
    }
    const value = settings.parse(text);
    if (value === undefined) {
      errors.set(id, 'unparseable');
      return lastGood.get(id);
    }
    if (operator !== 'inRange') {
      const model: NumberFilterModel = { type: 'number', operator, value };
      lastGood.set(id, model);
      return model;
    }
    if (!to) return undefined;
    const valueTo = settings.parse(to);
    if (valueTo === undefined) {
      errors.set(id, 'unparseable');
      return lastGood.get(id);
    }
    if (value > valueTo) {
      errors.set(id, 'range');
      return lastGood.get(id);
    }
    const model: NumberFilterModel = {
      type: 'number',
      operator,
      value,
      valueTo,
    };
    lastGood.set(id, model);
    return model;
  };
  const models = (): Record<string, FilterModel> => {
    const result: Record<string, FilterModel> = {};
    for (const [id, value] of Object.entries(active())) {
      if (configOf(id).type === 'number') {
        const model = numberModel(id);
        if (model) result[id] = model;
      } else
        result[id] = {
          type: 'text',
          operator: operatorFor(id) as TextFilterOperator,
          value,
        };
    }
    return result;
  };
  const signature = (current: Record<string, FilterModel>) =>
    JSON.stringify(current);
  let applied = '{}';

  const apply = (): void => {
    if (disposed || api.isDisposed()) return;
    const filters = active();
    for (const id of [...errors.keys()]) if (!filters[id]) errors.delete(id);
    const current = models();
    const next = signature(current);
    const entries = Object.entries(current);
    const leaves = entries.map(([columnId, model]) => {
      const settings = configOf(columnId);
      if (model.type === 'number')
        return {
          field: columnId,
          test: (raw: unknown): boolean => {
            if (raw === null || raw === undefined)
              return model.operator === 'notEquals';
            const cell = settings.cellNumber(raw);
            return cell === undefined
              ? false
              : matchNumber(model, cell, settings.inclusive, settings.epsilon);
          },
        };
      const result = validateFilterLeaf(
        { field: columnId, op: 'contains', value: model.value },
        { [columnId]: { type: 'string' } },
      );
      const value = (result.leaf as FilterLeaf).value as string;
      return {
        field: columnId,
        test: (raw: unknown): boolean =>
          matchText(
            model.operator,
            columnId,
            value,
            raw === null || raw === undefined
              ? undefined
              : settings.format(raw),
          ),
      };
    });
    const rest: Record<string, unknown> = { ...api.getState().query.pipeline };
    delete rest.filter;
    delete rest.filterText;
    const pipeline: GridPipeline<TRow> = leaves.length
      ? {
          ...rest,
          filter: (row) =>
            leaves.every((leaf) =>
              leaf.test(api.getCellValue(row, leaf.field)),
            ),
        }
      : rest;
    if (next === applied) return;
    applied = next;
    api.setPipeline(pipeline);
    api.flush();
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
        const id = column.id;
        const can = filterable(id);
        const settings = configOf(id);
        const name = names.get(id) ?? id;
        const operator = operatorFor(id);
        const range =
          can && settings.type === 'number' && operator === 'inRange';
        const error = can ? errors.get(id) : undefined;
        return {
          columnId: id,
          filterable: can,
          type: settings.type,
          label: !can ? '' : range ? `${name} filter from` : `${name} filter`,
          labelTo: range ? `${name} filter to` : '',
          value: can ? (stored.get(id) ?? '') : '',
          valueTo: can ? (storedTo.get(id) ?? '') : '',
          range,
          error,
          errorMessage:
            error === 'range'
              ? 'From must not be greater than To'
              : error === 'unparseable'
                ? 'Enter a valid number'
                : '',
          operator,
          operators: can ? settings.operators : [],
          operatorLabel: can
            ? `Filter operator for ${name}: ${labelOf(operator)}`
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
      const value = configOf(id).trim ? text.trim() : text;
      if (value) stored.set(id, value);
      else stored.delete(id);
      apply();
    },
    setFilterTo(id, text) {
      requireColumn(id);
      if (text) storedTo.set(id, text);
      else storedTo.delete(id);
      apply();
    },
    getFilterError(id) {
      requireColumn(id);
      return errors.get(id);
    },
    getAvailableOperators(id) {
      requireColumn(id);
      return configOf(id).operators;
    },
    getFilterOperator(id) {
      requireColumn(id);
      return operatorFor(id);
    },
    setFilterOperator(id, operator) {
      requireColumn(id);
      if (!configOf(id).operators.includes(operator))
        throw new Error(`operator "${operator}" is not available for "${id}"`);
      operatorOf.set(id, operator);
      apply();
    },
    getFilterModel(id) {
      requireColumn(id);
      if (configOf(id).type === 'number') {
        const text = stored.get(id);
        if (!text) return undefined;
        return numberModel(id);
      }
      const value = stored.get(id);
      return value
        ? {
            type: 'text',
            operator: operatorFor(id) as TextFilterOperator,
            value,
          }
        : undefined;
    },
    clearFilters() {
      stored.clear();
      storedTo.clear();
      errors.clear();
      lastGood.clear();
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
