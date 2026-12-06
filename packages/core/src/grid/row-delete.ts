import { GridConfigError, type GridApi } from './create-grid.js';

export type RowDeleteSkipReason = 'unknown' | 'read-only' | 'already-deleted';

export interface RowDeleteBeforeEvent<TRow extends object> {
  readonly rowIds: readonly string[];
  readonly rows: readonly TRow[];
  readonly soft: boolean;
  /** Vetoes the delete. Returning false from the handler does the same. */
  cancel(): void;
}

export interface RowsDeletedEvent<TRow extends object> {
  /** Rows that were soft-deleted or removed. */
  readonly rowIds: readonly string[];
  readonly rows: readonly TRow[];
  readonly soft: boolean;
  /** Unsaved new rows that were dropped without a delete record. */
  readonly removedNewRowIds: readonly string[];
}

export interface RowsRestoredEvent {
  readonly rowIds: readonly string[];
}

export interface RowDeleteConfirmContext {
  readonly rowIds: readonly string[];
  readonly count: number;
  readonly soft: boolean;
}

export interface RowDeleteResult {
  readonly deleted: readonly string[];
  readonly removedNew: readonly string[];
  readonly skipped: readonly {
    readonly id: string;
    readonly reason: RowDeleteSkipReason;
  }[];
  readonly cancelled: boolean;
  readonly soft: boolean;
}

export interface DeleteChange<TRow extends object> {
  readonly rowId: string;
  readonly columnId: null;
  readonly field: null;
  readonly type: 'delete';
  readonly oldValue: TRow;
  readonly newValue: undefined;
}

export interface RowDeleteOptions<TRow extends object> {
  /** Mark rows as deleted and keep them until `acceptDeletes`. Defaults to true. */
  readonly softDelete?: boolean;
  /** Key that deletes the selection or focused row. `false` disables it. Defaults to 'Delete'. */
  readonly deleteKey?: string | false;
  /** Milliseconds a hard delete can be undone. Defaults to 8000. 0 makes it final. */
  readonly undoTimeoutMs?: number;
  readonly confirmDelete?: (
    context: RowDeleteConfirmContext,
  ) => boolean | PromiseLike<boolean>;
  /** Rows for which this returns true are never deleted. */
  readonly isRowReadOnly?: (rowId: string, row: TRow) => boolean;
  /** Unsaved new rows come from `createRowAdd`. They are dropped without a delete record. */
  readonly rowAdd?: {
    getNewRowIds(): readonly string[];
    discardNewRow(rowId: string): boolean;
  };
  /** An open editor in a deleted row is cancelled. */
  readonly editing?: {
    getEditingCell(): { readonly rowId: string } | undefined;
    stopEditing(cancel?: boolean): boolean;
  };
  readonly onBeforeRowsDelete?: (
    event: RowDeleteBeforeEvent<TRow>,
  ) => boolean | void;
  readonly onRowsDeleted?: (event: RowsDeletedEvent<TRow>) => void;
  readonly onRowsRestored?: (event: RowsRestoredEvent) => void;
  /** Polite live-region text for deletion and undo. */
  readonly onAnnounce?: (text: string) => void;
}

export interface RowDeleteKeyEvent {
  readonly key: string;
  /** True when focus is in a cell editor or text input. */
  readonly inEditor?: boolean;
}

export interface RowDelete<TRow extends object> {
  deleteRows(rowIds: readonly (string | number)[]): Promise<RowDeleteResult>;
  /** Restores the latest delete at the original positions. Returns the restored ids. */
  undoDelete(): readonly string[];
  canUndo(): boolean;
  /** Handles the delete key. Returns true when it started a delete. */
  handleKeydown(event: RowDeleteKeyEvent): boolean;
  isDeleted(rowId: string): boolean;
  /** Soft-deleted rows are read-only. */
  isRowReadOnly(rowId: string): boolean;
  /** Class for a row element: `war-row--deleted` or an empty string. */
  getRowClass(rowId: string): string;
  getChanges(): readonly DeleteChange<TRow>[];
  /** Removes soft-deleted rows for good and clears their undo history. */
  acceptDeletes(): number;
  setSoftDelete(soft: boolean): void;
  isSoftDelete(): boolean;
  dispose(): void;
}

interface Entry<TRow> {
  readonly id: string;
  readonly row: TRow;
  readonly index: number;
}
interface Batch<TRow> {
  readonly soft: boolean;
  readonly entries: readonly Entry<TRow>[];
  timer?: ReturnType<typeof setTimeout>;
}

/** Deletes rows with optional confirmation, soft-delete marking and undo. */
export function createRowDelete<TRow extends object>(
  api: GridApi<TRow>,
  options: RowDeleteOptions<TRow> = {},
): RowDelete<TRow> {
  const timeoutMs = options.undoTimeoutMs ?? 8000;
  if (!Number.isFinite(timeoutMs) || timeoutMs < 0)
    throw new GridConfigError(
      'undoTimeoutMs',
      'expected a non-negative number',
    );
  if (
    options.deleteKey !== undefined &&
    options.deleteKey !== false &&
    (typeof options.deleteKey !== 'string' || !options.deleteKey)
  )
    throw new GridConfigError('deleteKey', 'expected a key name or false');
  let soft = options.softDelete !== false;
  const deleteKey =
    options.deleteKey === undefined ? 'Delete' : options.deleteKey;
  const marked = new Map<string, Entry<TRow>>();
  let stack: Batch<TRow>[] = [];
  let disposed = false;

  const announce = (text: string) => {
    try {
      options.onAnnounce?.(text);
    } catch (error) {
      console.error(error);
    }
  };
  const plural = (n: number) => `${n} row${n === 1 ? '' : 's'}`;
  const removeRows = (ids: ReadonlySet<string>) => {
    const next = api.getState().rows.filter((_, i) => {
      const node = [...ids].some((id) => api.getRowNode(id)?.index === i);
      return !node;
    });
    api.setRows(next);
    api.flush();
  };
  const stop = api.subscribe(
    (s) => s.rows,
    () => {
      if (disposed) return;
      for (const id of [...marked.keys()])
        if (!api.getRowNode(id)) marked.delete(id);
    },
  );

  const controller: RowDelete<TRow> = {
    async deleteRows(rowIds) {
      const ids = [...new Set(rowIds.map(String))];
      const skipped: { id: string; reason: RowDeleteSkipReason }[] = [];
      const fresh: string[] = [];
      const valid: string[] = [];
      const newIds = new Set(options.rowAdd?.getNewRowIds() ?? []);
      for (const id of ids) {
        const node = api.getRowNode(id);
        if (!node) skipped.push({ id, reason: 'unknown' });
        else if (marked.has(id))
          skipped.push({ id, reason: 'already-deleted' });
        else if (options.isRowReadOnly?.(id, node.data))
          skipped.push({ id, reason: 'read-only' });
        else if (newIds.has(id)) fresh.push(id);
        else valid.push(id);
      }
      const mode = soft;
      const cancelled = (): RowDeleteResult => ({
        deleted: [],
        removedNew: [],
        skipped,
        cancelled: true,
        soft: mode,
      });
      const all = [...fresh, ...valid];
      if (!all.length) {
        announce('No rows to delete');
        return { ...cancelled(), cancelled: false };
      }
      let vetoed = false;
      const verdict = options.onBeforeRowsDelete?.({
        rowIds: all,
        rows: all.map((id) => api.getRowNode(id)?.data as TRow),
        soft: mode,
        cancel() {
          vetoed = true;
        },
      });
      if (verdict === false) vetoed = true;
      if (!vetoed && options.confirmDelete) {
        const ok = await options.confirmDelete({
          rowIds: all,
          count: all.length,
          soft: mode,
        });
        if (!ok) vetoed = true;
      }
      if (disposed || api.isDisposed()) return cancelled();
      if (vetoed) {
        announce('Delete cancelled');
        return cancelled();
      }
      const editing = options.editing?.getEditingCell();
      if (editing && all.includes(editing.rowId))
        options.editing?.stopEditing(true);
      const removedNew: string[] = [];
      for (const id of fresh)
        if (options.rowAdd?.discardNewRow(id)) removedNew.push(id);
      const entries: Entry<TRow>[] = [];
      for (const id of valid) {
        const node = api.getRowNode(id);
        if (node && !marked.has(id))
          entries.push({ id, row: node.data, index: node.index });
      }
      let undoable = false;
      if (entries.length) {
        const batch: Batch<TRow> = { soft: mode, entries };
        if (mode) {
          for (const e of entries) marked.set(e.id, e);
          stack.push(batch);
          undoable = true;
        } else {
          removeRows(new Set(entries.map((e) => e.id)));
          if (timeoutMs > 0) {
            stack.push(batch);
            undoable = true;
            batch.timer = setTimeout(() => {
              stack = stack.filter((b) => b !== batch);
            }, timeoutMs);
          }
        }
      }
      const count = entries.length + removedNew.length;
      if (count) {
        announce(
          `${plural(count)} deleted.${undoable ? ' Undo is available.' : ''}`,
        );
        try {
          options.onRowsDeleted?.({
            rowIds: entries.map((e) => e.id),
            rows: entries.map((e) => e.row),
            soft: mode,
            removedNewRowIds: removedNew,
          });
        } catch (error) {
          console.error(error);
        }
      }
      return {
        deleted: entries.map((e) => e.id),
        removedNew,
        skipped,
        cancelled: false,
        soft: mode,
      };
    },
    undoDelete() {
      const batch = stack.pop();
      if (!batch) return [];
      if (batch.timer) clearTimeout(batch.timer);
      const restored: string[] = [];
      if (batch.soft) {
        for (const e of batch.entries)
          if (marked.delete(e.id)) restored.push(e.id);
      } else {
        const next = api.getState().rows.slice();
        const sorted = [...batch.entries]
          .filter((e) => !api.getRowNode(e.id))
          .sort((a, b) => a.index - b.index);
        for (const e of sorted) {
          next.splice(Math.min(e.index, next.length), 0, e.row);
          restored.push(e.id);
        }
        if (sorted.length) {
          api.setRows(next);
          api.flush();
        }
      }
      if (restored.length) {
        announce(`${plural(restored.length)} restored`);
        try {
          options.onRowsRestored?.({ rowIds: restored });
        } catch (error) {
          console.error(error);
        }
      }
      return restored;
    },
    canUndo: () => stack.length > 0,
    handleKeydown(event) {
      if (deleteKey === false || event.inEditor || event.key !== deleteKey)
        return false;
      const selected = api.getState().selection.rowIds;
      const focused = api.getFocusedCell()?.rowId;
      const ids = selected.length ? [...selected] : focused ? [focused] : [];
      if (!ids.length) return false;
      void controller.deleteRows(ids);
      return true;
    },
    isDeleted: (rowId) => marked.has(rowId),
    isRowReadOnly: (rowId) => marked.has(rowId),
    getRowClass: (rowId) => (marked.has(rowId) ? 'war-row--deleted' : ''),
    getChanges() {
      return [...marked.values()]
        .sort((a, b) => a.index - b.index)
        .map((e) => ({
          rowId: e.id,
          columnId: null,
          field: null,
          type: 'delete' as const,
          oldValue: e.row,
          newValue: undefined,
        }));
    },
    acceptDeletes() {
      const ids = new Set(marked.keys());
      for (const b of stack) if (b.soft && b.timer) clearTimeout(b.timer);
      stack = stack.filter((b) => !b.soft);
      marked.clear();
      if (ids.size) removeRows(ids);
      return ids.size;
    },
    setSoftDelete(value) {
      soft = value;
    },
    isSoftDelete: () => soft,
    dispose() {
      if (disposed) return;
      disposed = true;
      stop();
      for (const b of stack) if (b.timer) clearTimeout(b.timer);
      stack = [];
      marked.clear();
    },
  };
  api.onDispose(() => controller.dispose());
  return controller;
}
