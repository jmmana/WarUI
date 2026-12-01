import { GridConfigError, type GridApi } from './create-grid.js';
import type { RowNode } from './identity.js';

/** A transaction of row changes. Only `add` is supported so far. */
export interface RowDataTransaction<TRow extends object> {
  /** Rows to insert. */
  readonly add?: readonly TRow[];
  /** Source index to insert at. Omitted or beyond the length appends. */
  readonly addIndex?: number | undefined;
}

/** An added row that was rejected, with its position in the input. */
export interface RejectedRow {
  readonly id: string;
  readonly inputIndex: number;
  readonly reason: 'duplicate-id';
}

export interface RowNodeTransaction<TRow extends object> {
  /** Created nodes in input order. */
  readonly add: readonly RowNode<TRow>[];
  readonly rejected: readonly RejectedRow[];
}

export interface RowTransactionsOptions<TRow extends object> {
  /** Must be the same identity function the grid uses. */
  readonly getRowId: (row: TRow, index: number) => string | number;
  /** Fires with the count when at least one row was added (for a polite 'N rows added' announcement). */
  readonly onRowsAdded?: (count: number) => void;
}

export interface RowTransactions<TRow extends object> {
  applyTransaction(
    transaction: RowDataTransaction<TRow>,
  ): RowNodeTransaction<TRow>;
}

/**
 * Inserts rows without rebinding the dataset by hand. Existing rows keep
 * their identity, so selection, focus and scroll follow row ids. A row whose
 * id already exists, or repeats within the add list, is rejected and reported.
 */
export function createRowTransactions<TRow extends object>(
  api: GridApi<TRow>,
  options: RowTransactionsOptions<TRow>,
): RowTransactions<TRow> {
  if (typeof options?.getRowId !== 'function')
    throw new GridConfigError('getRowId', 'expected a function');
  const getId = options.getRowId;
  return {
    applyTransaction(transaction) {
      const add: unknown = transaction?.add;
      if (add !== undefined && !Array.isArray(add))
        throw new GridConfigError('add', 'expected an array');
      const input = (add ?? []) as readonly TRow[];
      const rows = api.getState().rows;
      const seen = new Set(rows.map((row, i) => String(getId(row, i))));
      const accepted: { id: string; row: TRow }[] = [];
      const rejected: RejectedRow[] = [];
      input.forEach((row, inputIndex) => {
        const id = String(getId(row, rows.length + accepted.length));
        if (seen.has(id)) {
          rejected.push({ id, inputIndex, reason: 'duplicate-id' });
          return;
        }
        seen.add(id);
        accepted.push({ id, row });
      });
      if (!accepted.length) return { add: [], rejected };
      const requested = transaction.addIndex;
      const at =
        typeof requested === 'number' && Number.isFinite(requested)
          ? Math.min(Math.max(Math.trunc(requested), 0), rows.length)
          : rows.length;
      api.setRows([
        ...rows.slice(0, at),
        ...accepted.map((a) => a.row),
        ...rows.slice(at),
      ]);
      const nodes = accepted.map(({ id, row }, i) =>
        Object.freeze({ id, index: at + i, data: row }),
      );
      options.onRowsAdded?.(nodes.length);
      return { add: nodes, rejected };
    },
  };
}
