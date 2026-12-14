export interface RangeCellChange {
  readonly rowId: string;
  readonly columnId: string;
  readonly oldValue: unknown;
  readonly newValue: unknown;
}

export interface RangeHistoryEntry<TSelection = unknown> {
  readonly label: string;
  readonly changes: readonly RangeCellChange[];
  readonly selection?: TSelection;
}

export interface RangeHistoryOptions<TSelection = unknown> {
  /** Writes values into the data store. */
  readonly apply: (
    writes: readonly { rowId: string; columnId: string; value: unknown }[],
  ) => void;
  /** Restores the selection that was active before an operation. */
  readonly restoreSelection?: (selection: TSelection) => void;
  readonly enabled?: boolean;
  /** Maximum entries, oldest dropped first. Defaults to 100. */
  readonly limit?: number;
}

export interface RangeHistory<TSelection = unknown> {
  /** Applies the changes and records them as one entry. Returns false when history is off. */
  execute(
    label: string,
    changes: readonly RangeCellChange[],
    selection?: TSelection,
  ): void;
  /** Records changes already applied. */
  record(
    label: string,
    changes: readonly RangeCellChange[],
    selection?: TSelection,
  ): void;
  /** Applies changes forward or in reverse without recording. */
  applyRaw(
    changes: readonly RangeCellChange[],
    direction: 'forward' | 'reverse',
  ): void;
  undo(): string | undefined;
  redo(): string | undefined;
  canUndo(): boolean;
  canRedo(): boolean;
  /** Entry labels, oldest first. */
  getEntries(): readonly string[];
  setEnabled(enabled: boolean): void;
  setLimit(limit: number): void;
  /** Drops everything, for example after the data was replaced externally. */
  clear(): void;
  on(
    listener: (change: {
      canUndo: boolean;
      canRedo: boolean;
      size: number;
      announcement?: string;
    }) => void,
  ): () => void;
}

export function createRangeHistory<TSelection = unknown>(
  options: RangeHistoryOptions<TSelection>,
): RangeHistory<TSelection> {
  let enabled = options.enabled ?? true;
  let limit = Math.max(0, options.limit ?? 100);
  let undoStack: RangeHistoryEntry<TSelection>[] = [];
  let redoStack: RangeHistoryEntry<TSelection>[] = [];
  const listeners = new Set<
    (change: {
      canUndo: boolean;
      canRedo: boolean;
      size: number;
      announcement?: string;
    }) => void
  >();
  const emit = (announcement?: string) => {
    const change = {
      canUndo: undoStack.length > 0,
      canRedo: redoStack.length > 0,
      size: undoStack.length,
      ...(announcement ? { announcement } : {}),
    };
    for (const listener of listeners) listener(change);
  };
  const applyRaw: RangeHistory<TSelection>['applyRaw'] = (
    changes,
    direction,
  ) => {
    const ordered = direction === 'forward' ? changes : [...changes].reverse();
    options.apply(
      ordered.map((c) => ({
        rowId: c.rowId,
        columnId: c.columnId,
        value: direction === 'forward' ? c.newValue : c.oldValue,
      })),
    );
  };
  const record: RangeHistory<TSelection>['record'] = (
    label,
    changes,
    selection,
  ) => {
    if (!enabled || limit === 0 || changes.length === 0) return;
    undoStack.push({
      label,
      changes,
      ...(selection !== undefined ? { selection } : {}),
    });
    if (undoStack.length > limit)
      undoStack = undoStack.slice(undoStack.length - limit);
    redoStack = [];
    emit();
  };
  return {
    execute(label, changes, selection) {
      if (changes.length === 0) return;
      applyRaw(changes, 'forward');
      record(label, changes, selection);
    },
    record,
    applyRaw,
    undo() {
      const entry = undoStack.pop();
      if (!entry) return undefined;
      applyRaw(entry.changes, 'reverse');
      if (entry.selection !== undefined)
        options.restoreSelection?.(entry.selection);
      redoStack.push(entry);
      emit(`Undid ${entry.label}`);
      return entry.label;
    },
    redo() {
      const entry = redoStack.pop();
      if (!entry) return undefined;
      applyRaw(entry.changes, 'forward');
      undoStack.push(entry);
      emit(`Redid ${entry.label}`);
      return entry.label;
    },
    canUndo: () => undoStack.length > 0,
    canRedo: () => redoStack.length > 0,
    getEntries: () => undoStack.map((e) => e.label),
    setEnabled(value) {
      enabled = value;
      if (!value) {
        undoStack = [];
        redoStack = [];
        emit();
      }
    },
    setLimit(value) {
      limit = Math.max(0, value);
      if (undoStack.length > limit)
        undoStack = undoStack.slice(undoStack.length - limit);
      emit();
    },
    clear() {
      undoStack = [];
      redoStack = [];
      emit();
    },
    on(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
