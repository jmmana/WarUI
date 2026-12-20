import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import { getVertical, getViewportEl } from './virtual-scroller-viewport-metrics.js';
import { handleReduced } from './virtual-scroller-scroll-animation.js';
import { setScroll } from './virtual-scroller-scroll-tracking.js';
import { handleFrame } from './virtual-scroller-measure-phases.js';

/** Executes getAutoScrollSpeed for WarVirtualScroller. */
export function getAutoScrollSpeed(host: VirtualScrollerHost, clientY: number, clientX = 0): number {
  return handleAutoScrollFor(host, clientY, clientX);
}

/** Executes autoScrollFor for WarVirtualScroller. */
export function handleAutoScrollFor(host: VirtualScrollerHost, clientY: number, clientX: number): number {
  const r = getViewportEl(host)?.getBoundingClientRect();
  if (!r || !host.autoScroll) return 0;
  const edge = Math.max(1, host.autoScrollEdge);
  const pos = getVertical(host) ? clientY - r.top : clientX - r.left;
  const size = getVertical(host) ? r.height : r.width;
  let speed = 0;
  if (pos < edge) speed = -Math.min(1, (edge - pos) / edge);
  else if (pos > size - edge)
    speed = Math.min(1, (pos - (size - edge)) / edge);
  const cap = handleReduced(host) ? 0.25 : 1;
  return speed * host.autoScrollSpeed * cap;
}

/** Executes autoScrollTick for WarVirtualScroller. */
export function handleAutoScrollTick(host: VirtualScrollerHost, ms: number): void {
  if (!host.autoSpeed) return;
  setScroll(host, host.scrollOffset + (host.autoSpeed * ms) / 1000);
}

/** Executes autoLoop for WarVirtualScroller. */
export function handleAutoLoop(host: VirtualScrollerHost): void {
  let last = host.now();
  const step = () => {
    if (!host.drag || !host.autoSpeed) {
      host.autoFrame = 0;
      return;
    }
    const now = host.now();
    host.autoScrollTick(now - last);
    last = now;
    host.autoFrame = 1;
    handleFrame(host, step);
  };
  host.autoFrame = 1;
  handleFrame(host, step);
}
