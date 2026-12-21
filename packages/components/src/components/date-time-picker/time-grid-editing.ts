import { type TimeGridCell, type TimeGridOptions, type Entry, type TimeGridFilter, type TimeGridChange, type TimeGridEventName, type TimeGridStartTrigger, parseTimeText, type TimeGridCellError } from './time-grid-parsing.js';



/** Cells, edit sessions, validation and writes of the time grid model. */
export class TimeGridEditing {
  readonly columns: readonly string[];

  rows: Record<string, string | null>[];

  editing: TimeGridCell | undefined;

  /** The cell that has navigation focus. */
  current: TimeGridCell;

  draft: string | null = null;

  veto: string | undefined;

  readonly options: TimeGridOptions;

  protected readonly listeners = new Map<string, ((detail: unknown) => void)[]>();

  protected readonly flagged = new Map<string, string>();

  protected undoStack: Entry[] = [];

  protected redoStack: Entry[] = [];

  protected filters = new Map<string, TimeGridFilter>();

  protected lastPaste: readonly TimeGridChange[] = [];

  protected beforeEdit: string | null = null;


  constructor(options: TimeGridOptions) {
    this.options = options;
    this.columns = options.columns;
    this.rows = options.rows.map((r) => ({ ...r }));
    this.current = { row: 0, column: this.columns[0] ?? '' };
  }


  on(name: TimeGridEventName, listener: (detail: unknown) => void): void {
    this.listeners.set(name, [...(this.listeners.get(name) ?? []), listener]);
  }


  protected emit(name: TimeGridEventName, detail: unknown): void {
    for (const l of this.listeners.get(name) ?? []) l(detail);
  }


  value(cell: TimeGridCell): string | null {
    return this.rows[cell.row]?.[cell.column] ?? null;
  }


  // ---- F09: editor triggers --------------------------------------------------

  isEditable(cell: TimeGridCell): boolean {
    return this.options.cellEditableCondition?.(cell) ?? true;
  }


  /** Starts editing from a trigger; typing seeds the draft with the typed text. */
  begin(
    trigger: TimeGridStartTrigger,
    cell = this.current,
    typed = '',
  ): boolean {
    const allowed = this.options.startEditOn ?? [
      'dblclick',
      'enter',
      'f2',
      'typing',
    ];
    if (!allowed.includes(trigger) || !this.isEditable(cell)) return false;
    this.current = cell;
    this.editing = cell;
    this.beforeEdit = this.value(cell);
    this.draft = trigger === 'typing' ? typed : this.beforeEdit;
    this.veto = undefined;
    this.emit('beginCellEdit', {
      ...cell,
      value: this.beforeEdit,
      trigger,
      draft: this.draft,
    });
    return true;
  }


  setDraft(text: string | null): void {
    this.draft = text;
  }


  // ---- F10 / F12: commit, cancel, validation ----------------------------------

  /** Errors the validators raise for a candidate value in a cell. */
  validate(cell: TimeGridCell, value: string | null): string | undefined {
    const row = { ...this.rows[cell.row], [cell.column]: value };
    return (
      this.options.validators?.[cell.column]?.(value, row) ??
      this.options.rowValidator?.(row)
    );
  }


  commitEdit(): boolean {
    const cell = this.editing;
    if (!cell) return false;
    const parsed =
      this.draft === null || this.draft === ''
        ? null
        : (parseTimeText(this.draft) ?? undefined);
    const message =
      parsed === undefined ? 'Not a valid time.' : this.validate(cell, parsed);
    const change: TimeGridChange = {
      ...cell,
      oldValue: this.beforeEdit,
      newValue: parsed ?? null,
    };
    if (message) {
      this.emit('cellError', { ...cell, message });
      const policy = this.options.invalidCommitPolicy ?? 'block';
      if (policy === 'block') {
        this.veto = message;
        return false;
      }
      if (policy === 'revert' || parsed === undefined)
        return this.finish(cell, 'cancel');
      this.flagged.set(`${cell.row}:${cell.column}`, message);
    } else {
      this.flagged.delete(`${cell.row}:${cell.column}`);
      const vetoed = this.options.beforeCommit?.(change);
      if (vetoed) {
        this.veto = vetoed;
        return false;
      }
    }
    this.write(change);
    this.record([change]);
    this.emit('afterCellEdit', change);
    return this.finish(cell, 'commit');
  }


  cancelEdit(): boolean {
    const cell = this.editing;
    if (!cell) return false;
    return this.finish(cell, 'cancel');
  }


  protected finish(cell: TimeGridCell, how: 'commit' | 'cancel'): boolean {
    if (how === 'cancel')
      this.emit('cancelCellEdit', {
        ...cell,
        oldValue: this.beforeEdit,
        draft: this.draft,
      });
    this.editing = undefined;
    this.draft = null;
    this.veto = undefined;
    return how === 'commit';
  }


  /** The user clicked elsewhere: follow blurPolicy. */
  blur(): void {
    if (!this.editing) return;
    if ((this.options.blurPolicy ?? 'commit') === 'commit') this.commitEdit();
    else this.cancelEdit();
  }


  getCellErrors(): readonly TimeGridCellError[] {
    return [...this.flagged].map(([key, message]) => {
      const [row, column] = key.split(':');
      return { row: Number(row), column: column ?? '', message };
    });
  }


  protected write(change: TimeGridChange): void {
    const row = this.rows[change.row];
    if (row) row[change.column] = change.newValue;
  }


  // ---- F21: history -----------------------------------------------------------

  protected record(changes: readonly TimeGridChange[]): void {
    if (!this.options.enableEditHistory) return;
    this.undoStack.push({ changes });
    const limit = this.options.historyLimit ?? 100;
    while (this.undoStack.length > limit) this.undoStack.shift();
    this.redoStack = [];
    this.emit('historyChanged', this.historyState());
  }


  historyState(): { undo: number; redo: number } {
    return { undo: this.undoStack.length, redo: this.redoStack.length };
  }


  history(): readonly (readonly TimeGridChange[])[] {
    return this.undoStack.map((e) => e.changes);
  }
}
