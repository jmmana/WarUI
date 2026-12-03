import type { GridApi } from './create-grid.js';

export interface RowDataUpdated {
  /** Rows whose id (or position without getRowId) is new. */
  readonly added: number;
  /** Rows whose object reference changed. */
  readonly updated: number;
  readonly removed: number;
  /** Rows that kept their reference and were not refreshed. */
  readonly unchanged: number;
  /** True when the grid was rebound. False when nothing changed. */
  readonly applied: boolean;
  /** True when row identity is available, so scroll can be kept. */
  readonly scrollPreserved: boolean;
  /** Set when the focused row was removed and focus moved to the nearest survivor. */
  readonly focusMoved?: {
    readonly from: string;
    readonly to: string;
  };
}

export interface ImmutableDataOptions<TRow extends object> {
  /** Reference-equality mode. Defaults to true. When false every call rebinds. */
  readonly immutableData?: boolean;
  readonly getRowId?: (row: TRow, index: number) => string | number;
  readonly onRowDataUpdated?: (event: RowDataUpdated) => void;
}

export interface ImmutableData<TRow extends object> {
  /** Applies a replacement array. The same reference does nothing. */
  setRowData(rows: readonly TRow[]): void;
}

/**
 * Reconciles immutable row replacements by reference. Unchanged row objects
 * are reported as unchanged and an identical array does not rebind the grid.
 */
export function createImmutableData<TRow extends object>(
  api: GridApi<TRow>,
  options: ImmutableDataOptions<TRow> = {},
): ImmutableData<TRow> {
  let last: readonly TRow[] | undefined;
  const getId = options.getRowId;
  const idOf = (row: TRow, index: number) =>
    String(getId ? getId(row, index) : index);
  return {
    setRowData(next) {
      if (!Array.isArray(next)) throw new TypeError('rows: expected an array');
      if (next === last) return;
      last = next;
      const prev = api.getState().rows;
      const prevIds = prev.map(idOf);
      const nextIds = next.map(idOf);
      const prevMap = new Map<string, TRow>();
      prev.forEach((row, i) => prevMap.set(prevIds[i] as string, row));
      const nextSet = new Set(nextIds);
      let added = 0;
      let updated = 0;
      next.forEach((row, i) => {
        const id = nextIds[i] as string;
        if (!prevMap.has(id)) added++;
        else if (prevMap.get(id) !== row) updated++;
      });
      const removed = prevIds.filter((id) => !nextSet.has(id)).length;
      const unchanged = next.length - added - updated;
      const identical =
        prev.length === next.length && prev.every((row, i) => row === next[i]);
      const rebind = options.immutableData === false || !identical;
      const base = {
        added,
        updated,
        removed,
        unchanged,
        applied: rebind,
        scrollPreserved: getId !== undefined,
      };
      if (!rebind) {
        options.onRowDataUpdated?.(base);
        return;
      }
      const focused = api.getFocusedCell();
      api.setRows(next);
      let focusMoved: RowDataUpdated['focusMoved'];
      if (focused && !api.getFocusedCell() && next.length) {
        const at = prevIds.indexOf(focused.rowId);
        const survives = (id: string) => nextSet.has(id);
        const target =
          prevIds.slice(at + 1).find(survives) ??
          prevIds.slice(0, Math.max(at, 0)).reverse().find(survives);
        if (target !== undefined) {
          api.setFocusedCell({ rowId: target, columnId: focused.columnId });
          focusMoved = { from: focused.rowId, to: target };
        }
      }
      options.onRowDataUpdated?.({
        ...base,
        ...(focusMoved && { focusMoved }),
      });
    },
  };
}
