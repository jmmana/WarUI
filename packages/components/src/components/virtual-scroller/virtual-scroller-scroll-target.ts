import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import { getVertical, getView, getViewportEl } from './virtual-scroller-viewport-metrics.js';
import { syncOverscrollTarget } from './virtual-scroller-capabilities.js';
import { handleTrack, setScroll } from './virtual-scroller-scroll-tracking.js';

/** Executes getScrollElement for WarVirtualScroller. */
export function getScrollElement(host: VirtualScrollerHost): Element | Window | null {
  if (host.targetKind === 'window') return getView(host);
  return host.targetEl ?? getViewportEl(host);
}

/** Executes isElement for WarVirtualScroller. */
export function isElement(host: VirtualScrollerHost, value: unknown): value is HTMLElement {
  return (
    typeof value === 'object' &&
    value !== null &&
    (value as Node).nodeType === 1
  );
}

/** Executes nearestScroller for WarVirtualScroller. */
export function handleNearestScroller(host: VirtualScrollerHost): HTMLElement | null {
  let node: Node | null =
    host.parentNode ?? (host.getRootNode() as ShadowRoot).host;
  while (node) {
    if (isElement(host, node)) {
      const overflow = getView(host).getComputedStyle(node).overflowY;
      if (
        overflow === 'auto' ||
        overflow === 'scroll' ||
        overflow === 'overlay'
      )
        return node;
    }
    node = node.parentNode ?? (node as ShadowRoot).host ?? null;
  }
  return null;
}

/** Executes resolveTarget for WarVirtualScroller. */
export function resolveTarget(host: VirtualScrollerHost): { kind: 'element' | 'window' | 'parent'; el: HTMLElement | null; } {
  if (host.renderMode === 'static') return { kind: 'element', el: null };
  const raw =
    host.scrollTarget ??
    (host.scrollParent === 'window' ? 'window' : 'element');
  if (raw === 'element') return { kind: 'element', el: null };
  if (raw === 'window') return { kind: 'window', el: null };
  let found: HTMLElement | null = null;
  if (raw === 'auto') {
    const near = handleNearestScroller(host);
    return near ? { kind: 'parent', el: near } : { kind: 'window', el: null };
  }
  if (typeof raw === 'string') {
    const root = host.getRootNode() as ParentNode;
    found =
      root.querySelector?.<HTMLElement>(raw) ??
      host.ownerDocument.querySelector<HTMLElement>(raw);
  } else if (typeof raw === 'function') found = raw();
  else if (isElement(host, raw)) found = raw;
  else found = raw.current;
  if (found && found.isConnected) return { kind: 'parent', el: found };
  if (!host.targetWarned) {
    host.targetWarned = true;
    host.send('warning', { code: 'scroll-parent-unresolved' });
  }
  return { kind: 'element', el: null };
}

/** Executes syncTarget for WarVirtualScroller. */
export function syncTarget(host: VirtualScrollerHost): void {
  const next = resolveTarget(host);
  if (next.kind === host.targetKind && next.el === host.targetEl) return;
  const from = host.targetKind;
  const anchor = host.getAnchor();
  host.targetCleanup?.();
  host.targetCleanup = null;
  host.envListeners = [];
  host.targetKind = next.kind;
  host.targetEl = next.el;
  host.toggleAttribute('data-target', next.kind !== 'element');
  const win = getView(host);
  if (next.kind !== 'element') {
    const source: EventTarget = next.el ?? win;
    const handler = (): void => handleReadTarget(host);
    source.addEventListener('scroll', handler, { passive: true });
    host.envListeners.push({
      target: next.kind === 'window' ? 'window' : 'parent',
      type: 'scroll',
      passive: true,
    });
    host.targetCleanup = () => source.removeEventListener('scroll', handler);
  }
  if (next.el) host.send('scrollparentresolved', { element: next.el });
  handleReadTarget(host);
  syncOverscrollTarget(host);
  if (anchor.index >= 0 && host.totalItems)
    setScroll(host, host.offsetOf(anchor.index) - anchor.offset);
  host.send('scrolltargetchange', {
    from,
    to: next.kind,
    anchorIndex: anchor.index,
  });
  host.requestUpdate();
}

/** Executes readTarget for WarVirtualScroller. */
export function handleReadTarget(self: VirtualScrollerHost): void {
  if (self.targetKind === 'element') return;
  const host = self.getBoundingClientRect();
  const win = getView(self);
  const size = handleSizeOfTarget(self, win);
  self.targetSize = size;
  let offset: number;
  if (self.targetEl) {
    const box = self.targetEl.getBoundingClientRect();
    offset = getVertical(self) ? box.top - host.top : box.left - host.left;
  } else offset = getVertical(self) ? -host.top : -host.left;
  handleTrack(self, offset);
}

/** Executes sizeOfTarget for WarVirtualScroller. */
export function handleSizeOfTarget(host: VirtualScrollerHost, win: Window & typeof globalThis): number {
  if (host.targetEl)
    return getVertical(host)
      ? host.targetEl.clientHeight
      : host.targetEl.clientWidth;
  const inner = getVertical(host) ? win.innerHeight : win.innerWidth;
  const visual = win.visualViewport;
  if (host.useVisualViewport && visual && visual.height < win.innerHeight)
    return getVertical(host) ? visual.height : visual.width;
  return inner || 0;
}
