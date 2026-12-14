/**
 * Headless data-grid integration for time columns: the editing life cycle, cell
 * navigation, validation, filtering, clipboard and edit history. It holds `HH:mm`
 * strings and knows nothing about the DOM, so any grid can host the picker as an
 * editor. Kept out of the element bundle on purpose.
 */

export type TimeGridStartTrigger = 'dblclick' | 'enter' | 'f2' | 'typing';
export type TimeGridInvalidPolicy = 'block' | 'revert' | 'allowAndFlag';
export type TimeGridFilterCondition =
  'eq' | 'lt' | 'lte' | 'gt' | 'gte' | 'between';

export interface TimeGridCell {
  readonly row: number;
  readonly column: string;
}

export interface TimeGridCellError {
  readonly row: number;
  readonly column: string;
  readonly message: string;
}

export interface TimeGridFilter {
  readonly condition: TimeGridFilterCondition;
  readonly term: string;
  readonly terms?: readonly [string, string];
}

export interface TimeGridOptions {
  readonly columns: readonly string[];
  readonly rows: readonly Record<string, string | null>[];
  startEditOn?: readonly TimeGridStartTrigger[];
  cellEditableCondition?: (cell: TimeGridCell) => boolean;
  blurPolicy?: 'commit' | 'cancel';
  beforeCommit?: (change: TimeGridChange) => string | undefined;
  validators?: Readonly<
    Record<
      string,
      (
        value: string | null,
        row: Record<string, string | null>,
      ) => string | undefined
    >
  >;
  rowValidator?: (row: Record<string, string | null>) => string | undefined;
  invalidCommitPolicy?: TimeGridInvalidPolicy;
  tabBehavior?: 'cell' | 'segment';
  enterBehavior?: 'commit' | 'commitAndMoveDown';
  keepEditingOnNavigate?: boolean;
  wrapNavigation?: boolean;
  skipNonEditable?: boolean;
  enableEditHistory?: boolean;
  historyLimit?: number;
}

export interface TimeGridChange extends TimeGridCell {
  readonly oldValue: string | null;
  readonly newValue: string | null;
}

export type TimeGridEventName =
  | 'beginCellEdit'
  | 'afterCellEdit'
  | 'cancelCellEdit'
  | 'cellError'
  | 'cellNav'
  | 'filterChanged'
  | 'filterParseError'
  | 'pasteRejected'
  | 'afterRangePaste'
  | 'historyChanged';

export interface TimeGridReport {
  readonly applied: readonly TimeGridChange[];
  readonly rejected: readonly {
    row: number;
    column: string;
    text: string;
    reason: string;
  }[];
}

const pad = (n: number): string => String(n).padStart(2, '0');

/** Minutes after midnight for an `HH:mm` string, or undefined. */
export function toMinutes(text: string | null | undefined): number | undefined {
  const match = /^(\d{2}):(\d{2})$/.exec(text ?? '');
  if (!match) return undefined;
  return Number(match[1]) * 60 + Number(match[2]);
}

/**
 * Parses what people type or paste: `14:30`, `0930`, `9am`, `2:30 PM`, `930p`.
 * Returns `HH:mm`, or undefined when the text is not a time.
 */
export function parseTimeText(
  text: string,
  options: { step?: number; locale?: string } = {},
): string | undefined {
  const match = /^\s*(\d{1,2})(?::?(\d{2}))?\s*([ap])?\.?m?\.?\s*$/i.exec(
    text.trim(),
  );
  if (!match) return undefined;
  let hours = Number(match[1]);
  const minutes = Number(match[2] ?? 0);
  const meridiem = match[3]?.toLowerCase();
  if (meridiem) {
    if (hours < 1 || hours > 12) return undefined;
    hours = (hours % 12) + (meridiem === 'p' ? 12 : 0);
  }
  if (hours > 23 || minutes > 59) return undefined;
  let total = hours * 60 + minutes;
  if (options.step && options.step > 1)
    total = Math.round(total / options.step) * options.step;
  total %= 24 * 60;
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
}

/** Formats `HH:mm` for display (`h:mm a` when twelve-hour). */
export function displayTime(value: string | null, hour12: boolean): string {
  const minutes = toMinutes(value);
  if (minutes === undefined) return '';
  const h = Math.floor(minutes / 60);
  if (!hour12) return value ?? '';
  return `${h % 12 === 0 ? 12 : h % 12}:${pad(minutes % 60)} ${h < 12 ? 'AM' : 'PM'}`;
}

/** Parses a quick filter such as `>=9am`, `<17:00`, `9am-12pm` or `=08:30`. */
export function parseFilterExpression(
  text: string,
): TimeGridFilter | undefined {
  const range = /^\s*(.+?)\s*(?:-|\.\.|to)\s*(.+?)\s*$/i.exec(text);
  if (range && !/^[<>=]/.test(text)) {
    const from = parseTimeText(range[1] ?? '');
    const to = parseTimeText(range[2] ?? '');
    if (from && to)
      return { condition: 'between', term: from, terms: [from, to] };
  }
  const single = /^\s*(>=|<=|>|<|=)?\s*(.+?)\s*$/.exec(text);
  const value = parseTimeText(single?.[2] ?? '');
  if (!value) return undefined;
  const condition = (
    {
      '>=': 'gte',
      '<=': 'lte',
      '>': 'gt',
      '<': 'lt',
      '=': 'eq',
      '': 'eq',
    } as const
  )[(single?.[1] ?? '') as '>=' | '<=' | '>' | '<' | '=' | ''];
  return { condition, term: value };
}

export function formatFilterExpression(filter: TimeGridFilter): string {
  const symbol = { eq: '=', lt: '<', lte: '<=', gt: '>', gte: '>=' } as const;
  if (filter.condition === 'between' && filter.terms)
    return `${filter.terms[0]}-${filter.terms[1]}`;
  return `${symbol[filter.condition as keyof typeof symbol] ?? '='}${filter.term}`;
}

/** Whether a value passes a filter; bounds are inclusive. */
export function matchesFilter(
  value: string | null,
  filter: TimeGridFilter,
): boolean {
  const v = toMinutes(value);
  const a = toMinutes(filter.term);
  if (v === undefined || a === undefined) return false;
  switch (filter.condition) {
    case 'eq':
      return v === a;
    case 'lt':
      return v < a;
    case 'lte':
      return v <= a;
    case 'gt':
      return v > a;
    case 'gte':
      return v >= a;
    case 'between': {
      const b = toMinutes(filter.terms?.[1]) ?? a;
      return v >= Math.min(a, b) && v <= Math.max(a, b);
    }
  }
}

interface Entry {
  readonly changes: readonly TimeGridChange[];
}

export class TimeGridModel {
  readonly columns: readonly string[];
  rows: Record<string, string | null>[];
  editing: TimeGridCell | undefined;
  /** The cell that has navigation focus. */
  current: TimeGridCell;
  draft: string | null = null;
  veto: string | undefined;
  readonly options: TimeGridOptions;
  private readonly listeners = new Map<string, ((detail: unknown) => void)[]>();
  private readonly flagged = new Map<string, string>();
  private undoStack: Entry[] = [];
  private redoStack: Entry[] = [];
  private filters = new Map<string, TimeGridFilter>();
  private lastPaste: readonly TimeGridChange[] = [];
  private beforeEdit: string | null = null;

  constructor(options: TimeGridOptions) {
    this.options = options;
    this.columns = options.columns;
    this.rows = options.rows.map((r) => ({ ...r }));
    this.current = { row: 0, column: this.columns[0] ?? '' };
  }

  on(name: TimeGridEventName, listener: (detail: unknown) => void): void {
    this.listeners.set(name, [...(this.listeners.get(name) ?? []), listener]);
  }

  private emit(name: TimeGridEventName, detail: unknown): void {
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

  private finish(cell: TimeGridCell, how: 'commit' | 'cancel'): boolean {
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

  private write(change: TimeGridChange): void {
    const row = this.rows[change.row];
    if (row) row[change.column] = change.newValue;
  }

  // ---- F11: navigation --------------------------------------------------------

  private nextCell(
    cell: TimeGridCell,
    dRow: number,
    dCol: number,
  ): TimeGridCell | undefined {
    let row = cell.row;
    let col = this.columns.indexOf(cell.column);
    for (
      let guard = 0;
      guard < this.rows.length * this.columns.length + 1;
      guard++
    ) {
      col += dCol;
      row += dRow;
      if (col >= this.columns.length) {
        if (!this.options.wrapNavigation) return undefined;
        col = 0;
        row += 1;
      } else if (col < 0) {
        if (!this.options.wrapNavigation) return undefined;
        col = this.columns.length - 1;
        row -= 1;
      }
      if (row < 0 || row >= this.rows.length) return undefined;
      const next = { row, column: this.columns[col] ?? '' };
      if (!this.options.skipNonEditable || this.isEditable(next)) return next;
      dRow = 0;
      if (dCol === 0) dRow = Math.sign(row - cell.row) || 1;
    }
    return undefined;
  }

  private moveTo(next: TimeGridCell | undefined): boolean {
    if (!next) return false;
    this.current = next;
    this.emit('cellNav', next);
    if (this.options.keepEditingOnNavigate) this.begin('enter', next);
    return true;
  }

  tab(backwards = false): boolean {
    if (this.editing && !this.commitEdit()) return false;
    return this.moveTo(this.nextCell(this.current, 0, backwards ? -1 : 1));
  }

  enter(): boolean {
    if (!this.editing) return this.begin('enter');
    if (!this.commitEdit()) return false;
    if (this.options.enterBehavior === 'commitAndMoveDown')
      return this.moveTo(this.nextCell(this.current, 1, 0));
    return true;
  }

  // ---- F14 / F15: filters -----------------------------------------------------

  setFilter(column: string, filter: TimeGridFilter | undefined): void {
    if (filter) this.filters.set(column, filter);
    else this.filters.delete(column);
    this.emit('filterChanged', { column, filter });
  }

  setFilterText(column: string, text: string): boolean {
    const filter = parseFilterExpression(text);
    if (!filter) {
      this.emit('filterParseError', { column, text });
      return false;
    }
    this.setFilter(column, filter);
    return true;
  }

  clearFilter(column?: string): void {
    if (column === undefined) this.filters.clear();
    else this.filters.delete(column);
    this.emit('filterChanged', { column, filter: undefined });
  }

  getFilter(column: string): TimeGridFilter | undefined {
    return this.filters.get(column);
  }

  /** Row indexes that pass every active filter. */
  visibleRows(): number[] {
    return this.rows
      .map((row, index) => ({ row, index }))
      .filter(({ row }) =>
        [...this.filters].every(([column, f]) =>
          matchesFilter(row[column] ?? null, f),
        ),
      )
      .map(({ index }) => index);
  }

  // ---- F16 / F17 / F18: clipboard ---------------------------------------------

  copy(
    cells: readonly TimeGridCell[],
    format: 'display' | 'value' | ((v: string | null) => string) = 'value',
    options: { hour12?: boolean; html?: boolean } = {},
  ): { text: string; html?: string } {
    const text1 = (c: TimeGridCell) => {
      const v = this.value(c);
      return typeof format === 'function'
        ? format(v)
        : format === 'display'
          ? displayTime(v, options.hour12 ?? true)
          : (v ?? '');
    };
    const text = cells.map(text1).join('\n');
    if (!options.html) return { text };
    const html = `<table>${cells
      .map(
        (c) =>
          `<tr><td data-value="${this.value(c) ?? ''}">${text1(c)}</td></tr>`,
      )
      .join('')}</table>`;
    return { text, html };
  }

  /** Pastes one text into one cell; false and a `pasteRejected` event when it is not a time. */
  paste(
    text: string,
    cell = this.current,
    options: { step?: number } = {},
  ): boolean {
    const value = parseTimeText(
      text,
      options.step ? { step: options.step } : {},
    );
    const snapped = value !== undefined && parseTimeText(text) !== value;
    if (value === undefined || !this.isEditable(cell)) {
      this.emit('pasteRejected', { ...cell, text });
      return false;
    }
    const change = { ...cell, oldValue: this.value(cell), newValue: value };
    this.write(change);
    this.record([change]);
    this.emit('afterCellEdit', { ...change, snapped });
    return true;
  }

  /** Pastes lines (and tab separated columns) from the anchor cell. */
  pasteRange(
    text: string,
    anchor = this.current,
    options: {
      policy?: 'atomic' | 'partial';
      extendRows?: boolean;
      beforeRangePaste?: (text: string) => boolean;
    } = {},
  ): TimeGridReport {
    const policy = options.policy ?? 'partial';
    const lines = text.split(/\r?\n/).filter((l) => l !== '');
    const startColumn = this.columns.indexOf(anchor.column);
    const applied: TimeGridChange[] = [];
    const rejected: {
      row: number;
      column: string;
      text: string;
      reason: string;
    }[] = [];
    if (options.beforeRangePaste?.(text) === false)
      return { applied, rejected };
    lines.forEach((line, i) =>
      line.split('\t').forEach((part, j) => {
        const row = anchor.row + i;
        const column = this.columns[startColumn + j];
        if (column === undefined) return;
        const value = parseTimeText(part);
        const out = row >= this.rows.length && !options.extendRows;
        const cell = { row, column };
        if (out)
          rejected.push({
            row,
            column,
            text: part,
            reason: 'outside the grid',
          });
        else if (value === undefined)
          rejected.push({ row, column, text: part, reason: 'not a time' });
        else if (row < this.rows.length && !this.isEditable(cell))
          rejected.push({ row, column, text: part, reason: 'not editable' });
        else
          applied.push({
            row,
            column,
            oldValue: this.rows[row]?.[column] ?? null,
            newValue: value,
          });
      }),
    );
    if (policy === 'atomic' && rejected.length > 0) {
      const report = { applied: [], rejected };
      this.emit('afterRangePaste', report);
      return report;
    }
    for (const change of applied) {
      while (this.rows.length <= change.row)
        this.rows.push(Object.fromEntries(this.columns.map((c) => [c, null])));
      this.write(change);
    }
    this.lastPaste = applied;
    if (applied.length > 0) this.record(applied);
    const report = { applied, rejected };
    this.emit('afterRangePaste', report);
    return report;
  }

  undoLastPaste(): boolean {
    if (this.lastPaste.length === 0) return false;
    this.undo();
    this.lastPaste = [];
    return true;
  }

  // ---- F21: history -----------------------------------------------------------

  private record(changes: readonly TimeGridChange[]): void {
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

  undo(): boolean {
    const entry = this.undoStack.pop();
    if (!entry) return false;
    for (const c of entry.changes) this.write({ ...c, newValue: c.oldValue });
    const last = entry.changes[entry.changes.length - 1];
    if (last) this.current = { row: last.row, column: last.column };
    this.redoStack.push(entry);
    this.emit('historyChanged', this.historyState());
    return true;
  }

  redo(): boolean {
    const entry = this.redoStack.pop();
    if (!entry) return false;
    for (const c of entry.changes) this.write(c);
    this.undoStack.push(entry);
    this.emit('historyChanged', this.historyState());
    return true;
  }

  clearHistory(): void {
    this.undoStack = [];
    this.redoStack = [];
    this.emit('historyChanged', this.historyState());
  }
}
