import { type GridApi } from './create-grid.js';
import { createCellEditing, type CellEditingColumn } from './cell-editing.js';
import { formatCellText } from './local-data.js';

/** What triggered an edit operation. Programmatic calls default to 'api'. */
export type EditEventSource = 'api' | 'keyboard' | 'pointer' | 'blur';

export type EditEventName =
  | 'beforeEditStart'
  | 'editStart'
  | 'editorValueChanging'
  | 'beforeCommit'
  | 'commit'
  | 'editCancel'
  | 'editEnd';

/** Payload shared by every lifecycle event. */
export interface EditEvent<TRow extends object = object> {
  readonly type: EditEventName;
  readonly rowId: string;
  readonly columnId: string;
  readonly row: TRow;
  readonly oldValue: unknown;
  readonly newValue: unknown;
  readonly source: EditEventSource;
}

export interface EditEndEvent<
  TRow extends object = object,
> extends EditEvent<TRow> {
  readonly reason: 'commit' | 'cancel';
}

export interface BeforeEditStartEvent<
  TRow extends object = object,
> extends EditEvent<TRow> {
  readonly defaultPrevented: boolean;
  preventDefault(): void;
}

export interface BeforeCommitEvent<
  TRow extends object = object,
> extends BeforeEditStartEvent<TRow> {
  /** Replaces the value that will be stored. `newValue` reflects it. */
  setValue(value: unknown): void;
}

export interface EditLifecycleOptions<TRow extends object> {
  readonly columns?: readonly CellEditingColumn[];
  readonly onBeforeEditStart?: (event: BeforeEditStartEvent<TRow>) => void;
  readonly onEditStart?: (event: EditEvent<TRow>) => void;
  readonly onEditorValueChanging?: (event: EditEvent<TRow>) => void;
  readonly onBeforeCommit?: (event: BeforeCommitEvent<TRow>) => void;
  readonly onCommit?: (event: EditEvent<TRow>) => void;
  readonly onEditCancel?: (event: EditEvent<TRow>) => void;
  readonly onEditEnd?: (event: EditEndEvent<TRow>) => void;
  /** Receives errors thrown by handlers. Defaults to console.error. A throwing handler never vetoes. */
  readonly onError?: (error: unknown) => void;
  /** Polite live-region text when an edit is vetoed. */
  readonly announce?: (text: string) => void;
}

export interface EditLifecycle {
  /** Returns false when vetoed, not editable, or queued because it was called from a handler. */
  startEditing(
    rowId: string,
    columnId: string,
    source?: EditEventSource,
  ): boolean;
  setEditorValue(text: string, source?: EditEventSource): void;
  /** Returns false when vetoed or the value is invalid; the editor stays open. */
  commit(source?: EditEventSource): boolean;
  cancel(source?: EditEventSource): boolean;
  /** Starts, sets and commits in one call with source 'api'. A vetoed commit cancels the edit. */
  setCellValue(rowId: string, columnId: string, value: unknown): boolean;
  isEditing(): boolean;
  getEditingCell():
    | {
        readonly rowId: string;
        readonly columnId: string;
        readonly value: string;
      }
    | undefined;
  dispose(): void;
}

/**
 * Edit lifecycle events around cell editing. Order: beforeEditStart, editStart,
 * editorValueChanging*, beforeCommit, commit, editEnd; or editCancel, editEnd.
 * Calls made from inside a handler are queued and run after the current operation.
 */
export function createEditLifecycle<TRow extends object>(
  api: GridApi<TRow>,
  options: EditLifecycleOptions<TRow> = {},
): EditLifecycle {
  let internal = false;
  let active:
    { rowId: string; columnId: string; original: unknown } | undefined;
  let busy = 0;
  const queue: (() => unknown)[] = [];
  const report = options.onError ?? ((error: unknown) => console.error(error));

  const safe = <E>(handler: ((event: E) => void) | undefined, event: E) => {
    try {
      handler?.(event);
    } catch (error) {
      report(error);
    }
  };
  const rowOf = (rowId: string) => api.getRowNode(rowId)?.data as TRow;
  const base = (
    type: EditEventName,
    rowId: string,
    columnId: string,
    oldValue: unknown,
    newValue: unknown,
    source: EditEventSource,
  ): EditEvent<TRow> => ({
    type,
    rowId,
    columnId,
    row: rowOf(rowId),
    oldValue,
    newValue,
    source,
  });

  const finish = (
    reason: 'commit' | 'cancel',
    edit: { rowId: string; columnId: string; original: unknown },
    newValue: unknown,
    source: EditEventSource,
  ) => {
    if (reason === 'cancel')
      safe(
        options.onEditCancel,
        base(
          'editCancel',
          edit.rowId,
          edit.columnId,
          edit.original,
          edit.original,
          source,
        ),
      );
    safe(options.onEditEnd, {
      ...base(
        'editEnd',
        edit.rowId,
        edit.columnId,
        edit.original,
        newValue,
        source,
      ),
      reason,
    });
  };

  const editing = createCellEditing<TRow>(api, {
    ...(options.columns && { columns: options.columns }),
    onEditingChanged: ({ editing: on }) => {
      if (on || internal || !active) return;
      const edit = active;
      active = undefined;
      finish('cancel', edit, edit.original, 'api');
    },
  });

  const run = (work: () => boolean): boolean => {
    if (busy > 0) {
      queue.push(work);
      return false;
    }
    busy++;
    let result = false;
    try {
      result = work();
    } finally {
      busy--;
    }
    if (busy === 0) {
      busy++;
      try {
        for (let next = queue.shift(); next; next = queue.shift()) {
          try {
            next();
          } catch (error) {
            report(error);
          }
        }
      } finally {
        busy--;
      }
    }
    return result;
  };

  const veto = (text: string) => {
    try {
      options.announce?.(text);
    } catch (error) {
      report(error);
    }
  };

  const doCommit = (source: EditEventSource): boolean => {
    const edit = active;
    if (!edit) return false;
    const text = editing.getEditingCell()?.value ?? '';
    let proposed: unknown = text;
    if (typeof edit.original === 'number') {
      const n = Number(text);
      if (text.trim() && Number.isFinite(n)) proposed = n;
    }
    let value = proposed;
    let prevented = false;
    const event: BeforeCommitEvent<TRow> = {
      type: 'beforeCommit',
      rowId: edit.rowId,
      columnId: edit.columnId,
      row: rowOf(edit.rowId),
      oldValue: edit.original,
      get newValue() {
        return value;
      },
      source,
      get defaultPrevented() {
        return prevented;
      },
      preventDefault() {
        prevented = true;
      },
      setValue(next) {
        value = next;
      },
    };
    safe(options.onBeforeCommit, event);
    if (prevented) {
      veto(`Change to ${edit.columnId} was not accepted`);
      return false;
    }
    editing.setEditorValue(formatCellText(value));
    internal = true;
    let ok = false;
    try {
      ok = editing.stopEditing(false);
    } finally {
      internal = false;
    }
    if (!ok) return false;
    active = undefined;
    safe(
      options.onCommit,
      base('commit', edit.rowId, edit.columnId, edit.original, value, source),
    );
    finish('commit', edit, value, source);
    return true;
  };

  const doCancel = (source: EditEventSource): boolean => {
    const edit = active;
    if (!edit) return false;
    internal = true;
    try {
      editing.stopEditing(true);
    } finally {
      internal = false;
    }
    active = undefined;
    finish('cancel', edit, edit.original, source);
    return true;
  };

  const doStart = (
    rowId: string,
    columnId: string,
    source: EditEventSource,
  ): boolean => {
    if (!editing.isCellEditable(rowId, columnId)) return false;
    if (active) {
      if (active.rowId === rowId && active.columnId === columnId) return true;
      if (!doCommit(source)) return false;
    }
    const node = api.getRowNode(rowId);
    if (!node) return false;
    const old = api.getCellValue(node.data, columnId);
    let prevented = false;
    const event: BeforeEditStartEvent<TRow> = {
      ...base('beforeEditStart', rowId, columnId, old, old, source),
      get defaultPrevented() {
        return prevented;
      },
      preventDefault() {
        prevented = true;
      },
    };
    safe(options.onBeforeEditStart, event);
    if (prevented) {
      veto(`Editing ${columnId} was prevented`);
      return false;
    }
    if (!editing.startEditing(rowId, columnId)) return false;
    active = { rowId, columnId, original: old };
    safe(
      options.onEditStart,
      base('editStart', rowId, columnId, old, old, source),
    );
    return true;
  };

  const controller: EditLifecycle = {
    startEditing: (rowId, columnId, source = 'api') =>
      run(() => doStart(rowId, columnId, source)),
    setEditorValue(text, source = 'keyboard') {
      run(() => {
        const edit = active;
        if (!edit) return false;
        editing.setEditorValue(text);
        safe(
          options.onEditorValueChanging,
          base(
            'editorValueChanging',
            edit.rowId,
            edit.columnId,
            edit.original,
            text,
            source,
          ),
        );
        return true;
      });
    },
    commit: (source = 'keyboard') => run(() => doCommit(source)),
    cancel: (source = 'keyboard') => run(() => doCancel(source)),
    setCellValue: (rowId, columnId, value) =>
      run(() => {
        if (!doStart(rowId, columnId, 'api')) return false;
        editing.setEditorValue(formatCellText(value));
        if (!doCommit('api')) {
          doCancel('api');
          return false;
        }
        return true;
      }),
    isEditing: () => active !== undefined,
    getEditingCell() {
      const cell = editing.getEditingCell();
      return (
        cell && {
          rowId: cell.rowId,
          columnId: cell.columnId,
          value: cell.value,
        }
      );
    },
    dispose() {
      active = undefined;
      queue.length = 0;
      editing.dispose();
    },
  };
  api.onDispose(() => controller.dispose());
  return controller;
}
