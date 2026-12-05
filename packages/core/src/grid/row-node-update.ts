import { GridConfigError, type GridApi } from './create-grid.js';
import type { SetValueResult, ValueSetters } from './value-setters.js';

export interface UpdatableRowNode<TRow extends object> {
  readonly id: string;
  readonly index: number;
  readonly data: TRow;
  /** Replaces the whole row and refreshes it. Fires onRowDataChanged. A different id is refused with a warning. */
  setData(data: TRow): boolean;
  /** Runs parser and setter, fires onCellValueChanged with source 'api'. */
  setDataValue(columnId: string, value: unknown): SetValueResult;
  /** Merges fields and refreshes the row without firing edit events. */
  updateData(patch: Partial<TRow>): boolean;
}

export interface RowDataChangedEvent {
  readonly rowId: string;
  readonly source: 'api';
  readonly kind: 'setData';
}

export interface RowNodeUpdateOptions<TRow extends object> {
  readonly getRowId: (row: TRow, index: number) => string | number;
  readonly setters?: ValueSetters;
  readonly onRowDataChanged?: (event: RowDataChangedEvent) => void;
  readonly onWarning?: (message: string) => void;
}

export interface RowNodeUpdates<TRow extends object> {
  getRowNode(id: string): UpdatableRowNode<TRow> | undefined;
}

/**
 * Targeted row updates without transactions. Each update replaces the row
 * immutably, so the grid re-evaluates sort and filter for every update
 * (documented policy) while identity, focus and selection follow the row id.
 */
export function createRowNodeUpdates<TRow extends object>(
  api: GridApi<TRow>,
  options: RowNodeUpdateOptions<TRow>,
): RowNodeUpdates<TRow> {
  if (typeof options?.getRowId !== 'function')
    throw new GridConfigError('getRowId', 'expected a function');
  const warn = (m: string) =>
    options.onWarning ? options.onWarning(m) : console.warn(m);
  const replace = (id: string, make: (old: TRow) => TRow): boolean => {
    const node = api.getRowNode(id);
    if (!node) return false;
    const next = make(node.data);
    if (String(options.getRowId(next, node.index)) !== id) {
      warn(`Row data for "${id}" has a different id. The update was refused.`);
      return false;
    }
    const rows = api.getState().rows.slice();
    rows[node.index] = next;
    api.setRows(rows);
    api.flush();
    return true;
  };
  return {
    getRowNode(id) {
      const node = api.getRowNode(id);
      if (!node) return undefined;
      return {
        id: node.id,
        index: node.index,
        data: node.data,
        setData(data) {
          if (data === null || typeof data !== 'object')
            throw new GridConfigError('data', 'expected an object');
          const done = replace(id, () => data);
          if (done)
            options.onRowDataChanged?.({
              rowId: id,
              source: 'api',
              kind: 'setData',
            });
          return done;
        },
        setDataValue(columnId, value) {
          if (!options.setters)
            throw new GridConfigError('setters', 'no value setters configured');
          return options.setters.setDataValue(id, columnId, value, 'api');
        },
        updateData(patch) {
          return replace(id, (old) => ({ ...old, ...patch }));
        },
      };
    },
  };
}
