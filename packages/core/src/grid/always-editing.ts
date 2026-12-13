export interface AlwaysEditingOptions {
  readonly rowCount: number;
  /** Columns that show an editor. Default: every editable column. */
  readonly alwaysEditingColumns?: readonly string[];
  readonly buffer?: number;
  readonly commitOn?: 'change' | 'blur';
  readonly isReadOnly?: (rowId: string, columnId: string) => boolean;
  readonly validate?: (columnId: string, value: unknown) => string | null;
  readonly getRowId: (index: number) => string;
  readonly getValue: (rowId: string, columnId: string) => unknown;
  readonly commit: (rowId: string, columnId: string, value: unknown) => void;
}

export interface EditorSlot {
  readonly rowId: string;
  readonly columnId: string;
  readonly value: unknown;
  readonly readOnly: boolean;
  readonly error: string | null;
}

export interface AlwaysEditing {
  /** Editors for the viewport plus the buffer, bound to their current rows. */
  slots(
    firstRow: number,
    lastRow: number,
    columns: readonly string[],
  ): readonly EditorSlot[];
  /** Typed text. Commits at once on change mode, otherwise at blur. */
  input(rowId: string, columnId: string, value: unknown): string | null;
  blur(rowId: string, columnId: string): string | null;
  /** Uncommitted text survives scrolling for the focused editor. */
  pending(rowId: string, columnId: string): unknown;
  /** Arrow keys move the caret in text inputs. Ctrl+Arrow moves between cells. */
  keyAction(key: string, ctrl: boolean, isText: boolean): 'caret' | 'cell';
  /** Live editor count, which stays bounded by the viewport. */
  readonly created: () => number;
}

export function createAlwaysEditing(
  options: AlwaysEditingOptions,
): AlwaysEditing {
  const draft = new Map<string, unknown>();
  const key = (r: string, c: string) => JSON.stringify([r, c]);
  const buffer = options.buffer ?? 3;
  let created = 0;
  const tryCommit = (r: string, c: string, value: unknown) => {
    if (options.isReadOnly?.(r, c)) return null;
    const error = options.validate?.(c, value) ?? null;
    if (error === null) {
      options.commit(r, c, value);
      draft.delete(key(r, c));
    }
    return error;
  };
  return {
    created: () => created,
    slots(first, last, columns) {
      const from = Math.max(0, first - buffer);
      const to = Math.min(options.rowCount - 1, last + buffer);
      const cols = options.alwaysEditingColumns
        ? columns.filter((c) => options.alwaysEditingColumns!.includes(c))
        : columns;
      const out: EditorSlot[] = [];
      for (let i = from; i <= to; i++) {
        const rowId = options.getRowId(i);
        for (const columnId of cols) {
          const k = key(rowId, columnId);
          const value = draft.has(k)
            ? draft.get(k)
            : options.getValue(rowId, columnId);
          out.push({
            rowId,
            columnId,
            value,
            readOnly: options.isReadOnly?.(rowId, columnId) ?? false,
            error: null,
          });
        }
      }
      created = out.length;
      return out;
    },
    input(rowId, columnId, value) {
      if (options.isReadOnly?.(rowId, columnId)) return null;
      draft.set(key(rowId, columnId), value);
      return (options.commitOn ?? 'blur') === 'change'
        ? tryCommit(rowId, columnId, value)
        : null;
    },
    blur(rowId, columnId) {
      const k = key(rowId, columnId);
      return draft.has(k) ? tryCommit(rowId, columnId, draft.get(k)) : null;
    },
    pending: (r, c) => draft.get(key(r, c)),
    keyAction: (k, ctrl, isText) =>
      k.startsWith('Arrow') && isText && !ctrl ? 'caret' : 'cell',
  };
}
