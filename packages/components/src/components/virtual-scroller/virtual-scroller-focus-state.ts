import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import { handleKeyOf } from './virtual-scroller-physical-offsets.js';
import { handleDisabledAt } from './virtual-scroller-selection.js';
import { handleRangeOf } from './virtual-scroller-size-layout.js';
import { getViewportEl } from './virtual-scroller-viewport-metrics.js';

/** Executes getFocus for WarVirtualScroller. */
export function getFocus(host: VirtualScrollerHost): { focusedKey: unknown; anchorKey: unknown } {
  return { focusedKey: host.focusKey, anchorKey: host.anchorKey };
}

/** Executes setFocus for WarVirtualScroller. */
export function setFocus(host: VirtualScrollerHost, index: number): void {
  const key = handleKeyOf(host, index);
  if (key !== host.focusKey) {
    if (
      !host.send('beforefocus', { key, index, source: host.modality }, true)
    )
      return;
    host.send('focuschange', { key, index, source: host.modality });
  }
  host.focusKey = key;
  host.focusAt = index;
  host.activeIndex = index;
  host.focusIndex = focusFocused(host) ? index : host.focusIndex;
}

/** Executes focusFocused for WarVirtualScroller. */
export function focusFocused(host: VirtualScrollerHost): boolean {
  return host.focusInside;
}

/** Executes focusItem for WarVirtualScroller. */
export async function focusItem(host: VirtualScrollerHost, key: unknown): Promise<void> {
  const at = host.getIndexForKey(key);
  if (at < 0) return;
  setFocus(host, at);
  host.focusIndex = at;
  await host.scrollToIndex(at, 'auto');
  await host.updateComplete;
  if (host.focusModel === 'roving')
    host.renderRoot
      .querySelector<HTMLElement>(`[data-index="${at}"]`)
      ?.focus({ preventScroll: true });
}

/** Executes isDisabledForFocus for WarVirtualScroller. */
export function isDisabledForFocus(host: VirtualScrollerHost, index: number): boolean {
  return host.disabledBehavior === 'skip-focus' && handleDisabledAt(host, index);
}

/** Executes nextEnabled for WarVirtualScroller. */
export function handleNextEnabled(host: VirtualScrollerHost, from: number, step: 1 | -1): number {
  for (let i = from; i >= 0 && i < host.totalItems; i += step)
    if (!isDisabledForFocus(host, i)) return i;
  return -1;
}

/** Executes itemId for WarVirtualScroller. */
export function handleItemId(host: VirtualScrollerHost, index: number): string {
  return `${host.uid}-${String(handleKeyOf(host, index)).replace(/[^\w-]/gu, '_')}`;
}

/** Executes getActiveDescendantId for WarVirtualScroller. */
export function getActiveDescendantId(host: VirtualScrollerHost): string | undefined {
  const at = host.activeIndex;
  const range = handleRangeOf(host);
  const mounted =
    (at >= range.start && at < range.end) ||
    (host.keepActiveMounted &&
      host.focusModel === 'activedescendant' &&
      at >= 0);
  return at >= 0 && at < host.totalItems && mounted
    ? handleItemId(host, at)
    : undefined;
}

/** Executes activeInside for WarVirtualScroller. */
export function handleActiveInside(host: VirtualScrollerHost): Element | null {
  try {
    return (host.renderRoot as ShadowRoot).activeElement;
  } catch {
    return null;
  }
}

/** Handles onFocusIn callback for WarVirtualScroller. */
export function handleFocusIn(host: VirtualScrollerHost, event: FocusEvent): void {
  const item = (event.target as HTMLElement).closest<HTMLElement>('.item');
  host.focusIndex = item ? Number(item.dataset.index) : -1;
  host.focusInside = true;
  if (item) {
    const at = Number(item.dataset.index);
    host.focusKey = handleKeyOf(host, at);
    host.focusAt = at;
    host.activeIndex = at;
    host.requestUpdate();
  } else if (
    event.target === getViewportEl(host) &&
    host.focusModel === 'roving' &&
    host.focusKey !== undefined &&
    !host.parking &&
    host.getIndexForKey(host.focusKey) >= 0
  )
    void host.focusItem(host.focusKey);
}

/** Handles onFocusOut callback for WarVirtualScroller. */
export function handleFocusOut(host: VirtualScrollerHost, event: FocusEvent): void {
  if (host.refocus >= 0) return;
  host.focusIndex = -1;
  const next = event.relatedTarget as Node | null;
  if (!next || !host.renderRoot.contains(next)) {
    if (next || !host.parking) host.focusInside = false;
  }
}
