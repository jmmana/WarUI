import { GridConfigError, type GridApi } from './create-grid.js';
import {
  normalizeRange,
  type CellPosition,
  type CellRange,
  type RangeChange,
} from './range-selection.js';

export interface MultiRangeConfig {
  /** Defaults to true. While false, pointer input selects nothing. */
  readonly enabled?: boolean;
  /** Allow several disjoint ranges. Defaults to true. When false, Ctrl/Cmd replaces the selection. */
  readonly multiple?: boolean;
  /** Most ranges kept. The oldest is dropped beyond it. Defaults to 100. */
  readonly maxRanges?: number;
}

/** Reported when adding a range pushes out the oldest one. */
export interface RangeWarning {
  readonly code: 'max-ranges';
  readonly dropped: CellRange;
  readonly maxRanges: number;
}

export interface PointerModifiers {
  readonly ctrlKey?: boolean;
  readonly metaKey?: boolean;
}

export interface MultiRangeOptions {
  readonly rangeSelection?: MultiRangeConfig;
  /** Defaults to 'auto'. On 'mac' Cmd is the modifier. */
  readonly platform?: 'auto' | 'mac' | 'other';
  readonly onRangeChange?: (event: RangeChange) => void;
  readonly onRangeChangeEnd?: (event: RangeChange) => void;
  /** Receives a warning when the oldest range is dropped. */
  readonly onRangeWarning?: (warning: RangeWarning) => void;
  /** Polite live-region text, such as "2 ranges selected" or "Add mode on". */
  readonly onAnnounce?: (text: string) => void;
  readonly onAddModeChange?: (addMode: boolean) => void;
}

export interface MultiRangeSelection {
  isEnabled(): boolean;
  setEnabled(enabled: boolean): void;
  isMultiple(): boolean;
  setMultiple(multiple: boolean): void;
  getMaxRanges(): number;
  setMaxRanges(max: number): void;
  /** Pointer press. Ctrl/Cmd (or add mode) adds a range when multiple is on, otherwise replaces. */
  pointerDown(cell: CellPosition, modifiers?: PointerModifiers): void;
  pointerMove(cell: CellPosition): void;
  pointerUp(): void;
  isDragging(): boolean;
  /** Adds a range programmatically. Replaces the selection when multiple is off. */
  addRange(range: CellRange): void;
  /** Ranges in the order they were created. */
  getSelectedRanges(): readonly CellRange[];
  getActiveCell(): CellPosition | undefined;
  isCellSelected(rowIndex: number, columnIndex: number): boolean;
  /** Number of ranges that contain the cell. Two or more means overlap. */
  getOverlapCount(rowIndex: number, columnIndex: number): number;
  clearRangeSelection(): void;
  isAddMode(): boolean;
  toggleAddMode(): boolean;
  /** Handles Shift+F8. Returns true when the key was used. */
  handleKey(event: {
    readonly key: string;
    readonly shiftKey?: boolean;
  }): boolean;
  getAnnouncement(): string;
  dispose(): void;
}

const checkMax = (value: number) => {
  if (value !== Infinity && (!Number.isSafeInteger(value) || value < 1))
    throw new GridConfigError(
      'rangeSelection.maxRanges',
      'expected a positive safe integer',
    );
};

/** Multiple disjoint cell ranges with Ctrl/Cmd and a keyboard add mode. */
export function createMultiRangeSelection<TRow extends object>(
  api: GridApi<TRow>,
  options: MultiRangeOptions = {},
): MultiRangeSelection {
  let enabled = options.rangeSelection?.enabled !== false;
  let multiple = options.rangeSelection?.multiple !== false;
  let max = options.rangeSelection?.maxRanges ?? 100;
  checkMax(max);
  const platform = options.platform ?? 'auto';
  if (platform !== 'auto' && platform !== 'mac' && platform !== 'other')
    throw new GridConfigError('platform', 'expected "auto", "mac" or "other"');
  const mac = () => {
    if (platform !== 'auto') return platform === 'mac';
    const nav = (globalThis as { navigator?: { platform?: string } }).navigator;
    return /mac|iphone|ipad|ipod/i.test(nav?.platform ?? '');
  };
  let ranges: CellRange[] = [];
  let anchor: CellPosition | undefined;
  let dragging = false;
  let addMode = false;
  let disposed = false;

  const snapshot = (): RangeChange => ({
    ranges: ranges.map((r) => ({ ...r })),
    activeCell: anchor && { ...anchor },
  });
  const guard = (run: () => void) => {
    try {
      run();
    } catch (error) {
      console.error(error);
    }
  };
  const text = () =>
    ranges.length === 0
      ? 'No ranges selected'
      : `${ranges.length} ${ranges.length === 1 ? 'range' : 'ranges'} selected`;
  const changed = () => guard(() => options.onRangeChange?.(snapshot()));
  const announce = () => guard(() => options.onAnnounce?.(text()));
  const trim = () => {
    while (ranges.length > max) {
      const dropped = ranges.shift() as CellRange;
      guard(() =>
        options.onRangeWarning?.({
          code: 'max-ranges',
          dropped,
          maxRanges: max,
        }),
      );
    }
  };
  const dims = () => ({
    rows: api.getVisibleRows().length,
    cols: api.getColumns().length,
  });
  const valid = (c: CellPosition) => {
    const { rows, cols } = dims();
    return (
      Number.isInteger(c.rowIndex) &&
      Number.isInteger(c.columnIndex) &&
      c.rowIndex >= 0 &&
      c.columnIndex >= 0 &&
      c.rowIndex < rows &&
      c.columnIndex < cols
    );
  };
  const isModifier = (m: PointerModifiers) =>
    mac() ? m.metaKey === true : m.ctrlKey === true;

  const ctl: MultiRangeSelection = {
    isEnabled: () => enabled,
    setEnabled(value) {
      enabled = value;
      if (!value) ctl.clearRangeSelection();
    },
    isMultiple: () => multiple,
    setMultiple(value) {
      multiple = value;
      if (!value && ranges.length > 1) {
        ranges = ranges.slice(-1);
        changed();
        announce();
      }
    },
    getMaxRanges: () => max,
    setMaxRanges(value) {
      checkMax(value);
      max = value;
      const before = ranges.length;
      trim();
      if (ranges.length !== before) {
        changed();
        announce();
      }
    },
    pointerDown(cell, modifiers = {}) {
      if (disposed || !enabled) return;
      if (!valid(cell))
        throw new GridConfigError(
          'cell',
          'expected an existing row and column',
        );
      const additive = multiple && (isModifier(modifiers) || addMode);
      if (!additive) ranges = [];
      anchor = { ...cell };
      ranges.push(normalizeRange(cell, cell));
      trim();
      dragging = true;
      changed();
    },
    pointerMove(cell) {
      if (disposed || !dragging || !anchor || !ranges.length) return;
      const { rows, cols } = dims();
      if (!rows || !cols) return;
      const next = {
        rowIndex: Math.max(0, Math.min(rows - 1, cell.rowIndex)),
        columnIndex: Math.max(0, Math.min(cols - 1, cell.columnIndex)),
      };
      const range = normalizeRange(anchor, next);
      const last = ranges[ranges.length - 1] as CellRange;
      if (JSON.stringify(last) === JSON.stringify(range)) return;
      ranges[ranges.length - 1] = range;
      changed();
    },
    pointerUp() {
      if (!dragging) return;
      dragging = false;
      guard(() => options.onRangeChangeEnd?.(snapshot()));
      announce();
    },
    isDragging: () => dragging,
    addRange(range) {
      if (disposed) return;
      const { rows, cols } = dims();
      if (!rows || !cols) return;
      const a = {
        rowIndex: Math.max(0, Math.min(rows - 1, range.startRow)),
        columnIndex: Math.max(0, Math.min(cols - 1, range.startColumn)),
      };
      const b = {
        rowIndex: Math.max(0, Math.min(rows - 1, range.endRow)),
        columnIndex: Math.max(0, Math.min(cols - 1, range.endColumn)),
      };
      if (!multiple) ranges = [];
      ranges.push(normalizeRange(a, b));
      anchor = a;
      trim();
      changed();
      announce();
    },
    getSelectedRanges: () => ranges.map((r) => ({ ...r })),
    getActiveCell: () => anchor && { ...anchor },
    getOverlapCount: (r, c) =>
      ranges.filter(
        (x) =>
          r >= x.startRow &&
          r <= x.endRow &&
          c >= x.startColumn &&
          c <= x.endColumn,
      ).length,
    isCellSelected: (r, c) => ctl.getOverlapCount(r, c) > 0,
    clearRangeSelection() {
      dragging = false;
      const had = ranges.length > 0;
      ranges = [];
      anchor = undefined;
      if (had) {
        changed();
        announce();
      }
    },
    isAddMode: () => addMode,
    toggleAddMode() {
      addMode = !addMode;
      guard(() => options.onAddModeChange?.(addMode));
      guard(() =>
        options.onAnnounce?.(addMode ? 'Add mode on' : 'Add mode off'),
      );
      return addMode;
    },
    handleKey(event) {
      if (disposed || !enabled) return false;
      if (event.key === 'F8' && event.shiftKey === true) {
        ctl.toggleAddMode();
        return true;
      }
      return false;
    },
    getAnnouncement: text,
    dispose() {
      if (disposed) return;
      disposed = true;
      dragging = false;
      ranges = [];
      anchor = undefined;
    },
  };
  api.onDispose(() => ctl.dispose());
  return ctl;
}
