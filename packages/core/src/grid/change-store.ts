/**
 * Pending changes and undo history of rows (GRID-A15-F13 to F15). Changes are
 * the difference against a baseline, so a value typed back to its original is
 * clean again; history keeps the reversible operations in labelled groups.
 */
type Row = Record<string, unknown>;

export type RowChangeState = 'unchanged' | 'added' | 'updated' | 'deleted';

export interface FieldChange {
  readonly field: string;
  readonly original: unknown;
  readonly current: unknown;
}

export interface PendingChange<TRow extends object = Row> {
  readonly rowId: string;
  readonly type: 'added' | 'updated' | 'deleted';
  /** The row as it is now; the removed row for a deletion. */
  readonly row: TRow;
  /** The confirmed row; absent for an added row. */
  readonly original: TRow | undefined;
  readonly fields: readonly FieldChange[];
}

export type ChangeOperation =
  | {
      readonly type: 'set';
      readonly rowId: string;
      readonly field: string;
      readonly before: unknown;
      readonly after: unknown;
    }
  | {
      readonly type: 'add' | 'remove';
      readonly rowId: string;
      readonly row: Row;
      readonly index: number;
    };

export interface GridHistoryEntry {
  readonly id: number;
  readonly label: string;
  readonly operations: readonly ChangeOperation[];
  /** `saved` once the server confirmed every row of the entry. */
  syncState: 'unsaved' | 'saved';
}

export interface HistoryState {
  readonly undo: number;
  readonly redo: number;
  readonly canUndo: boolean;
  readonly canRedo: boolean;
}

export interface ChangeStoreOptions {
  /** Most undo steps kept. Defaults to 100. */
  readonly maxSteps?: number;
  /** Approximate size of the history, from the length of its JSON. */
  readonly maxMemoryKb?: number;
  readonly onTrimmed?: (dropped: readonly GridHistoryEntry[]) => void;
  readonly onWarning?: (message: string) => void;
  /** Called after any change of rows, baseline or history. */
  readonly onChange?: () => void;
}

export interface ChangeStoreHost {
  rows(): readonly Row[];
  setRows(rows: readonly Row[]): void;
  idOf(row: Row, index: number): string;
  /** History label of the built-in operations. Defaults to English. */
  label?(kind: 'edit' | 'add' | 'remove'): string;
}

const same = (a: unknown, b: unknown): boolean =>
  Object.is(a, b) ||
  (a instanceof Date && b instanceof Date && a.getTime() === b.getTime()) ||
  (typeof a === 'object' &&
    typeof b === 'object' &&
    a !== null &&
    b !== null &&
    JSON.stringify(a) === JSON.stringify(b));

export function diffFields(before: Row, after: Row): FieldChange[] {
  return [...new Set([...Object.keys(before), ...Object.keys(after)])]
    .filter((field) => !same(before[field], after[field]))
    .map((field) => ({
      field,
      original: before[field],
      current: after[field],
    }));
}

export function createChangeStore(
  host: ChangeStoreHost,
  options: ChangeStoreOptions = {},
) {
  let baseline = new Map<string, Row>();
  let order: string[] = [];
  let undoStack: GridHistoryEntry[] = [];
  let redoStack: GridHistoryEntry[] = [];
  let group: { label: string; operations: ChangeOperation[] } | undefined;
  let depth = 0;
  let serial = 0;
  let transaction: number | undefined;

  const ids = () => host.rows().map((row, index) => host.idOf(row, index));
  const find = (rowId: string) => ids().indexOf(rowId);
  const changed = () => options.onChange?.();
  const labelOf = (kind: 'edit' | 'add' | 'remove') =>
    host.label?.(kind) ??
    { edit: 'Edit', add: 'Add row', remove: 'Delete rows' }[kind];

  const reset = () => {
    order = ids();
    baseline = new Map(
      host.rows().map((row, index) => [order[index]!, row] as const),
    );
    undoStack = [];
    redoStack = [];
    group = undefined;
    depth = 0;
    transaction = undefined;
    changed();
  };

  const getPendingChanges = (): PendingChange[] => {
    const out: PendingChange[] = [];
    const present = new Set<string>();
    host.rows().forEach((row, index) => {
      const rowId = host.idOf(row, index);
      present.add(rowId);
      const original = baseline.get(rowId);
      if (!original)
        out.push({
          rowId,
          type: 'added',
          row,
          original: undefined,
          fields: diffFields({}, row),
        });
      else if (original !== row) {
        const fields = diffFields(original, row);
        if (fields.length)
          out.push({ rowId, type: 'updated', row, original, fields });
      }
    });
    for (const [rowId, original] of baseline)
      if (!present.has(rowId))
        out.push({
          rowId,
          type: 'deleted',
          row: original,
          original,
          fields: [],
        });
    return out;
  };

  const size = (entry: GridHistoryEntry) =>
    JSON.stringify(entry.operations)?.length ?? 0;
  const trim = () => {
    const max = options.maxSteps ?? 100;
    const limit = (options.maxMemoryKb ?? Infinity) * 1024;
    const dropped: GridHistoryEntry[] = [];
    let total =
      limit === Infinity ? 0 : undoStack.reduce((sum, e) => sum + size(e), 0);
    while (undoStack.length && (undoStack.length > max || total > limit)) {
      const entry = undoStack.shift()!;
      if (limit !== Infinity) total -= size(entry);
      dropped.push(entry);
    }
    if (dropped.length) options.onTrimmed?.(dropped);
  };

  const push = (label: string, operations: readonly ChangeOperation[]) => {
    if (!operations.length) return;
    undoStack.push({
      id: ++serial,
      label,
      operations,
      syncState: 'unsaved',
    });
    redoStack = [];
    trim();
  };

  /** Records an operation that already happened. */
  const record = (operation: ChangeOperation, label: string) => {
    if (group) group.operations.push(operation);
    else push(label, [operation]);
    changed();
  };

  const beginHistoryGroup = (label: string) => {
    if (depth++ > 0) return;
    group = { label, operations: [] };
    const opened = group;
    // A forgotten end must not swallow every later edit.
    setTimeout(() => {
      if (group !== opened) return;
      options.onWarning?.(`History group "${label}" was not closed.`);
      depth = 1;
      endHistoryGroup();
    }, 0);
  };
  const endHistoryGroup = () => {
    if (!depth || --depth > 0 || !group) return;
    const { label, operations } = group;
    group = undefined;
    push(label, operations);
    changed();
  };

  const run = (operation: ChangeOperation, backwards: boolean) => {
    const rows = host.rows().slice();
    const at = find(operation.rowId);
    if (operation.type === 'set') {
      if (at < 0) return;
      rows[at] = {
        ...rows[at],
        [operation.field]: backwards ? operation.before : operation.after,
      };
    } else if ((operation.type === 'add') === backwards) {
      if (at < 0) return;
      rows.splice(at, 1);
    } else {
      if (at >= 0) return;
      rows.splice(Math.min(operation.index, rows.length), 0, operation.row);
    }
    host.setRows(rows);
  };

  const step = (backwards: boolean): GridHistoryEntry | undefined => {
    const entry = (backwards ? undoStack : redoStack).pop();
    if (!entry) return undefined;
    const list = backwards ? [...entry.operations].reverse() : entry.operations;
    for (const operation of list) run(operation, backwards);
    (backwards ? redoStack : undoStack).push(entry);
    changed();
    return entry;
  };

  /** Applies and records new field values of one row. */
  const setValues = (rowId: string, values: Row, label = labelOf('edit')) => {
    const at = find(rowId);
    if (at < 0) return false;
    const rows = host.rows().slice();
    const row = rows[at]!;
    const fields = Object.keys(values).filter(
      (field) => !same(row[field], values[field]),
    );
    if (!fields.length) return false;
    rows[at] = { ...row, ...values };
    host.setRows(rows);
    const operations = fields.map((field): ChangeOperation => ({
      type: 'set',
      rowId,
      field,
      before: row[field],
      after: values[field],
    }));
    if (group) group.operations.push(...operations);
    else push(label, operations);
    changed();
    return true;
  };

  const addRow = (row: Row, index = host.rows().length) => {
    const rows = host.rows().slice();
    rows.splice(index, 0, row);
    host.setRows(rows);
    record(
      { type: 'add', rowId: host.idOf(row, index), row, index },
      labelOf('add'),
    );
  };

  const removeRows = (rowIds: readonly string[]) => {
    beginHistoryGroup(labelOf('remove'));
    for (const rowId of rowIds) {
      const index = find(rowId);
      if (index < 0) continue;
      const rows = host.rows().slice();
      const [row] = rows.splice(index, 1);
      host.setRows(rows);
      record({ type: 'remove', rowId, row: row!, index }, labelOf('remove'));
    }
    endHistoryGroup();
  };

  /** Makes the current value of a row the confirmed one. */
  const confirm = (rowId: string, row: Row | undefined) => {
    if (row === undefined) {
      baseline.delete(rowId);
      order = order.filter((id) => id !== rowId);
    } else {
      baseline.set(rowId, row);
      if (!order.includes(rowId)) order.push(rowId);
    }
    const dirty = new Set(getPendingChanges().map((change) => change.rowId));
    for (const entry of undoStack)
      if (entry.operations.every((operation) => !dirty.has(operation.rowId)))
        entry.syncState = 'saved';
    changed();
  };

  /** A saved row came back with another id: history follows it. */
  const renameRow = (from: string, to: string) => {
    const moved = (entry: GridHistoryEntry): GridHistoryEntry => ({
      ...entry,
      operations: entry.operations.map((operation) =>
        operation.rowId === from ? { ...operation, rowId: to } : operation,
      ),
    });
    undoStack = undoStack.map(moved);
    redoStack = redoStack.map(moved);
  };

  /** Puts a row back to its confirmed value, without a history entry. */
  const revertRow = (rowId: string) => {
    const original = baseline.get(rowId);
    const at = find(rowId);
    const rows = host.rows().slice();
    if (!original) {
      if (at >= 0) rows.splice(at, 1);
    } else if (at >= 0) rows[at] = original;
    else rows.splice(Math.min(order.indexOf(rowId), rows.length), 0, original);
    host.setRows(rows);
    const keeps = (entry: GridHistoryEntry) =>
      entry.operations.every((operation) => operation.rowId !== rowId);
    undoStack = undoStack.filter(keeps);
    redoStack = redoStack.filter(keeps);
    changed();
  };

  return {
    reset,
    getPendingChanges,
    hasChanges: () => getPendingChanges().length > 0,
    getRowState(rowId: string): RowChangeState {
      return (
        getPendingChanges().find((change) => change.rowId === rowId)?.type ??
        'unchanged'
      );
    },
    original: (rowId: string) => baseline.get(rowId),
    record,
    setValues,
    addRow,
    removeRows,
    confirm,
    renameRow,
    revertRow,
    beginTransaction() {
      transaction = undoStack.at(-1)?.id ?? 0;
    },
    /** Accepts every pending change as the new baseline. */
    commitTransaction() {
      reset();
    },
    /** Reverts to the baseline, or to the start of the open transaction. */
    rollbackTransaction() {
      if (transaction !== undefined) {
        const mark = transaction;
        while ((undoStack.at(-1)?.id ?? 0) > mark) step(true);
        redoStack = [];
        transaction = undefined;
        changed();
        return;
      }
      const current = new Map(
        host.rows().map((row, i) => [host.idOf(row, i), row] as const),
      );
      host.setRows(
        order.flatMap((id) => {
          const row = baseline.get(id) ?? current.get(id);
          return row ? [row] : [];
        }),
      );
      undoStack = [];
      redoStack = [];
      changed();
    },
    beginHistoryGroup,
    endHistoryGroup,
    undo: () => step(true),
    redo: () => step(false),
    getHistory: (): readonly GridHistoryEntry[] => undoStack,
    historyState: (): HistoryState => ({
      undo: undoStack.length,
      redo: redoStack.length,
      canUndo: undoStack.length > 0,
      canRedo: redoStack.length > 0,
    }),
    clearHistory() {
      undoStack = [];
      redoStack = [];
      changed();
    },
  };
}

export type ChangeStore = ReturnType<typeof createChangeStore>;
