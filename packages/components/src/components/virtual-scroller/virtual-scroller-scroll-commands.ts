import { VirtualAxis } from '@warlockcode/warui-core/virtualizer/axis';
import { defaultStore } from './virtual-scroller-constants.js';
import { virtualScrollerGroupId } from './virtual-scroller-groups.js';
import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import type { WarVirtualScrollerAlign } from './virtual-scroller-model.js';
import type { WarVirtualScrollerSnapshot } from './virtual-scroller-public-types.js';
import type { WarVirtualScrollerResult, WarVirtualScrollerScrollOptions } from './virtual-scroller-scroll.js';
import type { WarVirtualScroller } from './war-virtual-scroller.js';
import { syncRows } from './virtual-scroller-groups-tree.js';
import { getList, handleRebuild } from './virtual-scroller-following.js';
import { handleIndexTarget, handleRequest } from './virtual-scroller-scroll-animation.js';
import { formatToPhysicalOffset, handleLogicalOffset } from './virtual-scroller-physical-offsets.js';
import { handleRangeOf } from './virtual-scroller-size-layout.js';
import { handleViewStore } from './virtual-scroller-scroll-restoration.js';
import { handleJumpTo } from './virtual-scroller-jump-controls.js';
import { setScroll } from './virtual-scroller-scroll-tracking.js';
import { handleGrid } from './virtual-scroller-grid-table.js';

/** Executes scrollToGroup for WarVirtualScroller. */
export function handleScrollToGroup(host: VirtualScrollerHost, key: unknown, options: WarVirtualScrollerScrollOptions = {},): Promise<WarVirtualScrollerResult> {
  syncRows(host);
  const found = host.groupList.find((g) => g.key === key);
  if (!found) {
    host.send('keynotfound', { key });
    return host.settled('not-found');
  }
  return host.scrollToIndex(found.start, { align: 'start', ...options });
}

/** Executes scrollToItem for WarVirtualScroller. */
export async function handleScrollToItem(host: VirtualScrollerHost, key: unknown, options: WarVirtualScrollerScrollOptions & { expandIfCollapsed?: boolean; } = {},): Promise<WarVirtualScrollerResult> {
  syncRows(host);
  if (options.expandIfCollapsed && host.items && host.groupBy) {
    const at = host.items.findIndex(
      (item, i) =>
        (host.trackBy ?? host.getItemKey ?? ((_, n) => n))(item, i) === key,
    );
    const levels = Array.isArray(host.groupBy)
      ? host.groupBy
      : [host.groupBy];
    if (at >= 0) {
      const path = levels.map((f) => f(host.items![at], at));
      const hidden = path
        .map((_, l) => virtualScrollerGroupId(path.slice(0, l + 1)))
        .filter((id) => host.collapsed.has(id));
      if (hidden.length)
        host.reflow(() => hidden.forEach((id) => host.collapsed.delete(id)));
    }
  }
  return host.scrollToKey(key, { align: 'start', ...options });
}

/** Executes scrollToIndex for WarVirtualScroller. */
export function handleScrollToIndex(host: VirtualScrollerHost, index: number, options: WarVirtualScrollerAlign | WarVirtualScrollerScrollOptions = {},): Promise<WarVirtualScrollerResult> {
  const o = typeof options === 'string' ? { align: options } : options;
  handleRebuild(host);
  if (!host.totalItems) return host.settled('noop');
  if (!host.visible) {
    host.queuedJump = { index, options: o };
    return host.settled('noop');
  }
  if (!Number.isInteger(index) || index < 0 || index >= host.totalItems)
    host.warn('index-range', `index ${index} is out of range or not whole`);
  const wanted = index === Infinity ? host.totalItems - 1 : index;
  return handleRequest(host, () => handleIndexTarget(host, wanted, o), o);
}

/** Executes scrollToKey for WarVirtualScroller. */
export function handleScrollToKey(host: VirtualScrollerHost, key: unknown, options: WarVirtualScrollerAlign | WarVirtualScrollerScrollOptions = {},): Promise<WarVirtualScrollerResult> {
  const o = typeof options === 'string' ? { align: options } : options;
  if (host.getIndexForKey(key) < 0) {
    host.send('keynotfound', { key });
    if (host.infinite) host.send('reset', { key });
    return host.settled('not-found');
  }
  return handleRequest(host, () => {
    const found = host.getIndexForKey(key);
    if (found < 0) {
      host.send('keynotfound', { key });
      return null;
    }
    return handleIndexTarget(host, found, o);
  }, o);
}

/** Executes getIndexForKey for WarVirtualScroller. */
export function getIndexForKey(host: VirtualScrollerHost, key: unknown): number {
  handleRebuild(host);
  if (!getList(host)) {
    const at = Number(key) - host.firstItemIndex;
    return Number.isInteger(at) && at >= 0 && at < host.totalItems ? at : -1;
  }
  if (host.keyMapFor !== host.keysByIndex) {
    host.keyMapFor = host.keysByIndex;
    host.keyMap = new Map(host.keysByIndex.map((k, i) => [k, i]));
  }
  return host.keyMap.get(key) ?? -1;
}

/** Executes scrollToOffset for WarVirtualScroller. */
export function handleScrollToOffset(host: VirtualScrollerHost, offset: number, options: WarVirtualScrollerScrollOptions = {},): Promise<WarVirtualScrollerResult> {
  handleRebuild(host);
  const wanted = Number.isFinite(offset) ? offset : 0;
  return handleRequest(host, () => ({
      index: host.findIndexAtOffset(wanted),
      offset: wanted,
      fixed: true,
    }), options);
}

/** Executes scrollDelta for WarVirtualScroller. */
export function handleScrollDelta(host: VirtualScrollerHost, delta: number, options: WarVirtualScrollerScrollOptions & { unit?: 'px' | 'item' | 'page'; } = {},): Promise<WarVirtualScrollerResult> {
  handleRebuild(host);
  const here = handleLogicalOffset(host);
  const first = handleRangeOf(host).visibleStart;
  let target = here + delta;
  if (options.unit === 'item') {
    const into = here - host.offsetOf(first) > 0.5 ? 1 : 0;
    const at = delta < 0 ? first + delta + into : first + delta;
    target = host.offsetOf(Math.max(0, Math.min(host.totalItems - 1, at)));
  } else if (options.unit === 'page')
    target =
      here + delta * Math.max(1, host.viewportSize - host.sizeOf(first));
  return host.scrollToOffset(target, options);
}

/** Executes getScrollOffset for WarVirtualScroller. */
export function getScrollOffset(host: VirtualScrollerHost): number {
  handleRebuild(host);
  return handleLogicalOffset(host);
}

/** Executes scrollToStart for WarVirtualScroller. */
export function handleScrollToStart(host: VirtualScrollerHost, options: WarVirtualScrollerScrollOptions = {},): Promise<WarVirtualScrollerResult> {
  return handleRequest(host, () => ({ index: 0, offset: 0, physical: true, fixed: true }), options);
}

/** Executes scrollToEnd for WarVirtualScroller. */
export function handleScrollToEnd(host: VirtualScrollerHost, options: WarVirtualScrollerScrollOptions = {},): Promise<WarVirtualScrollerResult> {
  return handleRequest(host, () => ({
      index: Math.max(0, host.totalItems - 1),
      offset: Math.max(0, host.getTotalSize() - host.viewportSize),
      physical: true,
    }), options);
}

/** Executes applyInitial for WarVirtualScroller. */
export function applyInitial(host: VirtualScrollerHost): void {
  if (host.initialScrollIndex !== null && host.initialScrollOffset !== null)
    host.warn(
      'initial-both',
      'initialScrollIndex and initialScrollOffset are both set; the index wins',
    );
  handleRebuild(host);
  const stored = handleViewStore(host)?.get(host.persistKey);
  if (stored)
    host.restoreViewState(
      stored as ReturnType<WarVirtualScroller['getViewState']>,
    );
  const key = host.initialScrollKey;
  const wanted = key === undefined ? -1 : host.getIndexForKey(key);
  const saved = host.restoreKey
    ? (host.scrollStore ?? defaultStore).get(host.restoreKey)
    : undefined;
  if (wanted >= 0) handleJumpTo(host, wanted);
  else if (saved) {
    const result = host.restoreScroll(saved as WarVirtualScrollerSnapshot);
    if (result.strategy !== 'failed') return;
  }
  if (wanted >= 0) return;
  if (host.initialScrollPosition === 'end')
    setScroll(host, Number.MAX_SAFE_INTEGER);
  else if (host.initialScrollIndex !== null && host.totalItems)
    setScroll(host, formatToPhysicalOffset(host, handleIndexTarget(host, host.initialScrollIndex, {
          align: host.initialAlign,
        }).offset));
  else if (host.initialScrollOffset !== null)
    setScroll(host, formatToPhysicalOffset(host, host.initialScrollOffset));
}

/** Executes scrollToCell for WarVirtualScroller. */
export function handleScrollToCell(host: VirtualScrollerHost, row: number, column: number, options: | WarVirtualScrollerAlign | (WarVirtualScrollerScrollOptions & { rowAlign?: WarVirtualScrollerAlign; columnAlign?: WarVirtualScrollerAlign; }) = 'auto',): Promise<WarVirtualScrollerResult> {
  const o = typeof options === 'string' ? { align: options } : options;
  const body = (
    axis: VirtualAxis,
    index: number,
    view: number,
    now: number,
    align: WarVirtualScrollerAlign,
  ) =>
    axis.scrollToIndex(
      index,
      align === 'auto' ? 'nearest' : align === 'start' ? 'start' : align,
      now,
      view,
    );
  return handleRequest(host, () => {
    const { rows, cols } = handleGrid(host);
    const r = Math.max(0, Math.min(host.totalItems - 1, Math.floor(row)));
    const c = Math.max(0, Math.min(host.columnCount - 1, Math.floor(column)));
    const inline =
      host.scrollPaddingInline ??
      cols.offset(Math.min(host.pinnedStartColumns, host.columnCount));
    const left = body(
      cols,
      c,
      host.width || 400,
      host.scrollCross,
      o.columnAlign ?? o.align ?? 'auto',
    );
    return {
      index: r,
      offset: body(
        rows,
        r,
        host.height,
        host.scrollOffset,
        o.rowAlign ?? o.align ?? 'auto',
      ),
      cross:
        left === host.scrollCross || c < host.pinnedStartColumns
          ? left
          : Math.max(0, left - inline),
    };
  }, o);
}
