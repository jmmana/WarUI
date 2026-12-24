import type { DataViewHost } from './data-view-host.js';
import { loadFeature } from '../../base/features.js';
import type {
  WarDataViewLoadState,
  WarDataViewItem,
  WarDataViewKey,
  WarDataViewTemplateResult,
} from './types.js';
import { transitions, dev } from './data-view-constants.js';
import { dataViewFeatures as F } from './features.js';
import { nothing } from 'lit';

/** Executes packMasonry for WarDataView. */
export async function packMasonry(host: DataViewHost): Promise<void> {
  // Before the element draws there is nothing to pack.
  if (!host.renderRoot) return;
  const m = await loadFeature<typeof import('./features/masonry.js')>(
    host,
    'masonry',
  );
  m?.packMasonry.call(host);
}
/** Executes stripEl for WarDataView. */
export function stripEl(host: DataViewHost): HTMLElement | null {
  return host.renderRoot?.querySelector<HTMLElement>('.items') ?? null;
}
/** Executes syncStrip for WarDataView. */
export function syncStrip(host: DataViewHost): void {
  const strip = host.layout === 'strip' ? host.stripEl() : null;
  if (!strip) return;
  const rtl = getComputedStyle(host).direction === 'rtl';
  const max = Math.max(0, strip.scrollWidth - strip.clientWidth);
  const offset = Math.abs(strip.scrollLeft);
  const atStart = offset <= 1;
  const atEnd = offset >= max - 1;
  void rtl;
  if (atStart !== host.stripAtStart) host.stripAtStart = atStart;
  if (atEnd !== host.stripAtEnd) host.stripAtEnd = atEnd;
}
/** Executes stripScrolled for WarDataView. */
export function handleStripScrolled(host: DataViewHost): void {
  syncStrip(host);
  const strip = host.stripEl();
  host.onStripScroll?.({
    scrollLeft: strip?.scrollLeft ?? 0,
    atStart: host.stripAtStart,
    atEnd: host.stripAtEnd,
  });
}
/** Executes stripBehavior for WarDataView. */
export function stripBehavior(): ScrollBehavior {
  return globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ? 'auto'
    : 'smooth';
}
/** Executes stripPage for WarDataView. */
export function stripPage(host: DataViewHost, direction: 1 | -1): void {
  const strip = host.stripEl();
  if (!strip) return;
  const rtl = getComputedStyle(host).direction === 'rtl';
  strip.scrollBy({
    left: direction * (rtl ? -1 : 1) * strip.clientWidth,
    behavior: host.stripBehavior(),
  });
}
/** Executes setLoadState for WarDataView. */
export function setLoadState(
  host: DataViewHost,
  current: WarDataViewLoadState,
  reason: string,
): void {
  const previous = host.state;
  if (previous === current) return;
  if (!transitions[previous].includes(current) && dev())
    throw new Error(`Illegal data view transition: ${previous} → ${current}`);
  host.state = current;
  clearTimeout(host.loadingTimer);
  host.loadingShown = false;
  if (current === 'loading' || current === 'refreshing') {
    if (host.loadingDelay > 0 && current === 'loading')
      host.loadingTimer = setTimeout(() => {
        host.loadingShown = true;
        host.requestUpdate();
      }, host.loadingDelay);
    else host.loadingShown = true;
  }
  if (previous === 'loading' && current === 'loaded' && host.itemCount)
    host.announcement = `Loaded ${host.itemCount} items`;
  const change = { previous, current, reason };
  host.onLoadStateChange?.(change);
  host.emit('load-state-change', change);
  host.requestUpdate();
}
/** Executes key for WarDataView. */
export function key(
  host: DataViewHost,
  item: WarDataViewItem,
  index: number,
): WarDataViewKey {
  const value = host.keyFn
    ? host.keyFn(item, index)
    : host.keyField
      ? item[host.keyField]
      : host.fieldMap?.key
        ? host.getFieldValue(item, 'key')
        : index;
  return typeof value === 'string' || typeof value === 'number' ? value : index;
}
/** Executes reindex for WarDataView. */
export function reindex(host: DataViewHost): void {
  host.keyed.clear();
  (host.treeData
    ? (F.flattenTree?.(host, host.rows) ?? host.rows)
    : host.rows
  ).forEach((item, index) => {
    const key = host.key(item, index);
    if (host.keyed.has(key)) {
      host.onDuplicateKey?.(key);
      if (dev()) console.warn('WarDataView duplicate key', key);
    } else host.keyed.set(key, item);
  });
  host.selectedKeys = host.selectedKeys.filter((key) => host.keyed.has(key));
  for (const key of host.rowCache.keys())
    if (!host.keyed.has(key)) host.rowCache.delete(key);
}
/** Executes getItemByKey for WarDataView. */
export function getItemByKey(
  host: DataViewHost,
  key: WarDataViewKey,
): WarDataViewItem | undefined {
  return host.keyed.get(key);
}
/** Executes layoutSwitcherTemplate for WarDataView. */
export function layoutSwitcherTemplate(
  host: DataViewHost,
): WarDataViewTemplateResult | typeof nothing {
  return host.renderFeature('layoutSwitcher') as
    WarDataViewTemplateResult | typeof nothing;
}
/** Packs the masonry layout in the next frame. */
function applyMasonrySchedule(host: DataViewHost): void {
  if (host.layout !== 'masonry') {
    host.masonryObserver?.disconnect();
    return;
  }
  if (typeof cancelAnimationFrame !== 'function') return;
  cancelAnimationFrame(host.masonryFrame);
  void host.updateComplete.then(() => {
    host.masonryFrame = requestAnimationFrame(() => void host.packMasonry());
  });
}
export { applyMasonrySchedule as scheduleMasonry };
