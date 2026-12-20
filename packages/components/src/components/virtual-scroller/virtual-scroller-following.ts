import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import { VirtualScrollerFlowAxis, VirtualScrollerMasonryAxis, VirtualScrollerWrapAxis, virtualScrollerAxis, virtualScrollerPackRows } from './virtual-scroller-model.js';
import type { VirtualScrollerAxis } from './virtual-scroller-model.js';
import type { WarVirtualScrollerResult, WarVirtualScrollerScrollOptions } from './virtual-scroller-scroll.js';
import { handleEstimate, handleKeyOf, handleSlotOf } from './virtual-scroller-physical-offsets.js';
import { getPadEnd, handleCrossExtent } from './virtual-scroller-viewport-metrics.js';
import { handleRangeOf } from './virtual-scroller-size-layout.js';
import { handleReportDuplicate } from './virtual-scroller-dev-diagnostics.js';

type AxisSizes = VirtualScrollerHost['itemSizes'];

/** Builds the key that tells whether the axis must be rebuilt. */
function computeAxisKey(host: VirtualScrollerHost, sizes: AxisSizes | null): string {
  const identity =
    typeof sizes === 'function' ? 'fn' : sizes ? sizes.length : 0;
  return [
    host.totalItems,
    handleEstimate(host),
    host.cache,
    host.maxScrollSize,
    identity,
    host.gap,
    host.layout,
    host.laneCount,
    host.layout === 'wrap' ? handleCrossExtent(host) : 0,
    host.stretch,
    host.firstItemIndex,
  ].join('|');
}

/** Tells whether the view sits at the end and should keep following output. */
function isStuckToEnd(host: VirtualScrollerHost, itemsChanged: boolean): boolean {
  const old = host.axis;
  return (
    (host.inverted || host.followOutput !== 'off') &&
    old !== null &&
    itemsChanged &&
    old.scrollSize(host.viewportSize) +
      host.padStart +
      getPadEnd(host) -
      host.viewportSize -
      host.scrollOffset <=
      host.stickThreshold
  );
}

/** Remembers the first visible key so the scroll can be restored. */
function saveScrollAnchor(host: VirtualScrollerHost, old: NonNullable<VirtualScrollerHost['axis']>): void {
  const focusedAt =
    host.scrollAnchor === 'focused' && host.focusKey !== undefined
      ? host.keysByIndex.indexOf(host.focusKey)
      : -1;
  const first = focusedAt >= 0 ? focusedAt : handleRangeOf(host).visibleStart;
  const anchorKey = host.keysByIndex[first];
  if (anchorKey !== undefined)
    host.anchor = {
      key: anchorKey,
      within: host.scrollOffset - host.padStart - old.offset(first),
    };
}

/** Creates the axis that matches the layout. */
function createAxis(host: VirtualScrollerHost): VirtualScrollerAxis {
  const count = host.totalItems;
  const lanes = host.laneCount;
  const made = (n: number) =>
    virtualScrollerAxis(host.cache, n, handleEstimate(host), 0, host.maxScrollSize);
  if (host.layout === 'masonry')
    return new VirtualScrollerMasonryAxis(count, handleEstimate(host), lanes, host.gap);
  if (host.layout === 'wrap') {
    const pack = virtualScrollerPackRows(
      count,
      (i) => host.itemWidths?.(i) ?? host.itemSize,
      handleCrossExtent(host),
      host.gap,
      host.stretch,
    );
    return new VirtualScrollerWrapAxis(made(pack.rows.length), pack.rows, pack.cross, count);
  }
  if (lanes > 1)
    return new VirtualScrollerFlowAxis(
      made(Math.ceil(count / lanes)),
      count,
      lanes,
      handleEstimate(host),
    );
  return made(count);
}

/** Rebuilds the key list and reports duplicate keys. */
function refreshItemKeys(host: VirtualScrollerHost): void {
  if (!getList(host)) {
    host.keysByIndex = [];
    return;
  }
  host.keysByIndex = host.rows
    ? host.rows.map((row) => row.key)
    : (host.items ?? []).map((item, i) =>
        host.getItemKey ? host.getItemKey(item, i) : i + host.firstItemIndex,
      );
  if (new Set(host.keysByIndex).size !== host.keysByIndex.length) {
    host.warn('duplicate-key', 'duplicate item keys');
    handleReportDuplicate(host);
  }
}

/** Feeds the known item sizes into the axis. */
function measureKnownSizes(host: VirtualScrollerHost, axis: VirtualScrollerAxis, sizes: AxisSizes | null): void {
  const estimate = handleEstimate(host);
  const block = host.sizeBlock;
  for (let i = 0; i < host.totalItems; i++) {
    const known =
      host.measured.get(handleKeyOf(host, i)) ??
      ((block?.[i] ?? 0) > 0 ? block?.[i] : undefined);
    const slot = known ?? (sizes ? handleSlotOf(host, i) : estimate);
    if (slot !== estimate) axis.measure(i, slot, 0, 1);
  }
}

/** Restores the scroll position from the saved anchor key. */
function restoreScrollAnchor(host: VirtualScrollerHost, axis: VirtualScrollerAxis): void {
  if (!host.anchor) return;
  const index = host.keysByIndex.indexOf(host.anchor.key);
  if (index >= 0)
    host.pendingScroll = host.padStart + axis.offset(index) + host.anchor.within;
  host.anchor = null;
}

/** Executes rebuild for WarVirtualScroller. */
export function handleRebuild(host: VirtualScrollerHost): void {
  const sizes = host.itemSizes ?? (host.rows ? host.rowSizes : null);
  const key = computeAxisKey(host, sizes);
  const sizesChanged =
    host.sizesRef !== sizes || host.keyFnRef !== host.getItemKey;
  const itemsChanged = host.itemsRef !== getList(host);
  if (host.axis && key === host.axisKey && !sizesChanged && !itemsChanged)
    return;
  const old = host.axis;
  const stuck = isStuckToEnd(host, itemsChanged);
  if (old && itemsChanged && host.keysByIndex.length) saveScrollAnchor(host, old);
  host.sizesRef = sizes;
  host.keyFnRef = host.getItemKey;
  host.itemsRef = getList(host);
  host.axisKey = key;
  const axis = createAxis(host);
  host.axis = axis;
  refreshItemKeys(host);
  measureKnownSizes(host, axis, sizes);
  restoreScrollAnchor(host, axis);
  if (itemsChanged) handleCountUnread(host);
  if (stuck && host.followOutput === 'smooth' && !host.inverted)
    host.followSmooth = true;
  else if (stuck) {
    host.pendingScroll = Number.MAX_SAFE_INTEGER;
    host.followAdjusts++;
  }
}

/** Executes countUnread for WarVirtualScroller. */
export function handleCountUnread(host: VirtualScrollerHost): void {
  const length = host.items?.length ?? 0;
  const added =
    length > host.lastLength ? (host.items ?? []).slice(host.lastLength) : [];
  host.lastLength = length;
  if (host.followOutput === 'off' || !host.detached || !added.length) return;
  const fresh = added.filter((item) => host.unreadFilter?.(item) ?? true);
  if (!fresh.length) return;
  host.firstUnread ??= handleKeyOf(host, host.items!.indexOf(fresh[0]));
  host.unread += fresh.length;
  host.send('unreadchange', { count: host.unread });
}

/** Executes attach for WarVirtualScroller. */
export function syncAttach(host: VirtualScrollerHost): void {
  if (!host.detached) return;
  host.detached = false;
  host.unread = 0;
  host.firstUnread = undefined;
  host.send('followchange', { following: true });
  host.send('unreadchange', { count: 0 });
  host.requestUpdate();
}

/** Executes detach for WarVirtualScroller. */
export function closeDetach(host: VirtualScrollerHost): void {
  if (host.detached) return;
  host.detached = true;
  host.send('followchange', { following: false });
}

/** Computes following for WarVirtualScroller. */
export function getFollowing(host: VirtualScrollerHost): boolean {
  return host.followOutput !== 'off' && !host.detached;
}

/** Computes unreadCount for WarVirtualScroller. */
export function getUnreadCount(host: VirtualScrollerHost): number {
  return host.unread;
}

/** Executes resumeFollow for WarVirtualScroller. */
export async function handleResumeFollow(host: VirtualScrollerHost, options: WarVirtualScrollerScrollOptions = {},): Promise<WarVirtualScrollerResult> {
  const result = await host.scrollToEnd(options);
  if (result.status === 'completed' || result.status === 'noop')
    host.attach();
  return result;
}

/** Executes getFollowStats for WarVirtualScroller. */
export function getFollowStats(host: VirtualScrollerHost): { adjustments: number } {
  return { adjustments: host.followAdjusts };
}

/** Computes list for WarVirtualScroller. */
export function getList(host: VirtualScrollerHost): unknown[] | null {
  return host.rows ?? host.items;
}

/** Computes followingEnd for WarVirtualScroller. */
export function getFollowingEnd(host: VirtualScrollerHost): boolean {
  return host.inverted && host.atBottom;
}
