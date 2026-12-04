import { GridConfigError, type GridApi } from './create-grid.js';
import type { SelectionPlatform } from './multi-selection.js';
import {
  normalizeRange,
  type CellPosition,
  type CellRange,
  type RangeChange,
} from './range-selection.js';

export const rangeKeyActions = [
  'extendUp',
  'extendDown',
  'extendLeft',
  'extendRight',
  'jumpUp',
  'jumpDown',
  'jumpLeft',
  'jumpRight',
  'extendHome',
  'extendEnd',
  'extendPageUp',
  'extendPageDown',
  'selectAll',
  'collapse',
] as const;
export type RangeKeyAction = (typeof rangeKeyActions)[number];

/** Shortcut strings per action, such as `Shift+Mod+ArrowDown`. `Mod` is Ctrl, or Cmd on macOS. */
export type RangeKeymap = Partial<Record<RangeKeyAction, readonly string[]>>;

/** The parts of a keyboard event the controller reads. */
export interface RangeKeyEvent {
  readonly key: string;
  readonly shiftKey?: boolean;
  readonly ctrlKey?: boolean;
  readonly metaKey?: boolean;
}

export interface RangeShortcut {
  readonly action: RangeKeyAction;
  readonly keys: readonly string[];
  readonly description: string;
}

export interface KeyboardRangeOptions {
  /** `keyboard` defaults to true. */
  readonly rangeSelection?: { readonly keyboard?: boolean };
  readonly keymap?: { readonly extendSelection?: RangeKeymap };
  /** Defaults to 'auto'. */
  readonly platform?: SelectionPlatform;
  /** Rows moved by PageUp and PageDown. Defaults to 10. */
  readonly pageSize?: number | (() => number);
  /** Hidden columns are skipped. Receives the column index. */
  readonly isColumnHidden?: (columnIndex: number) => boolean;
  /** Defaults to null, undefined and the empty string. */
  readonly isCellEmpty?: (rowIndex: number, columnIndex: number) => boolean;
  /** While true, keys are not handled. */
  readonly isEditing?: () => boolean;
  readonly onRangeChange?: (event: RangeChange) => void;
  /** Debounced polite announcement, e.g. "B2 to B40, 39 rows selected". */
  readonly onAnnounce?: (text: string) => void;
  /** Defaults to 300. */
  readonly announceDelayMs?: number;
}

export interface KeyboardRangeSelection {
  isEnabled(): boolean;
  setEnabled(enabled: boolean): void;
  /** Sets the anchor and active cell and selects it. */
  setActiveCell(cell: CellPosition): void;
  getActiveCell(): CellPosition | undefined;
  getSelectedRanges(): readonly CellRange[];
  isCellSelected(rowIndex: number, columnIndex: number): boolean;
  /** Handles a key. Returns true when it was consumed, so the caller can preventDefault. */
  handleKey(event: RangeKeyEvent): boolean;
  getModifierLabel(): 'Ctrl' | 'Cmd';
  /** Shortcut list for a help dialog or cheat sheet. */
  getShortcuts(): readonly RangeShortcut[];
  /** Text such as "B2 to B40, 39 rows selected". */
  getAnnouncement(): string;
  dispose(): void;
}

const defaults: Record<RangeKeyAction, readonly string[]> = {
  extendUp: ['Shift+ArrowUp'],
  extendDown: ['Shift+ArrowDown'],
  extendLeft: ['Shift+ArrowLeft'],
  extendRight: ['Shift+ArrowRight'],
  jumpUp: ['Shift+Mod+ArrowUp'],
  jumpDown: ['Shift+Mod+ArrowDown'],
  jumpLeft: ['Shift+Mod+ArrowLeft'],
  jumpRight: ['Shift+Mod+ArrowRight'],
  extendHome: ['Shift+Home'],
  extendEnd: ['Shift+End'],
  extendPageUp: ['Shift+PageUp'],
  extendPageDown: ['Shift+PageDown'],
  selectAll: ['Mod+A', 'Shift+Mod+A'],
  collapse: ['Escape'],
};

const descriptions: Record<RangeKeyAction, string> = {
  extendUp: 'Extend the selection up one row',
  extendDown: 'Extend the selection down one row',
  extendLeft: 'Extend the selection left one column',
  extendRight: 'Extend the selection right one column',
  jumpUp: 'Extend the selection up to the data edge',
  jumpDown: 'Extend the selection down to the data edge',
  jumpLeft: 'Extend the selection left to the data edge',
  jumpRight: 'Extend the selection right to the data edge',
  extendHome: 'Extend the selection to the first column',
  extendEnd: 'Extend the selection to the last column',
  extendPageUp: 'Extend the selection up one page',
  extendPageDown: 'Extend the selection down one page',
  selectAll: 'Select all cells',
  collapse: 'Collapse the selection to the active cell',
};

const combo = (mod: boolean, shift: boolean, key: string) =>
  `${mod ? 'mod+' : ''}${shift ? 'shift+' : ''}${key.toLowerCase()}`;

function parseShortcut(text: string): string {
  const tokens = text.split('+').map((t) => t.trim().toLowerCase());
  const key = tokens.pop() ?? '';
  if (!key) throw new GridConfigError('keymap', `invalid shortcut "${text}"`);
  let mod = false;
  let shift = false;
  for (const t of tokens) {
    if (['mod', 'ctrl', 'control', 'cmd', 'meta'].includes(t)) mod = true;
    else if (t === 'shift') shift = true;
    else throw new GridConfigError('keymap', `unknown modifier in "${text}"`);
  }
  return combo(mod, shift, key);
}

const letters = (index: number): string => {
  let n = index;
  let out = '';
  do {
    out = String.fromCharCode(65 + (n % 26)) + out;
    n = Math.floor(n / 26) - 1;
  } while (n >= 0);
  return out;
};
const label = (cell: CellPosition) =>
  `${letters(cell.columnIndex)}${cell.rowIndex + 1}`;

/** Moves along `seq` from `from` to the data edge, Excel style. */
function jump(
  seq: readonly number[],
  from: number,
  dir: 1 | -1,
  empty: (position: number) => boolean,
): number {
  let at = seq.findIndex((p) => p >= from);
  if (at < 0) at = seq.length - 1;
  const last = dir > 0 ? seq.length - 1 : 0;
  if (at === last) return seq[at] as number;
  let i = at + dir;
  if (!empty(seq[at] as number) && !empty(seq[i] as number)) {
    while (i !== last && !empty(seq[i + dir] as number)) i += dir;
    return seq[i] as number;
  }
  while (i !== last && empty(seq[i] as number)) i += dir;
  return seq[i] as number;
}

/** Keyboard range selection: Shift+arrows, jump to edge, select all and collapse. */
export function createKeyboardRangeSelection<TRow extends object>(
  api: GridApi<TRow>,
  options: KeyboardRangeOptions = {},
): KeyboardRangeSelection {
  const platform = options.platform ?? 'auto';
  if (platform !== 'auto' && platform !== 'mac' && platform !== 'other')
    throw new GridConfigError('platform', 'expected "auto", "mac" or "other"');
  let enabled = options.rangeSelection?.keyboard !== false;
  const mac = () => {
    if (platform !== 'auto') return platform === 'mac';
    const nav = (globalThis as { navigator?: { platform?: string } }).navigator;
    return /mac|iphone|ipad|ipod/i.test(nav?.platform ?? '');
  };
  const overrides = options.keymap?.extendSelection ?? {};
  const map = new Map<string, RangeKeyAction>();
  const shortcuts: RangeShortcut[] = [];
  for (const action of rangeKeyActions) {
    const keys = overrides[action] ?? defaults[action];
    shortcuts.push({ action, keys, description: descriptions[action] });
    for (const key of keys) map.set(parseShortcut(key), action);
  }
  const delay = options.announceDelayMs ?? 300;
  let anchor: CellPosition | undefined;
  let head: CellPosition | undefined;
  let full: CellRange | undefined;
  let last = '';
  let timer: ReturnType<typeof setTimeout> | undefined;
  let disposed = false;

  const rowCount = () => api.getVisibleRows().length;
  const colCount = () => api.getColumns().length;
  const visibleCols = () =>
    Array.from({ length: colCount() }, (_, i) => i).filter(
      (i) => !options.isColumnHidden?.(i),
    );
  const isEmpty = (r: number, c: number): boolean => {
    if (options.isCellEmpty) return options.isCellEmpty(r, c);
    const row = api.getVisibleRows()[r];
    const column = api.getColumns()[c];
    if (row === undefined || !column) return true;
    const v = api.getCellValue(row, column.id);
    return v === null || v === undefined || v === '';
  };
  const ranges = (): readonly CellRange[] =>
    full ? [{ ...full }] : anchor && head ? [normalizeRange(anchor, head)] : [];
  const describe = (): string => {
    const r = ranges()[0];
    if (!r) return '';
    const rows = r.endRow - r.startRow + 1;
    const cols = r.endColumn - r.startColumn + 1;
    const from = label({ rowIndex: r.startRow, columnIndex: r.startColumn });
    if (rows === 1 && cols === 1) return `${from} selected`;
    const to = label({ rowIndex: r.endRow, columnIndex: r.endColumn });
    const size =
      cols === 1
        ? `${rows} rows`
        : rows === 1
          ? `${cols} columns`
          : `${rows} rows by ${cols} columns`;
    return `${from} to ${to}, ${size} selected`;
  };
  const commit = (): void => {
    const key = JSON.stringify([ranges(), anchor]);
    if (key === last) return;
    last = key;
    try {
      options.onRangeChange?.({
        ranges: ranges().map((r) => ({ ...r })),
        activeCell: anchor && { ...anchor },
      });
    } catch (error) {
      console.error(error);
    }
    if (!options.onAnnounce) return;
    const speak = () => {
      timer = undefined;
      options.onAnnounce?.(describe());
    };
    if (timer !== undefined) clearTimeout(timer);
    if (delay <= 0) speak();
    else timer = setTimeout(speak, delay);
  };
  const page = () => {
    const p =
      typeof options.pageSize === 'function'
        ? options.pageSize()
        : (options.pageSize ?? 10);
    return Math.max(1, Math.floor(p));
  };
  const stepCol = (col: number, dir: 1 | -1): number => {
    const list = visibleCols();
    if (!list.length) return col;
    let at = list.findIndex((c) => c >= col);
    if (at < 0) at = list.length - 1;
    return list[Math.min(Math.max(at + dir, 0), list.length - 1)] as number;
  };

  function run(action: RangeKeyAction): void {
    if (!anchor || !head) return;
    const rows = rowCount();
    if (!rows || !colCount()) return;
    const cur = head;
    const rowSeq = Array.from({ length: rows }, (_, i) => i);
    const colSeq = visibleCols();
    const clampRow = (r: number) => Math.min(Math.max(r, 0), rows - 1);
    const wasFull = full !== undefined;
    full = undefined;
    switch (action) {
      case 'extendUp':
        head = { ...cur, rowIndex: clampRow(cur.rowIndex - 1) };
        break;
      case 'extendDown':
        head = { ...cur, rowIndex: clampRow(cur.rowIndex + 1) };
        break;
      case 'extendLeft':
        head = { ...cur, columnIndex: stepCol(cur.columnIndex, -1) };
        break;
      case 'extendRight':
        head = { ...cur, columnIndex: stepCol(cur.columnIndex, 1) };
        break;
      case 'jumpUp':
      case 'jumpDown': {
        const dir = action === 'jumpUp' ? -1 : 1;
        head = {
          ...cur,
          rowIndex: jump(rowSeq, cur.rowIndex, dir, (r) =>
            isEmpty(r, cur.columnIndex),
          ),
        };
        break;
      }
      case 'jumpLeft':
      case 'jumpRight': {
        if (!colSeq.length) break;
        const dir = action === 'jumpLeft' ? -1 : 1;
        head = {
          ...cur,
          columnIndex: jump(colSeq, cur.columnIndex, dir, (c) =>
            isEmpty(cur.rowIndex, c),
          ),
        };
        break;
      }
      case 'extendHome':
        head = { ...cur, columnIndex: colSeq[0] ?? cur.columnIndex };
        break;
      case 'extendEnd':
        head = { ...cur, columnIndex: colSeq.at(-1) ?? cur.columnIndex };
        break;
      case 'extendPageUp':
        head = { ...cur, rowIndex: clampRow(cur.rowIndex - page()) };
        break;
      case 'extendPageDown':
        head = { ...cur, rowIndex: clampRow(cur.rowIndex + page()) };
        break;
      case 'selectAll':
        full = {
          startRow: 0,
          endRow: rows - 1,
          startColumn: colSeq[0] ?? 0,
          endColumn: colSeq.at(-1) ?? 0,
        };
        head = { rowIndex: rows - 1, columnIndex: colSeq.at(-1) ?? 0 };
        break;
      case 'collapse':
        head = { ...anchor };
        break;
    }
    void wasFull;
    commit();
  }

  const controller: KeyboardRangeSelection = {
    isEnabled: () => enabled,
    setEnabled(value) {
      enabled = value;
    },
    setActiveCell(cell) {
      if (
        !Number.isInteger(cell.rowIndex) ||
        !Number.isInteger(cell.columnIndex) ||
        cell.rowIndex < 0 ||
        cell.columnIndex < 0 ||
        cell.rowIndex >= rowCount() ||
        cell.columnIndex >= colCount()
      )
        throw new GridConfigError(
          'cell',
          'expected an existing row and column',
        );
      anchor = { ...cell };
      head = { ...cell };
      full = undefined;
      commit();
    },
    getActiveCell: () => anchor && { ...anchor },
    getSelectedRanges: () => ranges().map((r) => ({ ...r })),
    isCellSelected: (r, c) =>
      ranges().some(
        (x) =>
          r >= x.startRow &&
          r <= x.endRow &&
          c >= x.startColumn &&
          c <= x.endColumn,
      ),
    handleKey(event) {
      if (disposed || !enabled || !anchor) return false;
      if (options.isEditing?.()) return false;
      const mod = mac() ? event.metaKey === true : event.ctrlKey === true;
      const action = map.get(combo(mod, event.shiftKey === true, event.key));
      if (!action) return false;
      run(action);
      return true;
    },
    getModifierLabel: () => (mac() ? 'Cmd' : 'Ctrl'),
    getShortcuts: () => shortcuts,
    getAnnouncement: describe,
    dispose() {
      if (disposed) return;
      disposed = true;
      if (timer !== undefined) clearTimeout(timer);
      timer = undefined;
      anchor = undefined;
      head = undefined;
      full = undefined;
    },
  };
  api.onDispose(() => controller.dispose());
  return controller;
}
