import { GridConfigError, type GridApi } from './create-grid.js';
import { formatCellText } from './local-data.js';

export interface CellEditingColumn {
  readonly id: string;
  /** Whether the column opens an editor. Defaults to false. */
  readonly editable?: boolean;
}

export interface CellValueChanged {
  readonly rowId: string;
  readonly columnId: string;
  readonly oldValue: unknown;
  readonly newValue: unknown;
}

export interface EditingCell {
  readonly rowId: string;
  readonly columnId: string;
  /** Current text of the editor. */
  readonly value: string;
  readonly originalValue: unknown;
}

export type CellEditState = 'idle' | 'editing' | 'committing';

export interface CellEditingOptions<TRow extends object> {
  /** Only 'cell' is supported. */
  readonly editMode?: 'cell';
  readonly columns?: readonly CellEditingColumn[];
  /** Fires only when the committed value differs from the original value. */
  readonly onCellValueChanged?: (event: CellValueChanged) => void;
  /** Fires when an edit starts, commits or cancels. */
  readonly onEditingChanged?: (event: {
    readonly editing: boolean;
    readonly cell: { readonly rowId: string; readonly columnId: string };
  }) => void;
  /**
   * Takes over the write of a committed value: nothing changes until `apply`
   * is called, now or later. Used to refuse a value before it is written.
   */
  readonly interceptCommit?: (
    change: CellValueChanged,
    apply: () => void,
  ) => void;
  /**
   * For cells whose shown value is derived from what is stored, as formulas:
   * the editor opens on `raw` and `parse` may decide what is written.
   * `undefined` from either keeps the default behavior.
   */
  readonly source?: {
    raw(row: TRow, columnId: string): unknown;
    parse(columnId: string, text: string, previous: unknown): unknown;
  };
  readonly _row?: TRow;
}

export interface CellEditing {
  isCellEditable(rowId: string, columnId: string): boolean;
  setColumnEditable(columnId: string, editable: boolean): void;
  /** Opens an editor. Returns false for a non-editable cell. A running edit is committed first. */
  startEditing(rowId: string, columnId: string): boolean;
  /** Commits (or cancels) the edit. Returns false when nothing was edited or the value is invalid. */
  stopEditing(cancel?: boolean): boolean;
  isEditing(): boolean;
  getEditingCell(): EditingCell | undefined;
  getState(): CellEditState;
  setEditorValue(text: string): void;
  /** Accessible name of the editor: column header and row identifier. */
  getEditorLabel(rowId: string, columnId: string): string;
  dispose(): void;
}

/** Inline editing of one cell at a time with commit and cancel. */
export function createCellEditing<TRow extends object>(
  api: GridApi<TRow>,
  options: CellEditingOptions<TRow> = {},
): CellEditing {
  if (options.editMode !== undefined && options.editMode !== 'cell')
    throw new GridConfigError('editMode', 'expected "cell"');
  const known = new Map(api.getColumns().map((c) => [c.id, c]));
  const editable = new Map<string, boolean>();
  (options.columns ?? []).forEach((def, i) => {
    if (!known.has(def.id))
      throw new GridConfigError(
        `columns[${i}].id`,
        `unknown column "${def.id}"`,
      );
    editable.set(def.id, def.editable === true);
  });
  let state: CellEditState = 'idle';
  let current:
    | { rowId: string; columnId: string; text: string; original: unknown }
    | undefined;
  let disposed = false;

  const requireColumn = (id: string) => {
    if (!known.has(id))
      throw new GridConfigError('columnId', `unknown column "${id}"`);
  };
  const fieldOf = (id: string): string | undefined => {
    const field = known.get(id)?.field;
    return field !== undefined && !field.includes('.') ? field : undefined;
  };
  const isCellEditable = (rowId: string, columnId: string): boolean => {
    requireColumn(columnId);
    if (!api.getRowNode(rowId))
      throw new GridConfigError('rowId', `unknown row "${rowId}"`);
    return editable.get(columnId) === true && fieldOf(columnId) !== undefined;
  };
  const notify = (
    editing: boolean,
    cell: { rowId: string; columnId: string },
  ) => {
    try {
      options.onEditingChanged?.({
        editing,
        cell: { rowId: cell.rowId, columnId: cell.columnId },
      });
    } catch (error) {
      console.error(error);
    }
  };

  const controller: CellEditing = {
    isCellEditable,
    setColumnEditable(columnId, value) {
      requireColumn(columnId);
      editable.set(columnId, value);
      if (!value && current?.columnId === columnId)
        controller.stopEditing(true);
    },
    startEditing(rowId, columnId) {
      if (disposed) return false;
      if (!isCellEditable(rowId, columnId)) return false;
      if (current) {
        if (current.rowId === rowId && current.columnId === columnId)
          return true;
        controller.stopEditing(false);
      }
      const node = api.getRowNode(rowId);
      if (!node) return false;
      const raw = options.source?.raw(node.data, columnId);
      const original =
        raw === undefined ? api.getCellValue(node.data, columnId) : raw;
      current = { rowId, columnId, text: formatCellText(original), original };
      state = 'editing';
      notify(true, current);
      return true;
    },
    stopEditing(cancel = false) {
      if (state !== 'editing' || !current) return false;
      const edit = current;
      const finish = () => {
        current = undefined;
        state = 'idle';
        notify(false, edit);
      };
      if (cancel) {
        finish();
        return true;
      }
      const parsed = options.source?.parse(
        edit.columnId,
        edit.text,
        edit.original,
      );
      let next: unknown = parsed ?? edit.text;
      if (
        parsed === undefined &&
        typeof edit.original === 'boolean' &&
        (edit.text === 'true' || edit.text === 'false')
      )
        next = edit.text === 'true';
      if (parsed === undefined && typeof edit.original === 'number') {
        const n = Number(edit.text);
        if (!edit.text.trim() || !Number.isFinite(n)) return false;
        next = n;
      }
      const same =
        Object.is(next, edit.original) ||
        ((edit.original === null || edit.original === undefined) &&
          next === '');
      const change: CellValueChanged = {
        rowId: edit.rowId,
        columnId: edit.columnId,
        oldValue: edit.original,
        newValue: next,
      };
      const write = () => {
        const node = api.getRowNode(edit.rowId);
        const field = fieldOf(edit.columnId);
        if (!node || field === undefined) return;
        const rows = api.getState().rows.slice();
        rows[node.index] = { ...node.data, [field]: next };
        api.setRows(rows);
        api.flush();
      };
      const report = () => {
        try {
          options.onCellValueChanged?.(change);
        } catch (error) {
          console.error(error);
        }
      };
      if (!same && options.interceptCommit) {
        finish();
        options.interceptCommit(change, () => {
          if (api.isDisposed()) return;
          write();
          report();
        });
        return true;
      }
      state = 'committing';
      try {
        if (!same) write();
      } catch (error) {
        state = 'editing';
        throw error;
      }
      finish();
      if (!same) report();
      return true;
    },
    isEditing: () => state === 'editing',
    getEditingCell: () =>
      current && {
        rowId: current.rowId,
        columnId: current.columnId,
        value: current.text,
        originalValue: current.original,
      },
    getState: () => state,
    setEditorValue(text) {
      if (state === 'editing' && current) current.text = text;
    },
    getEditorLabel(rowId, columnId) {
      requireColumn(columnId);
      const column = known.get(columnId);
      return `${column?.header ?? columnId}, row ${rowId}`;
    },
    dispose() {
      disposed = true;
      current = undefined;
      state = 'idle';
      stop();
    },
  };
  const stop = api.subscribe(
    (s) => s.rows,
    () => {
      if (current && !api.getRowNode(current.rowId))
        controller.stopEditing(true);
    },
  );
  api.onDispose(() => controller.dispose());
  return controller;
}
