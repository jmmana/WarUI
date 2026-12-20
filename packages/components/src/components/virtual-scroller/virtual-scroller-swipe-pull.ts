import type * as Swipe from './features/swipe.js';
import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import type { WarVirtualScroller } from './war-virtual-scroller.js';
import { getViewportEl } from './virtual-scroller-viewport-metrics.js';
import { handleKeyOf } from './virtual-scroller-physical-offsets.js';
import { handleSelectableAt } from './virtual-scroller-selection.js';
import { handleBeginDrag } from './virtual-scroller-drag-reorder.js';

/** Handles onPointerDown callback for WarVirtualScroller. */
export function handlePointerDown(host: VirtualScrollerHost, event: PointerEvent): void {
  host.interrupt();
  host.modality = event.pointerType === 'touch' ? 'touch' : 'mouse';
  window.addEventListener('pointermove', host.onPointerMove);
  window.addEventListener('pointerup', host.onPointerUp);
  const node = (event.target as HTMLElement).closest<HTMLElement>('.item');
  const at = getViewportEl(host)?.scrollTop ?? 0;
  if (
    host.pullToRefresh &&
    event.pointerType === 'touch' &&
    at === 0 &&
    !host.refreshing
  )
    host.pullState = { y: event.clientY, dy: 0 };
  if (!node) return;
  const index = Number(node.dataset.index);
  if (host.longPressDelay > 0 && event.pointerType !== 'mouse') {
    const press = {
      key: handleKeyOf(host, index),
      x: event.clientX,
      y: event.clientY,
      pointer: event.pointerType,
      timer: undefined as ReturnType<typeof setTimeout> | undefined,
    };
    press.timer = setTimeout(() => {
      host.press = null;
      host.openMenu(index, 'long-press', press.x, press.y);
    }, host.longPressDelay);
    host.press = press;
  }
  if (host.swipeActions && (event.pointerType === 'touch' || host.swipeMouse))
    host.swipe = {
      index,
      x: event.clientX,
      y: event.clientY,
      dx: 0,
      locked: null,
    };
  const handleOnly = host.dragHandleSelector !== '';
  const onHandle =
    handleOnly &&
    (event.target as HTMLElement).closest(host.dragHandleSelector) !== null;
  if (
    host.reorderable &&
    handleSelectableAt(host, index) &&
    (!handleOnly || onHandle)
  )
    handleBeginDrag(host, index, event, 'pointer');
}

/** Handles onPointerMove callback for WarVirtualScroller. */
export function handlePointerMove(host: VirtualScrollerHost, event: PointerEvent): void {
  if (host.press) {
    const moved = Math.hypot(
      event.clientX - host.press.x,
      event.clientY - host.press.y,
    );
    if (moved > 10) {
      clearTimeout(host.press.timer);
      host.press = null;
    }
  }
  if (host.swipe)
    host.feature<typeof Swipe>('swipe')?.moveSwipe(host as unknown as WarVirtualScroller, event);
  if (host.pullState) handleMovePull(host, event);
  if (host.drag) host.moveDrag(event);
}

/** Handles onPointerUp callback for WarVirtualScroller. */
export function handlePointerUp(host: VirtualScrollerHost, event: PointerEvent): void {
  if (host.press) clearTimeout(host.press.timer);
  host.press = null;
  if (host.swipe) host.feature<typeof Swipe>('swipe')?.endSwipe(host as unknown as WarVirtualScroller);
  if (host.swipe === null && host.suppressClick)
    setTimeout(() => (host.suppressClick = false), 0);
  if (host.pullState) handleEndPull(host);
  if (host.drag) host.endDrag(false, event);
  window.removeEventListener('pointermove', host.onPointerMove);
  window.removeEventListener('pointerup', host.onPointerUp);
}

/** Executes closeSwipe for WarVirtualScroller. */
export function closeSwipe(host: VirtualScrollerHost): void {
  host.swipeOpen = undefined;
  host.requestUpdate();
}

/** Executes runSwipeAction for WarVirtualScroller. */
export function handleRunSwipeAction(host: VirtualScrollerHost, id: string): void {
  if (host.swipeOpen === undefined) return;
  host.send('swipeaction', { action: id, key: host.swipeOpen });
  host.swipeOpen = undefined;
  host.requestUpdate();
}

/** Executes movePull for WarVirtualScroller. */
export function handleMovePull(host: VirtualScrollerHost, event: PointerEvent): void {
  const p = host.pullState!;
  p.dy = Math.max(0, event.clientY - p.y);
  if ((getViewportEl(host)?.scrollTop ?? 0) > 0) host.pullState = null;
  host.requestUpdate();
}

/** Executes endPull for WarVirtualScroller. */
export function handleEndPull(host: VirtualScrollerHost): void {
  const p = host.pullState!;
  host.pullState = null;
  if (p.dy >= host.pullThreshold) void host.refresh();
  host.requestUpdate();
}

/** Executes refresh for WarVirtualScroller. */
export async function syncRefresh(host: VirtualScrollerHost): Promise<void> {
  if (host.refreshing || !host.onRefresh) return;
  host.refreshing = true;
  host.send('refreshstart', {});
  host.requestUpdate();
  try {
    await host.onRefresh();
  } catch (error) {
    host.send('refresherror', { error });
  } finally {
    host.refreshing = false;
    host.send('refreshend', {});
    host.requestUpdate();
  }
}

/** Computes isRefreshing for WarVirtualScroller. */
export function isRefreshing(host: VirtualScrollerHost): boolean {
  return host.refreshing;
}

/** Executes swipeOpenOffset for WarVirtualScroller. */
export function handleSwipeOpenOffset(host: VirtualScrollerHost, index: number): number {
  if (host.swipeOpen === undefined || handleKeyOf(host, index) !== host.swipeOpen)
    return 0;
  return -host.swipeThreshold;
}

/** Executes pull for WarVirtualScroller. */
export async function handlePull(host: VirtualScrollerHost): Promise<void> {
  const source = host.itemIterator as unknown as {
    next?: () => IteratorResult<unknown> | Promise<IteratorResult<unknown>>;
    [Symbol.iterator]?: () => Iterator<unknown>;
    [Symbol.asyncIterator]?: () => AsyncIterator<unknown>;
  } | null;
  if (!source || host.pulling || host.iterDone) return;
  if (typeof source.next !== 'function')
    host.iterRef = host.itemIterator = (source[Symbol.asyncIterator]?.() ??
      source[Symbol.iterator]?.() ??
      null) as typeof host.itemIterator;
  const it = host.itemIterator as unknown as {
    next: () => IteratorResult<unknown> | Promise<IteratorResult<unknown>>;
  } | null;
  if (!it) return;
  host.pulling = true;
  const batch: unknown[] = [];
  try {
    for (let i = 0; i < Math.max(1, host.iteratorPullSize); i++) {
      const step = it.next();
      const result = step instanceof Promise ? await step : step;
      if (result.done) {
        host.iterDone = true;
        host.hasMore = false;
        host.send('iteratordone', {
          count: (host.items?.length ?? 0) + batch.length,
        });
        break;
      }
      batch.push(result.value);
    }
  } finally {
    host.pulling = false;
  }
  if (batch.length) host.items = [...(host.items ?? []), ...batch];
  else host.requestUpdate();
}
