import { GridConfigError } from './create-grid.js';

export type MultiSelectionMode = 'none' | 'single' | 'multiple';
export type MultiSelectTrigger = 'modifier' | 'click';
export type SelectionPlatform = 'auto' | 'mac' | 'other';

/** The parts of a mouse event the selection reads. */
export interface ClickModifiers {
  readonly ctrlKey?: boolean;
  readonly metaKey?: boolean;
  readonly shiftKey?: boolean;
}

export interface MultiRowSelectionOptions {
  /** Defaults to 'multiple'. */
  readonly selectionMode?: MultiSelectionMode;
  /** 'modifier' (default): Ctrl/Cmd toggles, a plain click resets. 'click': a plain click toggles. */
  readonly multiSelectTrigger?: MultiSelectTrigger;
  readonly selectedRowKeys?: readonly string[];
  /** Rows for which this returns false are never selected by clicks. */
  readonly isRowSelectable?: (rowKey: string) => boolean;
  /** Defaults to 'auto' (navigator.platform). On 'mac' Meta is the modifier. */
  readonly platform?: SelectionPlatform;
  /** Initial anchor row key for Shift-click ranges. */
  readonly selectionAnchor?: string;
  /** Row keys in the current displayed order (current page only). Required for Shift-click ranges. */
  readonly getRowKeys?: () => readonly string[];
  readonly onSelectionChange?: (selectedRowKeys: readonly string[]) => void;
}

export interface MultiRowSelection {
  getSelectedRowKeys(): readonly string[];
  getSelectedCount(): number;
  setSelectedRowKeys(keys: readonly string[]): void;
  clear(): void;
  getSelectionMode(): MultiSelectionMode;
  setSelectionMode(mode: MultiSelectionMode): void;
  getMultiSelectTrigger(): MultiSelectTrigger;
  setMultiSelectTrigger(trigger: MultiSelectTrigger): void;
  /** The modifier key name for the platform: 'Cmd' or 'Ctrl'. */
  getModifierLabel(): 'Cmd' | 'Ctrl';
  /** True when the event carries the platform modifier (Meta on mac, Ctrl elsewhere). */
  isModifierClick(event: ClickModifiers): boolean;
  /**
   * Handles a row click. Returns true when the selection changed. On mac a
   * Ctrl+click is the context menu and is ignored.
   */
  click(rowKey: string, event?: ClickModifiers): boolean;
  /** The row a Shift-click range starts from, or undefined. */
  getSelectionAnchor(): string | undefined;
  setSelectionAnchor(rowKey: string | undefined): void;
  isSelected(rowKey: string): boolean;
  getAriaSelected(rowKey: string): 'true' | 'false' | undefined;
  /** 'true' in multiple mode, otherwise 'false'. */
  getAriaMultiselectable(): 'true' | 'false';
}

function detectMac(): boolean {
  const nav = (globalThis as { navigator?: { platform?: string } }).navigator;
  return /mac|iphone|ipad|ipod/i.test(nav?.platform ?? '');
}

/** Multi-row selection state machine with Ctrl/Cmd toggle or click toggle. */
export function createMultiRowSelection(
  options: MultiRowSelectionOptions = {},
): MultiRowSelection {
  let mode: MultiSelectionMode = options.selectionMode ?? 'multiple';
  const checkMode = (value: string) => {
    if (value !== 'none' && value !== 'single' && value !== 'multiple')
      throw new GridConfigError(
        'selectionMode',
        'expected "none", "single" or "multiple"',
      );
  };
  checkMode(mode);
  let trigger: MultiSelectTrigger = options.multiSelectTrigger ?? 'modifier';
  const checkTrigger = (value: string) => {
    if (value !== 'modifier' && value !== 'click')
      throw new GridConfigError(
        'multiSelectTrigger',
        'expected "modifier" or "click"',
      );
  };
  checkTrigger(trigger);
  const platform = options.platform ?? 'auto';
  if (platform !== 'auto' && platform !== 'mac' && platform !== 'other')
    throw new GridConfigError('platform', 'expected "auto", "mac" or "other"');
  const mac = () => (platform === 'auto' ? detectMac() : platform === 'mac');
  const selectable = (key: string) => options.isRowSelectable?.(key) !== false;
  const limit = (keys: readonly string[]): readonly string[] =>
    mode === 'none'
      ? []
      : mode === 'single'
        ? keys.slice(0, 1)
        : [...new Set(keys)];
  let keys: readonly string[] = limit(options.selectedRowKeys ?? []);
  let anchor: string | undefined =
    mode === 'none' ? undefined : options.selectionAnchor;
  const set = (next: readonly string[]): boolean => {
    if (next.length === keys.length && next.every((k, i) => k === keys[i]))
      return false;
    keys = next;
    options.onSelectionChange?.(keys);
    return true;
  };
  /** Returns undefined when no range can be computed, so the click acts as a plain click. */
  const rangeClick = (rowKey: string, additive: boolean) => {
    const order = options.getRowKeys?.();
    if (!order || anchor === undefined) return undefined;
    const from = order.indexOf(anchor);
    const to = order.indexOf(rowKey);
    if (from < 0 || to < 0) return undefined;
    const range = order
      .slice(Math.min(from, to), Math.max(from, to) + 1)
      .filter(selectable);
    return set(additive ? [...new Set([...keys, ...range])] : range);
  };
  const isModifierClick = (event: ClickModifiers): boolean =>
    mac() ? event.metaKey === true : event.ctrlKey === true;

  return {
    getSelectedRowKeys: () => keys,
    getSelectedCount: () => keys.length,
    setSelectedRowKeys(next) {
      set(limit(next));
    },
    clear() {
      set([]);
    },
    getSelectionMode: () => mode,
    setSelectionMode(next) {
      checkMode(next);
      mode = next;
      if (mode === 'none') anchor = undefined;
      set(limit(keys));
    },
    getMultiSelectTrigger: () => trigger,
    setMultiSelectTrigger(next) {
      checkTrigger(next);
      trigger = next;
    },
    getModifierLabel: () => (mac() ? 'Cmd' : 'Ctrl'),
    isModifierClick,
    getSelectionAnchor: () => anchor,
    setSelectionAnchor(rowKey) {
      anchor = rowKey;
    },
    click(rowKey, event = {}) {
      if (mode === 'none' || !selectable(rowKey)) return false;
      if (event.shiftKey === true && mode === 'multiple') {
        const result = rangeClick(rowKey, isModifierClick(event));
        if (result !== undefined) return result;
      }
      anchor = rowKey;
      if (mode === 'single') return set([rowKey]);
      const toggle = () =>
        set(
          keys.includes(rowKey)
            ? keys.filter((k) => k !== rowKey)
            : [...keys, rowKey],
        );
      if (trigger === 'click') return toggle();
      if (isModifierClick(event)) return toggle();
      if (mac() && event.ctrlKey === true) return false;
      return set([rowKey]);
    },
    isSelected: (rowKey) => keys.includes(rowKey),
    getAriaSelected: (rowKey) =>
      mode === 'none' ? undefined : keys.includes(rowKey) ? 'true' : 'false',
    getAriaMultiselectable: () => (mode === 'multiple' ? 'true' : 'false'),
  };
}
