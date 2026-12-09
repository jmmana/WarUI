import { GridConfigError, type GridApi } from './create-grid.js';
import type { RowNode } from './identity.js';

/** A transaction of row changes. Only `add` is supported so far. */
export interface RowDataTransaction<TRow extends object> {
  /** Rows to insert. */
  readonly add?: readonly TRow[];
  /** Source index to insert at. Omitted or beyond the length appends. */
  readonly addIndex?: number | undefined;
  /** Replacement rows, matched strictly by id. The last of two rows with one id wins. */
  readonly update?: readonly TRow[];
  /** Rows to delete, matched by id. Partial objects carrying only the id fields are enough. */
  readonly remove?: readonly Partial<TRow>[];
}

/** An updated row whose id is not in the grid. */
export interface MissingRow {
  readonly id: string;
  readonly inputIndex: number;
  readonly reason: 'missing-id';
}

/** An added row that was rejected, with its position in the input. */
export interface RejectedRow {
  readonly id: string;
  readonly inputIndex: number;
  readonly reason: 'duplicate-id' | 'invalid-entry';
}

export interface RowNodeTransaction<TRow extends object> {
  /** Created nodes in input order. */
  readonly add: readonly RowNode<TRow>[];
  readonly rejected: readonly RejectedRow[];
  /** Updated nodes in source order. */
  readonly update: readonly RowNode<TRow>[];
  /** Removed nodes in source order. Unknown ids are reported in `missing`. */
  readonly remove: readonly RowNode<TRow>[];
  /** Update rows with an unknown id. Never thrown. */
  readonly missing: readonly MissingRow[];
  /** One-line summary such as '3 added, 2 updated, 1 removed'. */
  readonly summary: string;
}

export interface RowTransactionsOptions<TRow extends object> {
  /** Must be the same identity function the grid uses. */
  readonly getRowId: (row: TRow, index: number) => string | number;
  /** Fires with the count when at least one row was added (for a polite 'N rows added' announcement). */
  readonly onRowsAdded?: (count: number) => void;
  /** Fires with the count when at least one row was removed. */
  readonly onRowsRemoved?: (count: number) => void;
  /** Receives warnings such as a repeated id in one update. Defaults to console.warn. */
  readonly onWarning?: (message: string) => void;
  /** Fires once per transaction with the full result, after the single render. */
  readonly onTransactionApplied?: (result: RowNodeTransaction<TRow>) => void;
  /** Fires once per transaction that changed rows. */
  readonly onRowDataUpdated?: (result: RowNodeTransaction<TRow>) => void;
  /** Receives one optional summary announcement for a polite live region. */
  readonly onSummary?: (summary: string) => void;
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
function createRowTransactionsCore<TRow extends object>(
  api: GridApi<TRow>,
  options: RowTransactionsOptions<TRow>,
): {
  applyTransaction(
    t: RowDataTransaction<TRow>,
  ): Omit<RowNodeTransaction<TRow>, 'summary'>;
} {
  if (typeof options?.getRowId !== 'function')
    throw new GridConfigError('getRowId', 'expected a function');
  const getId = options.getRowId;
  return {
    applyTransaction(transaction) {
      const add: unknown = transaction?.add;
      if (add !== undefined && !Array.isArray(add))
        throw new GridConfigError('add', 'expected an array');
      const input = (add ?? []) as readonly TRow[];
      const source = api.getState().rows;
      const removeInput: unknown = transaction?.remove;
      if (removeInput !== undefined && !Array.isArray(removeInput))
        throw new GridConfigError('remove', 'expected an array');
      const removeMissing: MissingRow[] = [];
      const removeIds = new Set<string>();
      const sourceIds = new Set(source.map((row, i) => String(getId(row, i))));
      ((removeInput ?? []) as readonly Partial<TRow>[]).forEach(
        (partial, inputIndex) => {
          const id = String(getId(partial as TRow, inputIndex));
          if (sourceIds.has(id)) removeIds.add(id);
          else removeMissing.push({ id, inputIndex, reason: 'missing-id' });
        },
      );
      const removedNodes: RowNode<TRow>[] = [];
      source.forEach((row, i) => {
        const id = String(getId(row, i));
        if (removeIds.has(id))
          removedNodes.push(Object.freeze({ id, index: i, data: row }));
      });
      const original: readonly TRow[] = removedNodes.length
        ? source.filter((row, i) => !removeIds.has(String(getId(row, i))))
        : source;
      const updates: unknown = transaction?.update;
      if (updates !== undefined && !Array.isArray(updates))
        throw new GridConfigError('update', 'expected an array');
      const byId = new Map<string, number>();
      original.forEach((row, i) => byId.set(String(getId(row, i)), i));
      const latest = new Map<number, TRow>();
      const missing: MissingRow[] = [...removeMissing];
      ((updates ?? []) as readonly TRow[]).forEach((row, inputIndex) => {
        const id = String(getId(row, inputIndex));
        const found = byId.get(id);
        if (found === undefined) {
          missing.push({ id, inputIndex, reason: 'missing-id' });
          return;
        }
        if (latest.has(found)) {
          const message = `Row id "${id}" appears twice in one update. The last one wins.`;
          if (options.onWarning) options.onWarning(message);
          else console.warn(message);
        }
        latest.set(found, row);
      });
      const changed = latest.size > 0;
      const rows: readonly TRow[] = changed
        ? original.map((row, i) => latest.get(i) ?? row)
        : original;
      const updateNodes = [...latest.entries()]
        .sort((a, b) => a[0] - b[0])
        .map(([index, data]) =>
          Object.freeze({ id: String(getId(data, index)), index, data }),
        );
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
      if (!accepted.length) {
        if (changed || removedNodes.length) api.setRows(rows);
        if (removedNodes.length) options.onRowsRemoved?.(removedNodes.length);
        return {
          add: [],
          update: updateNodes,
          remove: removedNodes,
          missing,
          rejected,
        };
      }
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
      if (removedNodes.length) options.onRowsRemoved?.(removedNodes.length);
      return {
        add: nodes,
        update: updateNodes,
        remove: removedNodes,
        missing,
        rejected,
      };
    },
  };
}

const isEntry = (v: unknown): v is object =>
  v !== null && typeof v === 'object';

export function summarizeTransaction(r: {
  add: readonly unknown[];
  update: readonly unknown[];
  remove: readonly unknown[];
}): string {
  const parts: string[] = [];
  if (r.add.length) parts.push(`${r.add.length} added`);
  if (r.update.length) parts.push(`${r.update.length} updated`);
  if (r.remove.length) parts.push(`${r.remove.length} removed`);
  return parts.join(', ');
}

/**
 * Mixed transactions. Order: remove, then update, then add. An id removed and
 * updated in one transaction is reported as missing for the update; an id
 * removed and added is replaced. Invalid entries (non-objects) are reported in
 * `rejected` with reason 'invalid-entry' and never block the valid ones.
 * Exactly one render and one onTransactionApplied per transaction.
 */
export function createRowTransactions<TRow extends object>(
  api: GridApi<TRow>,
  options: RowTransactionsOptions<TRow>,
): RowTransactions<TRow> {
  const core = createRowTransactionsCore(api, options);
  return {
    applyTransaction(transaction) {
      const invalid: RejectedRow[] = [];
      const maps: Record<'add' | 'update' | 'remove', number[]> = {
        add: [],
        update: [],
        remove: [],
      };
      const clean = (key: 'add' | 'update' | 'remove') => {
        const list: unknown = transaction?.[key];
        if (!Array.isArray(list)) return list;
        const kept: unknown[] = [];
        list.forEach((entry, i) => {
          if (isEntry(entry)) {
            kept.push(entry);
            maps[key].push(i);
          } else
            invalid.push({ id: '', inputIndex: i, reason: 'invalid-entry' });
        });
        return kept;
      };
      const t = {
        ...transaction,
        add: clean('add'),
        update: clean('update'),
        remove: clean('remove'),
      } as RowDataTransaction<TRow>;
      const raw = core.applyTransaction(t);
      const result: RowNodeTransaction<TRow> = {
        ...raw,
        rejected: [
          ...raw.rejected.map((r) => ({
            ...r,
            inputIndex: maps.add[r.inputIndex] ?? r.inputIndex,
          })),
          ...invalid,
        ],
        missing: raw.missing.map((m) => ({ ...m })),
        summary: summarizeTransaction(raw),
      };
      options.onTransactionApplied?.(result);
      if (result.summary) {
        options.onRowDataUpdated?.(result);
        options.onSummary?.(result.summary);
      }
      return result;
    },
  };
}
