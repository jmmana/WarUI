import { GridConfigError, type GridApi } from './create-grid.js';

/** Where a new row is inserted in the source array. */
export type RowAddPosition =
  'top' | 'bottom' | 'after-focused' | { readonly afterRowId: string };

export type RowAddState = 'new' | 'saved';

export interface RowAddedEvent<TRow extends object> {
  readonly rowId: string;
  /** Same as `rowId`; kept for clarity once the id is swapped. */
  readonly tempId: string;
  readonly row: TRow;
  /** Source index of the new row. */
  readonly index: number;
  readonly position: RowAddPosition;
  /** True when a renderer should open the first editable cell. */
  readonly startEditing: boolean;
  readonly focusColumnId: string | undefined;
  /** Polite live-region text. */
  readonly announcement: string;
}

/** One entry of `getChanges()`. */
export interface NewRowChange<TRow extends object> {
  readonly rowId: string;
  readonly columnId: null;
  readonly field: null;
  readonly type: 'add';
  readonly oldValue: undefined;
  readonly newValue: TRow;
}

export interface RowAddOptions<TRow extends object> {
  /** Field that holds the row id. Must be the field the grid `getRowId` reads. Defaults to 'id'. */
  readonly idField?: string;
  /** Runs for each new row. Explicit `data` of `addRow` wins over its result. */
  readonly defaultRowValues?: (context: {
    readonly index: number;
    readonly tempId: string;
  }) => Partial<TRow>;
  /** Supplies temporary ids. Defaults to `new-1`, `new-2`, ... */
  readonly getTempId?: () => string | number;
  /** Default position of `addRow`. Defaults to 'top'. */
  readonly position?: RowAddPosition;
  /** Hint passed to `onRowAdded`. Defaults to true. */
  readonly startEditing?: boolean;
  /** Moves the logical focus to the new row. Defaults to true. */
  readonly focusNewRow?: boolean;
  /** Column that receives focus. Defaults to the first visible column. */
  readonly focusColumnId?: string;
  /** Enables `placeholderInput`. Defaults to false. */
  readonly newRowPlaceholder?: boolean;
  readonly onRowAdded?: (event: RowAddedEvent<TRow>) => void;
}

export interface RowAddResult<TRow extends object> {
  readonly rowId: string;
  readonly row: TRow;
  readonly index: number;
}

export interface RowAdd<TRow extends object> {
  addRow(data?: Partial<TRow>, position?: RowAddPosition): RowAddResult<TRow>;
  /** Replaces the default value function. */
  defaultRowValues(
    fn:
      | ((context: {
          readonly index: number;
          readonly tempId: string;
        }) => Partial<TRow>)
      | undefined,
  ): void;
  getTempId(): string | number;
  rowState(rowId: string): RowAddState;
  getNewRowIds(): readonly string[];
  /** Swaps a temporary id for the server id. The row becomes saved; selection and focus follow. */
  replaceTempId(tempId: string, serverId: string | number): RowAddResult<TRow>;
  /** Removes a new row that was never edited. Returns false otherwise. */
  cancelNewRow(rowId: string): boolean;
  /** Removes a new row even when it was edited. */
  discardNewRow(rowId: string): boolean;
  /** Makes every new row a saved row. Returns the count. */
  acceptNewRows(): number;
  getChanges(): readonly NewRowChange<TRow>[];
  isDirty(rowId?: string): boolean;
  /** Grid visible rows plus new rows that sort or filter would hide. */
  getVisibleRows(): readonly TRow[];
  isPlaceholderEnabled(): boolean;
  setNewRowPlaceholder(enabled: boolean): void;
  /** Typing in the placeholder: the first value creates a real row, later values update it. */
  placeholderInput(columnId: string, value: unknown): string | undefined;
  /** Ends the current placeholder row so the next input creates another. */
  resetPlaceholder(): void;
  dispose(): void;
}

interface Entry<TRow> {
  ref: TRow;
  edited: boolean;
  pinned: 'top' | 'bottom';
}

function checkPosition(position: unknown): void {
  if (
    position === 'top' ||
    position === 'bottom' ||
    position === 'after-focused'
  )
    return;
  if (
    typeof position === 'object' &&
    position !== null &&
    typeof (position as { afterRowId?: unknown }).afterRowId === 'string'
  )
    return;
  throw new GridConfigError(
    'position',
    'expected "top", "bottom", "after-focused" or { afterRowId }',
  );
}

/** Adds new rows with temporary ids and tracks them as pending adds. */
export function createRowAdd<TRow extends object>(
  api: GridApi<TRow>,
  options: RowAddOptions<TRow> = {},
): RowAdd<TRow> {
  const idField = options.idField ?? 'id';
  if (typeof idField !== 'string' || !idField)
    throw new GridConfigError('idField', 'expected a non-empty string');
  if (options.position !== undefined) checkPosition(options.position);
  const defaultPosition: RowAddPosition = options.position ?? 'top';
  let defaults = options.defaultRowValues;
  let placeholder = options.newRowPlaceholder === true;
  let placeholderId: string | undefined;
  let counter = 0;
  let internal = false;
  let disposed = false;
  const entries = new Map<string, Entry<TRow>>();

  const nextId = (): string | number => {
    if (options.getTempId) {
      const id = options.getTempId();
      if (api.getRowNode(String(id)) || entries.has(String(id)))
        throw new GridConfigError('getTempId', `id "${String(id)}" is in use`);
      return id;
    }
    let id: string;
    do id = `new-${++counter}`;
    while (api.getRowNode(id) || entries.has(id));
    return id;
  };
  const focusColumn = (): string | undefined =>
    options.focusColumnId ??
    api.getColumns().find((c) => c.utility === undefined && !c.hidden)?.id;

  const sync = () => {
    if (disposed || api.isDisposed()) return;
    for (const [id, entry] of [...entries]) {
      const node = api.getRowNode(id);
      if (!node) {
        entries.delete(id);
        if (placeholderId === id) placeholderId = undefined;
        continue;
      }
      if (node.data !== entry.ref) {
        entry.ref = node.data;
        if (!internal) entry.edited = true;
      }
    }
  };
  const stop = api.subscribe((s) => s.rows, sync);

  const replaceRows = (next: readonly TRow[]) => {
    internal = true;
    try {
      api.setRows(next);
      api.flush();
    } finally {
      internal = false;
    }
  };
  const indexFor = (position: RowAddPosition, length: number): number => {
    if (position === 'top') return 0;
    if (position === 'bottom') return length;
    if (position === 'after-focused') {
      const focused = api.getFocusedCell();
      const at = focused ? api.getRowIndex(focused.rowId) : -1;
      return at >= 0 ? at + 1 : length;
    }
    const at = api.getRowIndex(position.afterRowId);
    if (at < 0) throw new GridConfigError('position.afterRowId', 'unknown row');
    return at + 1;
  };
  const result = (rowId: string): RowAddResult<TRow> => {
    const node = api.getRowNode(rowId);
    if (!node) throw new GridConfigError('rowId', `unknown row "${rowId}"`);
    return { rowId, row: node.data, index: node.index };
  };
  const removeRow = (rowId: string): boolean => {
    const node = api.getRowNode(rowId);
    if (!node || !entries.has(rowId)) return false;
    entries.delete(rowId);
    if (placeholderId === rowId) placeholderId = undefined;
    replaceRows(api.getState().rows.filter((_, i) => i !== node.index));
    return true;
  };

  const controller: RowAdd<TRow> = {
    addRow(data, position = defaultPosition) {
      checkPosition(position);
      const rows = api.getState().rows;
      const tempId = String(nextId());
      const index = indexFor(position, rows.length);
      const base = defaults ? defaults({ index, tempId }) : {};
      const row = { ...base, ...data, [idField]: tempId } as unknown as TRow;
      replaceRows([...rows.slice(0, index), row, ...rows.slice(index)]);
      const node = api.getRowNode(tempId);
      const stored = node?.data ?? row;
      entries.set(tempId, {
        ref: stored,
        edited: false,
        pinned: position === 'top' ? 'top' : 'bottom',
      });
      const column = focusColumn();
      if (options.focusNewRow !== false && column !== undefined)
        api.setFocusedCell({ rowId: tempId, columnId: column });
      const where =
        position === 'top'
          ? 'the top'
          : position === 'bottom'
            ? 'the bottom'
            : 'the chosen position';
      const event: RowAddedEvent<TRow> = {
        rowId: tempId,
        tempId,
        row: stored,
        index: node?.index ?? index,
        position,
        startEditing: options.startEditing !== false,
        focusColumnId: column,
        announcement: `New row added at ${where}`,
      };
      try {
        options.onRowAdded?.(event);
      } catch (error) {
        console.error(error);
      }
      return { rowId: tempId, row: stored, index: event.index };
    },
    defaultRowValues(fn) {
      defaults = fn;
    },
    getTempId: nextId,
    rowState(rowId) {
      if (!api.getRowNode(rowId))
        throw new GridConfigError('rowId', `unknown row "${rowId}"`);
      return entries.has(rowId) ? 'new' : 'saved';
    },
    getNewRowIds: () => [...entries.keys()],
    replaceTempId(tempId, serverId) {
      const entry = entries.get(tempId);
      const node = api.getRowNode(tempId);
      if (!entry || !node)
        throw new GridConfigError('tempId', `"${tempId}" is not a new row`);
      const next = String(serverId);
      if (next !== tempId && api.getRowNode(next))
        throw new GridConfigError('serverId', `id "${next}" is in use`);
      const focused = api.getFocusedCell();
      const selected = api.getState().selection.rowIds;
      const row = {
        ...node.data,
        [idField]: serverId,
      } as unknown as TRow;
      entries.delete(tempId);
      if (placeholderId === tempId) placeholderId = undefined;
      const rows = api.getState().rows.slice();
      rows[node.index] = row;
      replaceRows(rows);
      const map = (id: string) => (id === tempId ? next : id);
      if (selected.includes(tempId)) api.setSelection(selected.map(map));
      if (focused?.rowId === tempId)
        api.setFocusedCell({ rowId: next, columnId: focused.columnId });
      return result(next);
    },
    cancelNewRow(rowId) {
      const entry = entries.get(rowId);
      if (!entry || entry.edited) return false;
      return removeRow(rowId);
    },
    discardNewRow: removeRow,
    acceptNewRows() {
      const count = entries.size;
      entries.clear();
      placeholderId = undefined;
      return count;
    },
    getChanges() {
      const changes: NewRowChange<TRow>[] = [];
      for (const rowId of entries.keys()) {
        const node = api.getRowNode(rowId);
        if (node)
          changes.push({
            rowId,
            columnId: null,
            field: null,
            type: 'add',
            oldValue: undefined,
            newValue: node.data,
          });
      }
      return changes;
    },
    isDirty: (rowId) =>
      rowId === undefined ? entries.size > 0 : entries.has(rowId),
    getVisibleRows() {
      const visible = api.getVisibleRows();
      const shown = new Set<TRow>(visible);
      const top: TRow[] = [];
      const bottom: TRow[] = [];
      for (const [id, entry] of entries) {
        const node = api.getRowNode(id);
        if (!node || shown.has(node.data)) continue;
        (entry.pinned === 'top' ? top : bottom).push(node.data);
      }
      return [...top, ...visible, ...bottom];
    },
    isPlaceholderEnabled: () => placeholder,
    setNewRowPlaceholder(enabled) {
      placeholder = enabled;
      if (!enabled) placeholderId = undefined;
    },
    placeholderInput(columnId, value) {
      if (!placeholder)
        throw new GridConfigError(
          'newRowPlaceholder',
          'the placeholder is not enabled',
        );
      const column = api.getColumns().find((c) => c.id === columnId);
      if (!column)
        throw new GridConfigError('columnId', `unknown column "${columnId}"`);
      const field = column.field;
      if (field === undefined || field.includes('.'))
        throw new GridConfigError('columnId', 'column has no top-level field');
      const existing =
        placeholderId !== undefined ? api.getRowNode(placeholderId) : undefined;
      if (!existing) {
        if (value === '' || value === undefined || value === null)
          return undefined;
        const created = controller.addRow({ [field]: value } as Partial<TRow>);
        const entry = entries.get(created.rowId);
        if (entry) entry.edited = true;
        placeholderId = created.rowId;
        return created.rowId;
      }
      const rows = api.getState().rows.slice();
      rows[existing.index] = { ...existing.data, [field]: value };
      replaceRows(rows);
      const entry = entries.get(existing.id);
      if (entry) {
        entry.edited = true;
        entry.ref = api.getRowNode(existing.id)?.data ?? entry.ref;
      }
      return existing.id;
    },
    resetPlaceholder() {
      placeholderId = undefined;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      stop();
      entries.clear();
    },
  };
  api.onDispose(() => controller.dispose());
  return controller;
}
