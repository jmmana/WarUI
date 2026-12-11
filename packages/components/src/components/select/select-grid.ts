export type EditTrigger = 'dblclick' | 'click' | 'f2' | 'enter' | 'type';
export type CommitMode = 'pick' | 'enter' | 'tab' | 'blur';

export interface GridEditorOptions<V = unknown> {
  triggers?: readonly EditTrigger[];
  commitOn?: readonly CommitMode[];
  required?: boolean;
  validate?: (value: V | null) => string | null;
  /** Writes the value; may reject to roll back. */
  save?: (value: V | null) => void | Promise<void>;
}

/** Editing state of one grid cell: activation, commit, cancel, rollback, undo. */
export class GridCellEditor<V = unknown> {
  editing = false;
  draft: V | null;
  error: string | null = null;
  readonly undo: (V | null)[] = [];
  readonly redo: (V | null)[] = [];
  private readonly options: GridEditorOptions<V>;

  constructor(
    public value: V | null,
    options: GridEditorOptions<V> = {},
  ) {
    this.options = options;
    this.draft = value;
  }

  /** Starts editing when the trigger is enabled; typing seeds a search. */
  activate(trigger: EditTrigger): boolean {
    const allowed = this.options.triggers ?? [
      'dblclick',
      'f2',
      'enter',
      'type',
    ];
    if (!allowed.includes(trigger)) return false;
    this.editing = true;
    this.draft = this.value;
    this.error = null;
    return true;
  }

  pick(value: V | null): Promise<boolean> | boolean {
    this.draft = value;
    return this.commit('pick');
  }

  /** Commits for a reason; returns false when the reason is not enabled or validation fails. */
  commit(reason: CommitMode): Promise<boolean> | boolean {
    if (!this.editing) return false;
    const on = this.options.commitOn ?? ['pick', 'enter', 'tab', 'blur'];
    if (!on.includes(reason)) return false;
    if (this.options.required && this.draft === null) {
      this.error = 'Required';
      return false;
    }
    const message = this.options.validate?.(this.draft) ?? null;
    if (message) {
      this.error = message;
      return false;
    }
    const previous = this.value;
    const next = this.draft;
    this.value = next;
    this.editing = false;
    this.error = null;
    this.undo.push(previous);
    this.redo.length = 0;
    const result = this.options.save?.(next);
    if (result instanceof Promise)
      return result.then(
        () => true,
        () => {
          this.value = previous;
          this.undo.pop();
          this.error = 'Save failed';
          return false;
        },
      );
    return true;
  }

  /** Escape: drops the draft and restores the original value. */
  cancel(): void {
    this.draft = this.value;
    this.editing = false;
    this.error = null;
  }

  clear(): boolean {
    this.draft = null;
    return this.editing;
  }

  undoLast(): void {
    if (!this.undo.length) return;
    this.redo.push(this.value);
    this.value = this.undo.pop() ?? null;
    this.draft = this.value;
  }

  redoLast(): void {
    if (!this.redo.length) return;
    this.undo.push(this.value);
    this.value = this.redo.pop() ?? null;
    this.draft = this.value;
  }
}

/** Who owns a key while a cell is navigated or edited. */
export function keyOwner(
  key: string,
  state: { editing: boolean; open: boolean },
): 'grid' | 'select' {
  if (!state.editing) return 'grid';
  if (key === 'Tab' || key === 'F2') return 'grid';
  if (key === 'Escape' || key === 'Enter') return 'select';
  if (key.startsWith('Arrow')) return state.open ? 'select' : 'grid';
  return 'select';
}

/** Next editable column index for Tab and Shift+Tab; undefined past the row ends. */
export function nextEditable(
  editable: readonly boolean[],
  from: number,
  backwards = false,
): number | undefined {
  const step = backwards ? -1 : 1;
  for (let i = from + step; i >= 0 && i < editable.length; i += step)
    if (editable[i]) return i;
  return undefined;
}

/** Display label for a stored value; unknown values stay visible. */
export function cellLabel(
  value: unknown,
  labels: ReadonlyMap<unknown, string>,
  unknown = (v: unknown) => `${String(v)} (unknown)`,
): string {
  if (value === null || value === undefined || value === '') return '';
  return labels.get(value) ?? unknown(value);
}

/** Compact chips for a multi-value cell with a +N overflow. */
export function cellChips(
  labels: readonly string[],
  max: number,
): { shown: string[]; overflow: string } {
  const shown = labels.slice(0, max);
  const rest = labels.length - shown.length;
  return { shown, overflow: rest > 0 ? `+${rest}` : '' };
}

/** Options for a row, keeping the current value even when the parent change hides it. */
export function rowOptions<R, O extends { value: unknown }>(
  row: R,
  options: (row: R) => readonly O[],
  current: unknown,
): { options: readonly O[]; stale: boolean } {
  const list = options(row);
  return {
    options: list,
    stale: current != null && !list.some((o) => o.value === current),
  };
}

export interface FilterItem {
  value: unknown;
  label: string;
}

/** Counts per value over rows, optionally faceted by the other active filters. */
export function filterCounts<R>(
  rows: readonly R[],
  field: (row: R) => unknown,
  active: readonly ((row: R) => boolean)[] = [],
): Map<unknown, number> {
  const counts = new Map<unknown, number>();
  for (const row of rows) {
    if (!active.every((test) => test(row))) continue;
    const key = field(row) ?? null;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
}

/** Filter model: search, select all, blanks, apply modes, persistence. */
export class ColumnFilter {
  selected = new Set<unknown>();
  blanks = false;
  pending: Set<unknown> | undefined;

  constructor(
    public mode: 'instant' | 'apply' = 'instant',
    public onApply?: (values: unknown[]) => void,
  ) {}

  static search(items: readonly FilterItem[], query: string): FilterItem[] {
    const q = query.trim().toLowerCase();
    return items.filter((i) => i.label.toLowerCase().includes(q));
  }

  selectAll(items: readonly FilterItem[]): void {
    this.set(new Set(items.map((i) => i.value)));
  }

  toggle(value: unknown): void {
    const next = new Set(this.pending ?? this.selected);
    if (next.has(value)) next.delete(value);
    else next.add(value);
    this.set(next);
  }

  private set(next: Set<unknown>): void {
    if (this.mode === 'apply') this.pending = next;
    else {
      this.selected = next;
      this.onApply?.([...next]);
    }
  }

  apply(): void {
    if (!this.pending) return;
    this.selected = this.pending;
    this.pending = undefined;
    this.onApply?.([...this.selected]);
  }

  /** Server filter model for the active selection. */
  toModel(field: string): { field: string; in: unknown[]; blanks: boolean } {
    return { field, in: [...this.selected], blanks: this.blanks };
  }

  save(): string {
    return JSON.stringify({ in: [...this.selected], blanks: this.blanks });
  }

  restore(text: string): void {
    try {
      const data = JSON.parse(text) as { in?: unknown[]; blanks?: boolean };
      this.selected = new Set(data.in ?? []);
      this.blanks = !!data.blanks;
    } catch {
      this.selected = new Set();
    }
  }
}

/** Screen reader text for a committed edit or a changed filter. */
export const announceEdit = (
  column: string,
  value: string,
  action: 'committed' | 'cancelled' | 'filtered',
): string =>
  action === 'committed'
    ? `${column} set to ${value || 'empty'}`
    : action === 'cancelled'
      ? `Edit of ${column} cancelled`
      : `${column} filtered by ${value}`;
