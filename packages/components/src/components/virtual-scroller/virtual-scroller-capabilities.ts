import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import { getView, getViewportEl } from './virtual-scroller-viewport-metrics.js';

/** Executes checkBreakpoint for WarVirtualScroller. */
export function handleCheckBreakpoint(host: VirtualScrollerHost, width: number): void {
  const map = host.sizeBreakpoints;
  if (!map) return;
  const keys = Object.keys(map)
    .map(Number)
    .sort((a, b) => a - b);
  let pick = keys[0] ?? 0;
  for (const key of keys) if (width >= key) pick = key;
  if (pick === host.breakpoint) return;
  const from = host.breakpoint;
  host.breakpoint = pick;
  host.estimatedItemSize = map[pick] ?? host.estimatedItemSize;
  if (from !== null) {
    host.invalidateAll();
    host.send('breakpointchange', { from, to: pick, width });
  }
}

/** Executes checkReach for WarVirtualScroller. */
export function handleCheckReach(host: VirtualScrollerHost): void {
  if (host.layout === 'grid') return;
  const total = host.getTotalSize();
  if (total <= host.viewportSize) return;
  const near =
    total - host.viewportSize - host.scrollOffset <= host.reachThreshold;
  if (near && !host.reachedEnd) {
    host.reachedEnd = true;
    host.send('reachend', { offset: host.scrollOffset });
  } else if (!near) host.reachedEnd = false;
}

/** Executes syncOverscrollTarget for WarVirtualScroller. */
export function syncOverscrollTarget(host: VirtualScrollerHost): void {
  if (host.targetKind === 'window') {
    const root = host.ownerDocument.scrollingElement as HTMLElement | null;
    if (root && host.overscrollBehavior !== 'auto') {
      root.style.setProperty('overscroll-behavior', host.overscrollBehavior);
      host.send('warning', { code: 'overscroll-applied-to-document' });
    }
  }
}

/** Executes syncBoundary for WarVirtualScroller. */
export function syncBoundary(host: VirtualScrollerHost): void {
  const el = getViewportEl(host);
  const supported = getView(host).CSS?.supports?.(
    'overscroll-behavior',
    'contain',
  );
  const need = host.overscrollBehavior === 'contain' && supported === false;
  if (host.boundaryWheel && el)
    el.removeEventListener('wheel', host.boundaryWheel);
  host.boundaryWheel = null;
  host.envListeners = host.envListeners.filter(
    (l) => l.type !== 'wheel-boundary',
  );
  if (need && el) {
    host.boundaryWheel = (event: WheelEvent): void => {
      const atStart = host.scrollOffset <= 0 && event.deltaY < 0;
      const atEnd = host.atBottom && event.deltaY > 0;
      if (atStart || atEnd) event.preventDefault();
    };
    el.addEventListener('wheel', host.boundaryWheel, { passive: false });
    host.envListeners.push({
      target: 'viewport',
      type: 'wheel-boundary',
      passive: false,
    });
  }
}

/** Executes getCapabilities for WarVirtualScroller. */
export function getCapabilities(host: VirtualScrollerHost): Record<string, boolean> {
  const win = getView(host);
  const css = win.CSS;
  return {
    resizeObserver: typeof win.ResizeObserver === 'function',
    intersectionObserver: typeof win.IntersectionObserver === 'function',
    requestAnimationFrame: typeof win.requestAnimationFrame === 'function',
    scrollend: 'onscrollend' in win,
    visualViewport: !!win.visualViewport,
    matchMedia: typeof win.matchMedia === 'function',
    containerQueries: !!css?.supports?.('container-type', 'inline-size'),
    contentVisibility: !!css?.supports?.('content-visibility', 'auto'),
    overscrollBehavior: !!css?.supports?.('overscroll-behavior', 'contain'),
    adoptedStyleSheets: 'adoptedStyleSheets' in (host.ownerDocument ?? {}),
  };
}

/** Executes checkFallbacks for WarVirtualScroller. */
export function handleCheckFallbacks(host: VirtualScrollerHost): void {
  const caps = host.getCapabilities();
  const need: [string, boolean, string][] = [
    ['resizeObserver', true, 'viewport-prop'],
    ['requestAnimationFrame', host.renderBatching, 'timeout'],
    ['visualViewport', host.useVisualViewport, 'inner-height'],
    ['containerQueries', host.containerType !== 'normal', 'media-query'],
    [
      'overscrollBehavior',
      host.overscrollBehavior === 'contain',
      'boundary-wheel',
    ],
    ['intersectionObserver', host.hydrationStrategy === 'visible', 'load'],
  ];
  for (const [name, wanted, fallback] of need) {
    if (!wanted || caps[name] || host.fallbackSeen.has(name)) continue;
    host.fallbackSeen.add(name);
    if (host.fallbackPolicy === 'error')
      throw new Error(`war-virtual-scroller: ${name} is not available`);
    host.send('fallback', {
      capability: name,
      fallback: host.fallbackPolicy === 'static' ? 'static' : fallback,
    });
    if (host.fallbackPolicy === 'static') host.renderMode = 'static';
  }
}

/** Executes getBlankRatio for WarVirtualScroller. */
export function getBlankRatio(host: VirtualScrollerHost): number {
  return host.checkedFrames ? host.blankFrames / host.checkedFrames : 0;
}

/** Executes getScrollWrites for WarVirtualScroller. */
export function getScrollWrites(host: VirtualScrollerHost): number {
  return host.scrollWrites;
}
