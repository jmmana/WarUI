import { registerDataViewFeatures } from './features.js';
import { type VirtualHost, type WarDataViewVirtualRow, type WarDataViewVirtualWindow, optionsOf, heightOf, stateOf, offsetOfRow, type Key, buildRowModel } from './groupvirtual-offsets.js';

/** Computes the slice of rows to render for a scroll position. */
export function windowRows(
  host: VirtualHost,
  rows: WarDataViewVirtualRow[],
  scrollTop: number,
  viewport: number,
): WarDataViewVirtualWindow {
  const { overscan } = optionsOf(host);
  let offset = 0;
  let first = rows.length;
  let last = rows.length;
  for (let i = 0; i < rows.length; i++) {
    const h = heightOf(host, rows[i]!);
    if (first === rows.length && offset + h > scrollTop) first = i;
    if (offset >= scrollTop + viewport) {
      last = i;
      break;
    }
    offset += h;
  }
  let start = Math.max(0, Math.min(first, rows.length) - overscan);
  let end = Math.min(rows.length, last + overscan);
  const focused = stateOf(host).focusedId;
  const focusedIndex = focused ? rows.findIndex((r) => r.id === focused) : -1;
  const keepFocus =
    focusedIndex >= 0 && (focusedIndex < start || focusedIndex >= end);
  if (keepFocus) {
    if (focusedIndex < start) start = focusedIndex;
    else end = focusedIndex + 1;
  }
  const before = offsetOfRow(host, rows, start);
  let total = before;
  let renderedSize = 0;
  for (let i = start; i < rows.length; i++) {
    const h = heightOf(host, rows[i]!);
    total += h;
    if (i < end) renderedSize += h;
  }
  return {
    start,
    end,
    before,
    after: total - before - renderedSize,
    total: rows.length,
    rows: rows.slice(start, end),
  };
}


/** Retains one row in the DOM even when it scrolls out of the window. */
export function setFocusedRow(host: object, id: string | undefined): void {
  stateOf(host).focusedId = id;
}


/**
 * Stores a measured height and returns the scroll delta that keeps the
 * viewport stable when the row sits above the first visible row.
 */
export function measureRow(
  host: object,
  id: string,
  height: number,
  aboveViewport: boolean,
  estimated: number,
): number {
  const state = stateOf(host);
  const previous = state.heights.get(id) ?? estimated;
  state.heights.set(id, height);
  return aboveViewport ? height - previous : 0;
}


export const measuredHeights = (host: object): ReadonlyMap<string, number> =>
  stateOf(host).heights;


/** Sets the height consumed by pinned group headers when scrolling to a target. */
export function setStickyOffset(host: object, px: number): void {
  stateOf(host).stickyOffset = px;
}


const getTopFor = (host: VirtualHost, rows: WarDataViewVirtualRow[], index: number): number => {
  const { base, stickyOffset } = stateOf(host);
  return Math.max(0, base + offsetOfRow(host, rows, index) - stickyOffset);
};

/** Scroll position that places a group header just under the sticky offset. */
function getScrollTopForGroup(
  host: VirtualHost,
  rows: WarDataViewVirtualRow[],
  keyPath: string[],
): number | undefined {
  const group = host
    .getGroups()
    .find((g) => g.keyPath.join('\u0000') === keyPath.join('\u0000'));
  const index = group ? rows.findIndex((r) => r.id === `h:${group.key}`) : -1;
  if (index < 0) return undefined;
  return getTopFor(host, rows, index);
}


function getScrollTopForItem(
  host: VirtualHost,
  rows: WarDataViewVirtualRow[],
  itemKey: Key,
): number | undefined {
  const index = rows.findIndex(
    (r) => r.kind === 'item' && r.itemKey === itemKey,
  );
  if (index < 0) return undefined;
  return getTopFor(host, rows, index);
}


/** ARIA attributes for a virtual row, reflecting the full dataset. */
export function ariaForRow(
  rows: WarDataViewVirtualRow[],
  index: number,
): Record<string, string> {
  const row = rows[index]!;
  return {
    'aria-rowindex': String(index + 1),
    'aria-posinset': String(row.posinset),
    'aria-setsize': String(row.setsize),
    'aria-level': String(row.level + 1),
  };
}


export const ariaRowCount = (rows: WarDataViewVirtualRow[]): number =>
  rows.length;


/** Emits visible-range-change only when the rendered range really changed. */
export function notifyVisibleRange(
  host: VirtualHost,
  window: WarDataViewVirtualWindow,
): void {
  const state = stateOf(host);
  const signature = `${window.start}:${window.end}:${window.total}`;
  if (state.range === signature) return;
  state.range = signature;
  host.emit('visible-range-change', {
    start: window.start,
    end: window.end,
    total: window.total,
  });
}


/** Whole pipeline: rows, scroll window and range event. */
export function virtualGroupWindow(
  host: VirtualHost,
  scrollTop: number,
  viewport: number,
): WarDataViewVirtualWindow {
  const rows = buildRowModel(host);
  const window = windowRows(host, rows, scrollTop, viewport);
  notifyVisibleRange(host, window);
  return window;
}


/** Scrolls the host's scroller so a group header lands under the sticky offset. */
function handleWindowGroupScroll(host: VirtualHost, keyPath: string[]): void {
  const top = getScrollTopForGroup(host, buildRowModel(host), keyPath);
  if (top !== undefined) host.scrollTo({ top });
}


/** Scrolls the component so an item lands under the pinned header. */
function handleWindowItemScroll(host: VirtualHost, itemKey: Key): void {
  const top = getScrollTopForItem(host, buildRowModel(host), itemKey);
  if (top !== undefined) host.scrollTo({ top });
}


registerDataViewFeatures({
  buildRowModel,
  windowRows,
  virtualGroupWindow,
  setFocusedRow,
  measureRow,
  setStickyOffset,
  scrollToGroupVirtual: handleWindowGroupScroll,
  scrollToItemVirtual: handleWindowItemScroll,
  ariaForRow,
});

export { getScrollTopForGroup as scrollTopForGroup, getScrollTopForItem as scrollTopForItem };

export { handleWindowGroupScroll as scrollToGroup, handleWindowItemScroll as scrollToItem };
