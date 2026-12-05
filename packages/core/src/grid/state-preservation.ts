import { GridConfigError, type GridApi } from './create-grid.js';
import { deepEqual, type RowDelta } from './row-delta.js';
import type {
  RowDataTransaction,
  RowNodeTransaction,
  RowTransactions,
} from './row-transactions.js';

export type UpdateKind = 'replacement' | 'transaction' | 'delta' | 'refresh';

/** The cell being edited while an update arrives. */
export interface ActiveEdit {
  readonly rowId: string;
  readonly columnId: string;
}

export interface EditConflict {
  readonly rowId: string;
  readonly columnId: string;
  /** 'removed': the row is gone. 'updated': the underlying value changed while editing. */
  readonly kind: 'removed' | 'updated';
  readonly previousValue: unknown;
  /** The new underlying value. Undefined for 'removed'. */
  readonly value: unknown;
}

export interface StatePreservedEvent {
  readonly kind: UpdateKind;
  readonly selection: {
    readonly kept: number;
    /** Selected ids whose rows no longer exist. */
    readonly dropped: readonly string[];
    /** Ids that were selected but lost by the update and put back. */
    readonly restored: readonly string[];
  };
  readonly focus: {
    /** 'kept': same cell. 'restored': put back by id. 'moved': the row was removed and focus moved. 'lost': the row was removed. 'none': nothing was focused. */
    readonly status: 'kept' | 'restored' | 'moved' | 'lost' | 'none';
    readonly cell:
      { readonly rowId: string; readonly columnId: string } | undefined;
  };
  readonly scroll: {
    /** 'kept': same first visible row. 'adjusted': scrolled back to the same row by id. 'anchor-removed': the first visible row was removed. 'none': not scrolled. */
    readonly status: 'kept' | 'adjusted' | 'anchor-removed' | 'none';
    readonly anchorRowId: string | undefined;
  };
  readonly edit: {
    readonly status: 'none' | 'kept' | 'conflict';
    readonly conflict?: EditConflict;
  };
  readonly warnings: readonly string[];
}

export interface StatePreserverOptions<TRow extends object> {
  /** The identity function the grid uses. Without it state can only follow positions. */
  readonly getRowId?: (row: TRow, index: number) => string | number;
  /** Defaults to true. False runs the update without any tracking or restoring. */
  readonly preserveStateOnUpdate?: boolean;
  /** The active edit, if a cell editor is open. Its draft is never touched. */
  readonly getEdit?: () => ActiveEdit | undefined;
  readonly transactions?: RowTransactions<TRow>;
  readonly delta?: RowDelta<TRow>;
  readonly onStatePreserved?: (event: StatePreservedEvent) => void;
  readonly onEditConflict?: (conflict: EditConflict) => void;
  /** Polite live-region text, for conflicts only. */
  readonly announce?: (text: string) => void;
  readonly formatConflict?: (conflict: EditConflict) => string;
}

export interface StatePreserver<TRow extends object> {
  /** Runs any update and reports what was preserved. */
  run<T>(
    kind: UpdateKind,
    update: () => T,
  ): { result: T; report: StatePreservedEvent };
  replaceRows(rows: readonly TRow[]): StatePreservedEvent;
  applyTransaction(transaction: RowDataTransaction<TRow>): {
    result: RowNodeTransaction<TRow>;
    report: StatePreservedEvent;
  };
  applySnapshot(rows: readonly TRow[]): StatePreservedEvent;
  refresh(update: () => void): StatePreservedEvent;
  getLastReport(): StatePreservedEvent | undefined;
}

const defaultConflictText = (c: EditConflict): string =>
  c.kind === 'removed'
    ? `Row ${c.rowId} was removed while you were editing ${c.columnId}`
    : `Row ${c.rowId} was updated while you were editing ${c.columnId}`;

/**
 * Keeps selection, focus, scroll position and an open edit across every kind
 * of data update, all by row id. It verifies the outcome after the update,
 * puts back what the update lost, and reports the result. An active edit is
 * never overwritten: a changed or removed row is flagged as a conflict.
 */
export function createStatePreserver<TRow extends object>(
  api: GridApi<TRow>,
  options: StatePreserverOptions<TRow> = {},
): StatePreserver<TRow> {
  if (options.getRowId !== undefined && typeof options.getRowId !== 'function')
    throw new GridConfigError('getRowId', 'expected a function');
  const enabled = options.preserveStateOnUpdate !== false;
  let last: StatePreservedEvent | undefined;

  const exists = (id: string): boolean => api.getRowNode(id) !== undefined;

  const run = <T>(kind: UpdateKind, update: () => T) => {
    const warnings: string[] = [];
    if (!options.getRowId)
      warnings.push(
        'getRowId is not configured: state follows row positions, not ids',
      );
    if (!enabled) {
      const result = update();
      const report: StatePreservedEvent = {
        kind,
        selection: { kept: 0, dropped: [], restored: [] },
        focus: { status: 'none', cell: undefined },
        scroll: { status: 'none', anchorRowId: undefined },
        edit: { status: 'none' },
        warnings: [...warnings, 'preserveStateOnUpdate is off'],
      };
      last = report;
      return { result, report };
    }
    const selection = api.getSelection();
    const selectedBefore = selection.inclusive ? [...selection.ids] : [];
    const focusBefore = api.getFocusedCell();
    const viewportBefore = api.getViewport();
    const edit = options.getEdit?.();
    const editRow = edit ? api.getRowNode(edit.rowId) : undefined;
    const editBefore =
      edit && editRow
        ? api.getCellValue(editRow.data, edit.columnId)
        : undefined;
    const oldOrder: string[] = [];
    api
      .getState()
      .rows.forEach((r, i) =>
        oldOrder.push(String(options.getRowId ? options.getRowId(r, i) : i)),
      );

    const result = update();

    // Selection.
    const restored: string[] = [];
    const dropped: string[] = [];
    let kept = 0;
    if (selection.inclusive) {
      const now = api.getSelection();
      const nowIds = new Set(now.inclusive ? now.ids : []);
      for (const id of selectedBefore) {
        if (!exists(id)) dropped.push(id);
        else if (!nowIds.has(id)) restored.push(id);
        else kept += 1;
      }
      if (restored.length) {
        api.selectRows(restored);
        kept += restored.length;
      }
    }

    // Focus.
    let focusStatus: StatePreservedEvent['focus']['status'] = 'none';
    if (focusBefore) {
      const now = api.getFocusedCell();
      if (exists(focusBefore.rowId)) {
        if (
          now &&
          now.rowId === focusBefore.rowId &&
          now.columnId === focusBefore.columnId
        )
          focusStatus = 'kept';
        else {
          api.setFocusedCell(focusBefore);
          focusStatus = 'restored';
        }
      } else focusStatus = now ? 'moved' : 'lost';
    }

    // Scroll.
    let scrollStatus: StatePreservedEvent['scroll']['status'] = 'none';
    const anchor = viewportBefore.anchorRowId;
    if (anchor !== undefined) {
      if (!exists(anchor)) {
        scrollStatus = 'anchor-removed';
        const at = oldOrder.indexOf(anchor);
        const next = oldOrder.slice(at + 1).find(exists);
        if (next !== undefined) api.scrollToRow(next, 'start');
      } else if (api.getViewport().anchorRowId === anchor)
        scrollStatus = 'kept';
      else {
        api.scrollToRow(anchor, 'start');
        scrollStatus = 'adjusted';
      }
    }

    // Edit.
    let editReport: StatePreservedEvent['edit'] = { status: 'none' };
    if (edit) {
      const node = api.getRowNode(edit.rowId);
      let conflict: EditConflict | undefined;
      if (!node)
        conflict = {
          rowId: edit.rowId,
          columnId: edit.columnId,
          kind: 'removed',
          previousValue: editBefore,
          value: undefined,
        };
      else {
        const value = api.getCellValue(node.data, edit.columnId);
        if (!deepEqual(value, editBefore))
          conflict = {
            rowId: edit.rowId,
            columnId: edit.columnId,
            kind: 'updated',
            previousValue: editBefore,
            value,
          };
      }
      if (conflict) {
        editReport = { status: 'conflict', conflict };
        options.onEditConflict?.(conflict);
        options.announce?.(
          (options.formatConflict ?? defaultConflictText)(conflict),
        );
      } else editReport = { status: 'kept' };
    }

    const report: StatePreservedEvent = {
      kind,
      selection: { kept, dropped, restored },
      focus: {
        status: focusStatus,
        cell: api.getFocusedCell(),
      },
      scroll: {
        status: scrollStatus,
        anchorRowId: api.getViewport().anchorRowId,
      },
      edit: editReport,
      warnings,
    };
    last = report;
    options.onStatePreserved?.(report);
    return { result, report };
  };

  return {
    run,
    replaceRows: (rows) => run('replacement', () => api.setRows(rows)).report,
    applyTransaction(transaction) {
      if (!options.transactions)
        throw new GridConfigError('transactions', 'not configured');
      const tx = options.transactions;
      return run('transaction', () => tx.applyTransaction(transaction));
    },
    applySnapshot(rows) {
      if (!options.delta) throw new GridConfigError('delta', 'not configured');
      const d = options.delta;
      return run('delta', () => d.applySnapshot(rows)).report;
    },
    refresh: (update) => run('refresh', update).report,
    getLastReport: () => last,
  };
}
