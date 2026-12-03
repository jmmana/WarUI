import { GridConfigError } from './create-grid.js';

export type RowSelectionMode = 'none' | 'single';

export interface RowSelectionOptions {
  /** Defaults to 'single'. With 'none' clicks never change the selection. */
  readonly selectionMode?: RowSelectionMode;
  /** Clicking the selected row clears the selection. Defaults to false. */
  readonly allowDeselectOnClick?: boolean;
  /** Initial selection. Only the first key is kept. */
  readonly selectedRowKeys?: readonly string[];
  readonly onSelectionChange?: (selectedRowKeys: readonly string[]) => void;
}

export interface RowSelection {
  getSelectedRowKeys(): readonly string[];
  /** Programmatic update. Keeps at most one key and notifies on change. */
  setSelectedRowKeys(keys: readonly string[]): void;
  getSelectionMode(): RowSelectionMode;
  setSelectionMode(mode: RowSelectionMode): void;
  setAllowDeselectOnClick(allow: boolean): void;
  /**
   * Handles a click on a row. Modifier keys are ignored, so Ctrl or Shift behave
   * like a plain click. Returns true when the selection changed.
   */
  click(rowKey: string): boolean;
  isSelected(rowKey: string): boolean;
  /** 'true' or 'false' for selectable rows, undefined when selection is off. */
  getAriaSelected(rowKey: string): 'true' | 'false' | undefined;
  /** Always 'false': single selection is not multiselectable. */
  getAriaMultiselectable(): 'false';
}

const interactiveSelector =
  'a[href],button,input,select,textarea,label,summary,[contenteditable="true"],[data-war-interactive]';

/**
 * True when a click target is an interactive element inside the row, such as a
 * link or button. Such clicks must not change the selection.
 */
export function isInteractiveTarget(
  target: EventTarget | null,
  row: Element,
): boolean {
  if (!target || typeof (target as Element).closest !== 'function')
    return false;
  const hit = (target as Element).closest(interactiveSelector);
  return hit !== null && hit !== row && row.contains(hit);
}

/**
 * Resolves the key of a row. A string field name or function supplies it.
 * Without rowKey the row position is the key, which is stable only for one array.
 */
export function resolveRowKey<TRow extends object>(
  row: TRow,
  index: number,
  rowKey?:
    Extract<keyof TRow, string> | ((row: TRow, index: number) => unknown),
): string {
  if (rowKey === undefined) return String(index);
  const raw: unknown =
    typeof rowKey === 'function'
      ? rowKey(row, index)
      : (row as Record<string, unknown>)[rowKey];
  if (raw === undefined || raw === null)
    throw new GridConfigError('rowKey', `no key for the row at index ${index}`);
  if (typeof raw === 'string') return raw;
  if (
    typeof raw === 'number' ||
    typeof raw === 'boolean' ||
    typeof raw === 'bigint'
  )
    return String(raw);
  throw new GridConfigError('rowKey', `invalid key at index ${index}`);
}

/** Single row selection state machine. */
export function createRowSelection(
  options: RowSelectionOptions = {},
): RowSelection {
  let mode: RowSelectionMode = options.selectionMode ?? 'single';
  if (mode !== 'none' && mode !== 'single')
    throw new GridConfigError('selectionMode', 'expected "none" or "single"');
  let allowDeselect = options.allowDeselectOnClick === true;
  let keys: readonly string[] =
    mode === 'single' ? (options.selectedRowKeys ?? []).slice(0, 1) : [];
  const emit = () => options.onSelectionChange?.(keys);
  const set = (next: readonly string[]): boolean => {
    if (next.length === keys.length && next.every((k, i) => k === keys[i]))
      return false;
    keys = next;
    emit();
    return true;
  };
  return {
    getSelectedRowKeys: () => keys,
    setSelectedRowKeys(next) {
      set(mode === 'single' ? next.slice(0, 1) : []);
    },
    getSelectionMode: () => mode,
    setSelectionMode(next) {
      if (next !== 'none' && next !== 'single')
        throw new GridConfigError(
          'selectionMode',
          'expected "none" or "single"',
        );
      mode = next;
      if (mode === 'none') set([]);
    },
    setAllowDeselectOnClick(allow) {
      allowDeselect = allow;
    },
    click(rowKey) {
      if (mode !== 'single') return false;
      if (keys[0] === rowKey) return allowDeselect ? set([]) : false;
      return set([rowKey]);
    },
    isSelected: (rowKey) => keys.includes(rowKey),
    getAriaSelected: (rowKey) =>
      mode === 'none' ? undefined : keys.includes(rowKey) ? 'true' : 'false',
    getAriaMultiselectable: () => 'false',
  };
}
