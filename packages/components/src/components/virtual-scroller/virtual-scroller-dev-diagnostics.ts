import * as devKit from './virtual-scroller-dev.js';
import type { PropertyValues } from 'lit';
import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import { getList } from './virtual-scroller-following.js';
import { handleRangeOf } from './virtual-scroller-size-layout.js';
import { getView, getViewportEl } from './virtual-scroller-viewport-metrics.js';

/** Executes watchSize for WarVirtualScroller. */
export function handleWatchSize(host: VirtualScrollerHost, key: unknown, index: number, slot: number): void {
  const silent =
    devKit.isDevWarningSilenced('UNSTABLE_SIZE') &&
    devKit.isDevWarningSilenced('RESIZE_LOOP');
  if (silent) return;
  const history = host.sizeHistory.get(key) ?? [];
  history.push({ size: slot, at: Date.now() });
  if (history.length > 8) history.shift();
  host.sizeHistory.set(key, history);
  const sizes = history.map((h) => h.size);
  if (devKit.alternations(sizes) >= 4 - 2) {
    host.frozen.set(key, Math.max(...sizes));
    host.measured.set(key, Math.max(...sizes));
    host.axisKey = '';
    host.devWarn('RESIZE_LOOP', `row ${index} keeps changing size`, {
      index,
      key,
      history: history.map((h) => ({ ...h })),
    });
  } else if (
    devKit.changeCount(sizes) >= Math.max(2, host.sizeStabilityThreshold)
  ) {
    host.devWarn('UNSTABLE_SIZE', `row ${index} size is unstable`, {
      index,
      key,
      history: history.map((h) => ({ ...h })),
    });
  }
}

/** Executes devWillUpdate for WarVirtualScroller. */
export function handleDevWillUpdate(host: VirtualScrollerHost, changed: PropertyValues): void {
  if (changed.has('items')) {
    host.frozen.clear();
    host.sizeHistory.clear();
  }
  if (host.deterministic && !host.detDone) {
    host.detDone = true;
    if (host.initialItemSizes && !host.itemSizes)
      host.itemSizes = host.initialItemSizes;
    host.send('warning', { code: 'deterministic-hint' });
  }
}

/** Warns when object items have no key function. */
function warnMissingKey(host: VirtualScrollerHost, changed: PropertyValues): void {
  const first = getList(host)?.[0];
  if (
    changed.has('items') &&
    !host.getItemKey &&
    getList(host)?.length &&
    typeof first === 'object' &&
    first !== null
  )
    host.devWarn('MISSING_KEY', 'items are objects but getItemKey is not set', {}, true);
}

/** Subscribes to the measurement provider and feeds its initial sizes. */
function syncMeasurementProvider(host: VirtualScrollerHost, changed: PropertyValues): void {
  if (!changed.has('measurementProvider')) return;
  host.providerStop?.();
  host.providerStop = null;
  const provider = host.measurementProvider;
  if (!provider) return;
  host.height = provider.viewportSize;
  const apply = (changes: [number, number][]): void => host.measureBatch(changes);
  host.providerStop = provider.subscribe(apply);
  const range = handleRangeOf(host);
  const initial: [number, number][] = [];
  for (let i = range.start; i < range.end; i++)
    initial.push([i, provider.getSize(i)]);
  apply(initial);
}

/** Schedules the viewport layout check when it is not silenced. */
function scheduleLayoutCheck(host: VirtualScrollerHost, changed: PropertyValues): void {
  if (
    !getViewportEl(host) ||
    !(changed.has('height') || changed.has('items') || !host.devOnce.has('checked'))
  )
    return;
  host.devOnce.add('checked');
  clearTimeout(host.devTimer);
  if (
    !devKit.isDevWarningSilenced('ZERO_SIZE_VIEWPORT') ||
    !devKit.isDevWarningSilenced('UNBOUNDED_VIEWPORT')
  )
    host.devTimer = setTimeout(() => handleDevLayoutCheck(host), 0);
}

/** Positions the debug bands over their item ranges. */
function placeDebugBands(host: VirtualScrollerHost): void {
  for (const band of host.shadowRoot?.querySelectorAll<HTMLElement>('.band') ?? []) {
    const from = Number(band.dataset.from);
    const to = Number(band.dataset.to);
    band.style.setProperty('top', `${host.offsetOf(from) - host.scrollOffset}px`);
    band.style.setProperty('height', `${host.offsetOf(to) - host.offsetOf(from)}px`);
  }
}

/** Executes devUpdated for WarVirtualScroller. */
export function handleDevUpdated(host: VirtualScrollerHost, changed: PropertyValues): void {
  if (host.perfDestroyed) return;
  warnMissingKey(host, changed);
  syncMeasurementProvider(host, changed);
  scheduleLayoutCheck(host, changed);
  host.lastRangeDetail = host.getVisibleRange();
  placeDebugBands(host);
}

/** Executes devLayoutCheck for WarVirtualScroller. */
export function handleDevLayoutCheck(host: VirtualScrollerHost): void {
  if (host.perfDestroyed || !host.isConnected || !getViewportEl(host)) return;
  const style = getView(host).getComputedStyle(host);
  const hidden =
    style.display === 'none' ||
    !host.visible ||
    !!host.closest('details:not([open])');
  if (hidden) return;
  const payload = {
    path: devKit.elementPath(host),
    display: style.display,
    height: host.height,
    overflow: getView(host).getComputedStyle(getViewportEl(host)!).overflowY,
  };
  if (host.height <= 0)
    host.devWarn('ZERO_SIZE_VIEWPORT', 'the scroller has no height', payload);
  const total = host.getTotalSize();
  const unbounded =
    host.height >= total && host.totalItems > host.devSafetyCap;
  if (unbounded !== host.devUnbounded) {
    host.devUnbounded = unbounded;
    if (unbounded) {
      host.devWarn(
        'UNBOUNDED_VIEWPORT',
        `the viewport fits all ${host.totalItems} items; rendering is clamped to ${host.devSafetyCap}`,
        { ...payload, total },
      );
      host.requestUpdate();
    }
  }
}

/** Executes i18nWarn for WarVirtualScroller. */
export function handleI18nWarn(host: VirtualScrollerHost, code: string, message: string): void {
  if (host.stressMode === 'off' || host.i18nSeen.has(code + message)) return;
  host.i18nSeen.add(code + message);
  host.send('i18nwarning', { code, message });
}

/** Executes devWarn for WarVirtualScroller. */
export function handleDevWarn(host: VirtualScrollerHost, code: devKit.WarDevWarningCodeName, message: string, payload: Record<string, unknown> = {}, once = false,): void {
  const local = { onDevWarning: host.onDevWarning ?? undefined };
  if (devKit.isDevWarningSilenced(code, local)) return;
  if (once) {
    if (host.devOnce.has(code)) return;
    host.devOnce.add(code);
  }
  const warning = devKit.makeDevWarning(code, message, payload);
  host.send('devwarning', warning);
  devKit.dispatchDevWarning(warning, local);
}

/** Executes reportDuplicate for WarVirtualScroller. */
export function handleReportDuplicate(host: VirtualScrollerHost): void {
  if (devKit.isDevWarningSilenced('DUPLICATE_KEY')) return;
  const seen = new Map<unknown, number>();
  for (let i = 0; i < host.keysByIndex.length; i++) {
    const key = host.keysByIndex[i];
    const first = seen.get(key);
    if (first !== undefined) {
      host.devWarn('DUPLICATE_KEY', `duplicate key ${String(key)}`, {
        key,
        indices: [first, i],
      });
      return;
    }
    seen.set(key, i);
  }
}

/** Executes warn for WarVirtualScroller. */
export function handleWarn(host: VirtualScrollerHost, code: string, message: string): void {
  if (host.warned.has(code)) return;
  host.warned.add(code);
  host.send('warning', { code, message });
  console.warn(`war-virtual-scroller: ${message}`);
}
