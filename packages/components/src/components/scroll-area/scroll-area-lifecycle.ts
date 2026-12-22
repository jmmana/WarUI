import type { PropertyValues } from 'lit';
import { isDevMode } from '../../base/dev-warn.js';
import { createScrollAreaController } from './scroll-area-core.js';
import { asScrollArea, type ScrollAreaHost } from './scroll-area-host.js';

/** Computes pinned for WarScrollArea. */
export function pinned(host: ScrollAreaHost): boolean {
  return host.pinnedState;
}

/** Computes viewport for WarScrollArea. */
export function viewport(host: ScrollAreaHost): HTMLElement | null {
  return host.renderRoot.querySelector<HTMLElement>('[part~="viewport"]');
}

/** Executes getViewport for WarScrollArea. */
export function getViewport(host: ScrollAreaHost): HTMLElement | null {
  return host.viewport;
}

/** Computes viewportElement for WarScrollArea. */
export function viewportElement(host: ScrollAreaHost): HTMLElement | null {
  return host.viewport;
}

/** Executes release for WarScrollArea. */
export function release(host: ScrollAreaHost): void {
  const view = host.ownerDocument.defaultView;
  for (const id of [host.frame, host.animation, host.auto, host.inertia])
    if (id) view?.cancelAnimationFrame(id);
  host.frame = host.animation = host.auto = host.inertia = 0;
  for (const timer of [
    host.endTimer,
    host.hideTimer,
    host.repeatTimer,
    host.glowTimer,
  ])
    clearTimeout(timer);
  host.controller?.destroy();
  host.controller = undefined;
  host.gesture = undefined;
  host.dragging = null;
  host.wheelPassiveBound = undefined;
  host.viewport?.removeEventListener('wheel', host.onWheel);
}

/** Executes observe for WarScrollArea. */
export function syncObservers(host: ScrollAreaHost): void {
  const viewport = host.viewport;
  const view = host.ownerDocument.defaultView;
  if (!viewport || !view) return;
  host.controller?.destroy();
  host.controller = createScrollAreaController({
    viewport,
    track: (axis) => host.trackLength(axis),
    minThumbSize: host.minThumbSize,
    maxThumbSize: host.maxThumbSize,
  });
  const content = host.renderRoot.querySelector('[part~="content"]')!;
  if (view.ResizeObserver) {
    // Deferred to the next frame, so a resize never loops.
    const resize = new view.ResizeObserver(() => host.schedule(true));
    resize.observe(viewport);
    resize.observe(content);
    host.disposables.add(() => resize.disconnect());
  }
  const mutation = new view.MutationObserver(() => host.contentChanged());
  mutation.observe(host, {
    childList: true,
    subtree: true,
    characterData: true,
  });
  host.disposables.add(() => mutation.disconnect());
  const hash = () => host.handleHashFollow(view.location.hash);
  view.addEventListener('hashchange', hash);
  host.disposables.add(() => view.removeEventListener('hashchange', hash));
  host.bindWheel();
}

/** Executes bindWheel for WarScrollArea. */
export function bindWheel(host: ScrollAreaHost): void {
  const viewport = host.viewport;
  if (!viewport || host.wheelPassiveBound === host.wheelPassive) return;
  viewport.removeEventListener('wheel', host.onWheel);
  viewport.addEventListener('wheel', host.onWheel, {
    passive: host.wheelPassive,
  });
  host.wheelPassiveBound = host.wheelPassive;
}

/** Executes firstUpdated for WarScrollArea. */
export function firstUpdated(host: ScrollAreaHost): void {
  host.observe();
  if (host.persistKey) host.restoreScroll();
  // `updateComplete` waits for the feature that `hash-scroll` loads.
  if (host.hashScroll)
    void host.updateComplete.then(() =>
      host.handleHashFollow(host.ownerDocument.defaultView?.location.hash ?? ''),
    );
  host.restored = true;
}

/** Executes updated for WarScrollArea. */
export function updated(host: ScrollAreaHost, changed: PropertyValues): void {
  host.applyStyles();
  host.bindWheel();
  if (changed.has('zoom') && changed.get('zoom') !== undefined)
    host.emit('zoom-change', { zoom: host.zoom });
  if (changed.has('stickToBottom') && host.stickToBottom) host.scrollToEnd();
  if (
    (changed.has('minThumbSize') || changed.has('maxThumbSize')) &&
    host.controller
  )
    host.observe();
  if (
    changed.has('persistKey') &&
    changed.get('persistKey') !== undefined &&
    host.restored
  )
    host.restoreScroll();
  host.recalculate();
  if (isDevMode())
    void import('./scroll-area-diagnose.js').then((m) => m.diagnose(asScrollArea(host)));
}
