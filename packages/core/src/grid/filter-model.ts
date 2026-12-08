import { GridConfigError, type GridApi } from './create-grid.js';
import { formatCellText } from './local-data.js';

/** One column condition: a "contains" text match or a set of allowed values. */
export type GridColumnCondition =
  | { readonly type: 'text'; readonly value: string }
  | { readonly type: 'set'; readonly values: readonly string[] };

/** Serialisable filter model: quick search plus one condition per column. */
export interface GridFilterState {
  readonly quick: string;
  readonly columns: Readonly<Record<string, GridColumnCondition>>;
}

export interface GridFilterModelOptions {
  /** Server-side filtering: keep and report the model without filtering rows. */
  readonly manual?: boolean;
}

/** Programmatic filter model with change events (GRID-A10-F09, F16, F21). */
export interface GridFilterController {
  getModel(): GridFilterState;
  /** Replaces the whole model. `{}` clears it. */
  setModel(model: Partial<GridFilterState>): void;
  /** Sets or removes (undefined or empty text) the condition of one column. */
  setColumn(columnId: string, condition: GridColumnCondition | undefined): void;
  /** Global search: every word must appear in some visible column. */
  setQuickSearch(text: string): void;
  /** Sorted distinct cell texts of a column over all rows, for set filters. */
  getDistinctValues(columnId: string): readonly string[];
  subscribe(listener: (model: GridFilterState) => void): () => void;
  dispose(): void;
}

/**
 * Drives `pipeline.filter` of the grid, so do not combine it with
 * `createColumnFilters` on the same instance.
 */
export function createGridFilterModel<TRow extends object>(
  api: GridApi<TRow>,
  options: GridFilterModelOptions = {},
): GridFilterController {
  const listeners = new Set<(model: GridFilterState) => void>();
  let model: GridFilterState = { quick: '', columns: {} };
  const text = (row: TRow, id: string) =>
    formatCellText(api.getCellValue(row, id));
  const check = (id: string) => {
    if (!api.getColumns().some((column) => column.id === id))
      throw new GridConfigError('columnId', `unknown column "${id}"`);
  };

  const predicate = (): ((row: TRow) => boolean) | undefined => {
    const words = model.quick.toLowerCase().split(/\s+/).filter(Boolean);
    const conditions = Object.entries(model.columns);
    if (!words.length && !conditions.length) return undefined;
    const searched = api.getColumns().filter((column) => !column.hidden);
    const sets = new Map(
      conditions.flatMap(([id, c]) =>
        c.type === 'set' ? [[id, new Set(c.values)] as const] : [],
      ),
    );
    return (row) =>
      conditions.every(([id, condition]) =>
        condition.type === 'set'
          ? sets.get(id)?.has(text(row, id)) === true
          : text(row, id).toLowerCase().includes(condition.value.toLowerCase()),
      ) &&
      words.every((word) =>
        searched.some((column) =>
          text(row, column.id).toLowerCase().includes(word),
        ),
      );
  };

  const commit = (next: GridFilterState) => {
    if (JSON.stringify(next) === JSON.stringify(model)) return;
    model = Object.freeze(next);
    if (!options.manual) {
      const rest: Record<string, unknown> = {
        ...api.getState().query.pipeline,
      };
      delete rest.filter;
      delete rest.filterText;
      const filter = predicate();
      api.setPipeline(filter ? { ...rest, filter } : rest);
      api.flush();
    }
    for (const listener of [...listeners]) listener(model);
  };

  const clean = (
    columns: GridFilterState['columns'],
  ): GridFilterState['columns'] => {
    const result: Record<string, GridColumnCondition> = {};
    for (const [id, condition] of Object.entries(columns)) {
      check(id);
      // An empty set is meaningful (nothing selected); empty text is not.
      if (condition.type === 'set')
        result[id] = { type: 'set', values: [...condition.values] };
      else if (condition.value) result[id] = { ...condition };
    }
    return result;
  };

  return {
    getModel: () => model,
    setModel(next) {
      commit({ quick: next.quick ?? '', columns: clean(next.columns ?? {}) });
    },
    setColumn(id, condition) {
      check(id);
      const columns = { ...model.columns };
      delete columns[id];
      if (condition) columns[id] = condition;
      commit({ quick: model.quick, columns: clean(columns) });
    },
    setQuickSearch(quick) {
      commit({ quick, columns: model.columns });
    },
    getDistinctValues(id) {
      check(id);
      return [...new Set(api.getState().rows.map((row) => text(row, id)))].sort(
        (a, b) => a.localeCompare(b, undefined, { numeric: true }),
      );
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    dispose: () => listeners.clear(),
  };
}
