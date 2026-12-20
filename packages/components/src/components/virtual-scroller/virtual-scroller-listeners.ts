import * as perfKit from './virtual-scroller-perf.js';
import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import { getView } from './virtual-scroller-viewport-metrics.js';
import { setScroll } from './virtual-scroller-scroll-tracking.js';
import { handleReduced } from './virtual-scroller-scroll-animation.js';

/** Computes scrollListenerOptions for WarVirtualScroller. */
export function getScrollListenerOptions(host: VirtualScrollerHost): { passive: boolean } {
  return { passive: host.passiveListeners };
}

/** Executes passive for WarVirtualScroller. */
export function handlePassive(host: VirtualScrollerHost, type: string, fn: (event: never) => void, force = host.passiveListeners,): EventListenerObject {
  const hit = host.listenerCache.get(type);
  if (hit && (hit as { passive?: boolean }).passive === force) return hit;
  const made = {
    handleEvent: fn as unknown as (event: Event) => void,
    passive: force,
  };
  host.listenerCache.set(type, made);
  return made;
}

/** Executes getListenerDiagnostics for WarVirtualScroller. */
export function getListenerDiagnostics(host: VirtualScrollerHost): perfKit.WarVirtualScrollerListenerInfo[] {
  return host.listenerLog.map((entry) => ({ ...entry }));
}

/** Executes syncListenerLog for WarVirtualScroller. */
export function syncListenerLog(host: VirtualScrollerHost): void {
  const on =
    host.perfDestroyed || !host.isConnected || host.renderMode === 'static'
      ? []
      : null;
  if (on) {
    host.listenerLog = on;
    return;
  }
  const passive = host.passiveListeners;
  const wheel = passive && !host.wheelToHorizontal;
  host.listenerLog = [
    ...(host.targetKind === 'element'
      ? [{ target: 'viewport' as const, type: 'scroll', passive }]
      : []),
    { target: 'viewport', type: 'wheel', passive: wheel },
    { target: 'viewport', type: 'touchstart', passive },
    { target: 'viewport', type: 'touchmove', passive },
    ...host.envListeners,
  ];
}

/** Executes watchDpr for WarVirtualScroller. */
export function handleWatchDpr(host: VirtualScrollerHost): void {
  host.dprWatch?.query.removeEventListener?.('change', host.dprWatch.handler);
  host.dprWatch = null;
  const win = getView(host);
  if (typeof win.matchMedia !== 'function') return;
  const seen = win.devicePixelRatio || 1;
  const query = win.matchMedia(`(resolution: ${seen}dppx)`);
  const handler = (): void => {
    const ratio = win.devicePixelRatio || 1;
    if (ratio === seen) return;
    host.send('dprchange', { ratio });
    if (host.measureItems) host.invalidateAll();
    host.requestUpdate();
    handleWatchDpr(host);
  };
  query.addEventListener?.('change', handler);
  host.dprWatch = { query, handler };
}

/** Handles onDirMutation callback for WarVirtualScroller. */
export function handleDirMutation(host: VirtualScrollerHost): void {
  const next = host.resolvedDir;
  if (next === host.lastDir) return;
  const logical = host.scrollOffset;
  host.lastDir = next;
  host.axisKey = '';
  host.send('dirchange', { dir: next });
  host.requestUpdate();
  void host.updateComplete.then(() => {
    setScroll(host, host.preservePositionOnDirChange ? logical : 0);
    host.send('scrollcomplete', { cause: 'dir', offset: host.scrollOffset });
  });
}

/** Handles onMotion callback for WarVirtualScroller. */
export function handleMotion(host: VirtualScrollerHost): void {
  host.requestUpdate();
  host.send('motionchange', { reduced: handleReduced(host) });
}
