import type { PropertyValues } from 'lit';
import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import { handleSwipeOpenOffset } from './virtual-scroller-swipe-pull.js';
import { handleMissing } from './virtual-scroller-type-ahead.js';
import { handleRangeOf } from './virtual-scroller-size-layout.js';
import { handleActiveInside } from './virtual-scroller-focus-state.js';
import { getViewportEl } from './virtual-scroller-viewport-metrics.js';

/** Places the drag preview and the drop line. */
function placeDragVisuals(host: VirtualScrollerHost, root: ShadowRoot): void {
  const d = host.drag;
  const preview = root.querySelector<HTMLElement>('.dragpreview');
  if (preview && d) {
    preview.style.setProperty('left', `${d.x + 12}px`);
    preview.style.setProperty('top', `${d.y + 12}px`);
  }
  const line = root.querySelector<HTMLElement>('.dropline');
  if (line && d && d.to >= 0)
    line.style.setProperty(
      'top',
      `${d.to >= host.totalItems ? host.getTotalSize() : host.offsetOf(d.to)}px`,
    );
}

/** Places the swipe offsets and the pull-to-refresh indicator. */
function placeSwipeAndPull(host: VirtualScrollerHost, root: ShadowRoot): void {
  for (const node of root.querySelectorAll<HTMLElement>('.item[data-swipe]')) {
    const at = Number(node.dataset.index);
    node.style.setProperty(
      '--war-vs-swipe',
      `${host.swipe && host.swipe.index === at ? host.swipe.dx : handleSwipeOpenOffset(host, at)}px`,
    );
  }
  root
    .querySelector<HTMLElement>('.refresh')
    ?.style.setProperty(
      '--war-vs-pull',
      `${Math.min(host.pullState?.dy ?? 0, host.pullThreshold * 1.5)}px`,
    );
}

/** Points aria-activedescendant at the active item. */
function syncActiveDescendant(host: VirtualScrollerHost): void {
  if (!host.activeDescendantHost) return;
  const id = host.getActiveDescendantId();
  if (id) host.activeDescendantHost.setAttribute('aria-activedescendant', id);
  else host.activeDescendantHost.removeAttribute('aria-activedescendant');
}

/** Parks focus on the viewport when the roving item scrolled out. */
function syncFocusParking(host: VirtualScrollerHost): void {
  if (
    host.focusModel === 'roving' &&
    host.focusInside &&
    host.focusKey !== undefined &&
    !handleActiveInside(host)
  ) {
    host.parking = true;
    getViewportEl(host)?.setAttribute('data-parked', '');
    getViewportEl(host)?.focus({ preventScroll: true });
    host.parking = false;
  } else if (handleActiveInside(host) !== getViewportEl(host))
    getViewportEl(host)?.removeAttribute('data-parked');
}

/** Executes placeInteraction for WarVirtualScroller. */
export function handlePlaceInteraction(host: VirtualScrollerHost, changed: PropertyValues): void {
  const root = host.renderRoot as ShadowRoot;
  placeDragVisuals(host, root);
  placeSwipeAndPull(host, root);
  if (changed.has('items') || changed.has('groupBy') || changed.has('getItemKey'))
    handleMissing(host);
  if (host.swipeOpen !== undefined) {
    const at = host.getIndexForKey(host.swipeOpen);
    const range = handleRangeOf(host);
    if (at < range.start || at >= range.end) host.swipeOpen = undefined;
  }
  syncActiveDescendant(host);
  syncFocusParking(host);
}
