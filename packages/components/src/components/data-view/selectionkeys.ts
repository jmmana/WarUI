import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import {
  applySelection,
  clearSelection,
  normalizeMode,
  selectAll,
  setAnchorKey,
  anchorKeyOf,
  type WarDataViewSelectionOptions,
} from './selection.js';
import { getSelectionOptions } from './selection-options.js';

type Key = string | number;

export interface WarDataViewKeyboardShortcuts {
  selectAll?: boolean;
  clear?: boolean;
}

declare module './selection.js' {
  interface WarDataViewSelectionOptions {
    /** Moving focus with the keyboard also selects the focused item. */
    selectionFollowsFocus?: boolean;
    /** Arrow keys wrap from the last item to the first and back. */
    wrapNavigation?: boolean;
    keyboardShortcuts?: WarDataViewKeyboardShortcuts;
    onFocusChange?: (key: Key, previous: Key | undefined) => void;
  }
}

interface KeysHost extends HTMLElement {
  selectedKeys: Key[];
  selectionMode: string;
  selectionOptions?: WarDataViewSelectionOptions;
  layout?: string;
  visibleKeys(): Key[];
  requestUpdate(): void;
  emit(name: string, detail: unknown): void;
}

const focusedKeys = new WeakMap<object, Key>();
const keyboardMoves = new WeakSet<object>();
export const focusedKeyOf = (host: object): Key | undefined =>
  focusedKeys.get(host);

const renderOrders = new WeakMap<object, Key[]>();

/**
 * The shown order, read once per render: every row asks for it, and reading it
 * filters and sorts every row, which takes seconds with 100,000 rows.
 */
function getRenderOrder(host: KeysHost): Key[] {
  let order = renderOrders.get(host);
  if (!order) {
    renderOrders.set(host, (order = host.visibleKeys()));
    queueMicrotask(() => renderOrders.delete(host));
  }
  return order;
}

/** Roving tabindex: only the focused (or, failing that, first) row is 0. */
export function getRowTabindex(host: KeysHost, key: Key): '0' | '-1' {
  const order = getRenderOrder(host);
  const current = focusedKeys.get(host);
  return key ===
    (current !== undefined && order.includes(current) ? current : order[0])
    ? '0'
    : '-1';
}

/** The name the feature table and earlier imports use. */
export const rowTabindex = getRowTabindex;

const focusRow = (host: KeysHost, key: Key): void => {
  focusedKeys.set(host, key);
  host.requestUpdate();
  const root = host.shadowRoot;
  const find = (): HTMLElement | null =>
    root?.querySelector<HTMLElement>(
      `[data-war-row][data-key="${String(key)}"]`,
    ) ?? null;
  const row = find();
  if (row) row.focus();
};

/** Row focus hook: reports the change and applies selectionFollowsFocus. */
export function handleRowFocus(host: KeysHost, key: Key): void {
  const previous = focusedKeys.get(host);
  focusedKeys.set(host, key);
  if (previous === key) return;
  // The row with tabindex 0 moves with the focus.
  host.requestUpdate();
  host.selectionOptions?.onFocusChange?.(key, previous);
  host.emit('focus-change', { key, previous });
  if (
    keyboardMoves.delete(host) &&
    host.selectionOptions?.selectionFollowsFocus &&
    normalizeMode(host.selectionMode) !== 'multiple'
  )
    applySelection(host, key, {}, 'keyboard');
}

/** Arrows, Home and End over enabled items only; true when consumed. */
function handleSkipKeydown(host: KeysHost, event: KeyboardEvent, at: number): boolean {
  if (event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) return false;
  const order = host.visibleKeys();
  const edge = event.key === 'Home' ? 1 : event.key === 'End' ? -1 : 0;
  const step = edge || getStep(host, event.key).step;
  if (!step) return false;
  const options = host.selectionOptions!;
  const item = (key: Key) => (host as { getItemByKey?(key: Key): unknown }).getItemByKey?.(key);
  const from = edge ? (edge > 0 ? 0 : order.length - 1) : at + step;
  const goal = getEnabledKey(order, from, step, !edge && !!options.wrapNavigation, (key) =>
    !!options.isItemDisabled?.(item(key), key),
  );
  event.preventDefault();
  if (goal !== undefined) {
    keyboardMoves.add(host);
    focusRow(host, goal);
  }
  return true;
}

/** The first enabled key from `from` on, in at most one round of the list. */
function getEnabledKey(
  order: Key[],
  from: number,
  step: number,
  wraps: boolean,
  isDisabled: (key: Key) => boolean,
): Key | undefined {
  let at = from;
  for (let tries = 0; tries < order.length; tries++, at += step) {
    if (wraps && order[at] === undefined) at = step > 0 ? 0 : order.length - 1;
    const key = order[at];
    if (key === undefined || !isDisabled(key)) return key;
  }
  return undefined;
}

/** How far an arrow key moves; a grid moves to the item below or above. */
function getStep(host: KeysHost, key: string): { step: number; columns: number } {
  const layout = host.layout ?? '';
  const horizontal = ['strip', 'grid', 'masonry'].includes(layout);
  const vertical = key === 'ArrowDown' || key === 'ArrowUp';
  const columns = vertical && ['grid', 'masonry'].includes(layout) ? getGridColumns(host) : 1;
  const forward = key === 'ArrowDown' || (horizontal && key === 'ArrowRight');
  const back = key === 'ArrowUp' || (horizontal && key === 'ArrowLeft');
  return { step: forward ? columns : back ? -columns : 0, columns };
}

/** Focus moves (arrows, PageUp/Down), shift-extend and wrap; true when consumed. */
function handleNavigationKeydown(
  host: KeysHost,
  event: KeyboardEvent,
  key: Key,
  mode: ReturnType<typeof normalizeMode>,
  modifier: boolean,
): boolean {
  const options = getSelectionOptions(host)!;
  const order = host.visibleKeys();
  const at = order.indexOf(key);
  if (options.disabledBehavior === 'skip-focus' && handleSkipKeydown(host, event, at))
    return true;
  const { step, columns } = getStep(host, event.key);
  if (!step) return pageJump(host, event, order, at);
  const wrapped =
    options.wrapNavigation && (at + step < 0 || at + step >= order.length)
      ? order[step > 0 ? 0 : order.length - 1]
      : undefined;
  const goal = wrapped ?? order[at + step];
  if (event.shiftKey && mode !== 'single' && goal !== undefined) {
    event.preventDefault();
    if (anchorKeyOf(host) === undefined) setAnchorKey(host, key);
    applySelection(host, goal, { shiftKey: true }, 'keyboard');
    focusRow(host, goal);
    return true;
  }
  if (modifier) {
    if (goal === undefined) return false;
    event.preventDefault();
    focusRow(host, goal);
    return true;
  }
  if (wrapped !== undefined) {
    event.preventDefault();
    keyboardMoves.add(host);
    focusRow(host, wrapped);
    return true;
  }
  keyboardMoves.add(host);
  if (columns === 1) return false;
  event.preventDefault();
  if (goal !== undefined) focusRow(host, goal);
  return true;
}

/** Rows that share the first row's top edge. */
function getGridColumns(host: KeysHost): number {
  const rows = [...(host.shadowRoot?.querySelectorAll<HTMLElement>('[data-war-row]') ?? [])];
  const top = rows[0]?.getBoundingClientRect().top;
  return Math.max(1, rows.filter((row) => row.getBoundingClientRect().top === top).length);
}

/** PageUp/PageDown jump ten rows; true when consumed. */
function pageJump(host: KeysHost, event: KeyboardEvent, order: Key[], at: number): boolean {
  if (event.key !== 'PageDown' && event.key !== 'PageUp') return false;
  const jump = (event.key === 'PageDown' ? 1 : -1) * 10;
  const goal = order[Math.max(0, Math.min(order.length - 1, at + jump))];
  if (goal === undefined) return false;
  event.preventDefault();
  keyboardMoves.add(host);
  focusRow(host, goal);
  return true;
}

/** Handles the selection keys; true when the event was consumed. */
export function handleSelectionKeydown(
  host: KeysHost,
  event: KeyboardEvent,
  key: Key,
): boolean {
  const options = getSelectionOptions(host);
  if (!options || normalizeMode(host.selectionMode) === 'none') return false;
  const mode = normalizeMode(host.selectionMode);
  const shortcuts = options.keyboardShortcuts ?? {};
  if (dataViewFeatures.keyboardContextMenu?.(host, event, key)) return true;
  const modifier = event.ctrlKey || event.metaKey;
  if (modifier && event.key.toLowerCase() === 'a') {
    if (mode === 'single' || shortcuts.selectAll === false) return false;
    event.preventDefault();
    selectAll(host);
    return true;
  }
  if (event.altKey && event.key.toLowerCase() === 'b') {
    const bar = host.shadowRoot?.querySelector<HTMLElement>(
      '[part="bulk-bar"] button:not([disabled])',
    );
    if (!bar) return false;
    event.preventDefault();
    bar.focus();
    return true;
  }
  if (event.key === 'Escape') {
    if (dataViewFeatures.menuEscape?.(host)) return true;
    if (event.defaultPrevented || shortcuts.clear === false) return false;
    if (!host.selectedKeys.length) return false;
    clearSelection(host);
    return true;
  }
  return handleNavigationKeydown(host, event, key, mode, modifier);
}

registerDataViewFeatures({
  rowTabindex: rowTabindex,
  onRowFocus: handleRowFocus,
  selectionKeydown: handleSelectionKeydown,
});

// Names published in 2.0.0.
export { handleRowFocus as onRowFocus, handleSelectionKeydown as selectionKeydown };
