import { handleFire } from './transfer-list-events.js';
import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { handleC, handleFindSide } from './transfer-list-model.js';
import { handleVisible } from './transfer-list-visible-entries.js';
import { TransferCache, transferDynamicWindow, transferWindow } from './transfer-load.js';
import type { TransferEntry, TransferKey } from './transfer-model.js';

/** Executes scrollTo for WarTransferList. */
export async function handleScrollTo(host: TransferListHost, id: TransferKey, o: { align?: 'start' | 'center' | 'end' | 'nearest'; behavior?: 'auto' | 'smooth'; } = {},): Promise<boolean> {
  const internals = getTransferListInternals(host);
  const side = handleFindSide(host, id);
  if (!side) return false;
  const align = o.align ?? 'nearest';
  if (host.virtualization) {
    const i = handleVisible(host, side).findIndex((e) => e.canon === handleC(host, id));
    if (i < 0) return false;
    const h =
      host.itemHeight === 'dynamic'
        ? host.estimatedItemHeight
        : host.itemHeight;
    const top = internals.scrollTop.get(side) ?? 0;
    const a: 'start' | 'center' | 'end' =
      align === 'nearest' ? (i * h < top ? 'start' : 'end') : align;
    await host.scrollToIndex(i, side, a);
    return true;
  }
  await host.updateComplete;
  const idx = handleVisible(host, side).findIndex((e) => e.canon === handleC(host, id));
  const rowEl = host.renderRoot.querySelector<HTMLElement>(
    `[data-side="${side}"] .item[data-index="${idx}"]`,
  );
  rowEl?.scrollIntoView?.({
    block: align,
    behavior: host.reducedMotionActive ? 'auto' : (o.behavior ?? 'auto'),
  });
  await new Promise<void>((r) =>
    setTimeout(r, o.behavior === 'smooth' ? 30 : 0),
  );
  return Boolean(rowEl);
}

/** Executes applyScroll for WarTransferList. */
export function applyScroll(host: TransferListHost): void {
  const internals = getTransferListInternals(host);
  const sc = internals.pendingScroll;
  internals.pendingScroll = undefined;
  if (!sc || host.restoreScroll === false) return;
  const positions: Record<string, number> = {};
  for (const [id, pos] of Object.entries(sc)) {
    const ul = host.renderRoot.querySelector<HTMLElement>(
      `[data-side="${id}"] .list`,
    );
    if (!ul || !pos || typeof pos !== 'object') continue;
    const p = pos as { top?: number; key?: TransferKey };
    let top = p.top ?? 0;
    if (p.key !== undefined) {
      const at = handleVisible(host, id).findIndex(
        (e) => e.canon === handleC(host, p.key),
      );
      top = at < 0 ? 0 : at * handleSizeOf(host);
    }
    ul.scrollTop = top;
    positions[id] = top;
  }
  handleFire(host, 'scrollrestored', 'onScrollRestored', { positions });
}

/** Executes mountedCount for WarTransferList. */
export function handleMountedCount(host: TransferListHost, side = 'source'): number {
  return host.renderRoot.querySelectorAll(`[data-side="${side}"] .item`)
    .length;
}

/** Computes isScrolling for WarTransferList. */
export function isScrolling(host: TransferListHost): boolean {
  const internals = getTransferListInternals(host);
  return internals.scrolling;
}

/** Executes onScroll for WarTransferList. */
export function handleScroll(host: TransferListHost, side: string, ul: HTMLElement): void {
  const internals = getTransferListInternals(host);
  internals.scrollTop.set(side, ul.scrollTop);
  if (!internals.scrolling) {
    internals.scrolling = true;
    host.onScrollStateChange?.(true);
  }
  clearTimeout(internals.scrollTimer);
  internals.scrollTimer = setTimeout(() => {
    internals.scrolling = false;
    host.onScrollStateChange?.(false);
    host.requestUpdate();
  }, host.scrollDebounceMs);
  if (host.loadMode === 'infinite' && side === 'source') {
    const h =
      host.itemHeight === 'dynamic'
        ? host.estimatedItemHeight
        : host.itemHeight;
    const total = handleVisible(host, side).length * h;
    if (ul.scrollTop + host.listHeight >= total - host.loadThreshold * h)
      void host.loadMore();
  }
  host.requestUpdate();
}

/** Executes rowHeight for WarTransferList. */
export function handleRowHeight(host: TransferListHost, e: TransferEntry): number {
  const internals = getTransferListInternals(host);
  if (host.itemHeight !== 'dynamic') return host.itemHeight;
  internals.heights ??= new TransferCache<number>(
    host.measurementCacheLimit,
    host.evictionPolicy,
  );
  return (
    internals.heights.get(e.canon) ??
    host.getItemHeight?.(e.item) ??
    host.estimatedItemHeight
  );
}

/** Executes measureItem for WarTransferList. */
export function measureItem(host: TransferListHost, key: TransferKey, height: number): void {
  const internals = getTransferListInternals(host);
  internals.heights ??= new TransferCache<number>(
    host.measurementCacheLimit,
    host.evictionPolicy,
  );
  if (internals.heights.get(handleC(host, key)) === height) return;
  internals.heights.set(handleC(host, key), height);
  host.onItemMeasured?.({ key, height });
  host.requestUpdate();
}

/** Executes resetMeasurementCache for WarTransferList. */
export function handleResetMeasurementCache(host: TransferListHost): void {
  const internals = getTransferListInternals(host);
  internals.heights?.clear();
  host.requestUpdate();
}

/** Executes windowOf for WarTransferList. */
export function handleWindowOf(host: TransferListHost, side: string, list: TransferEntry[],): { start: number; end: number; before: number; after: number } {
  const internals = getTransferListInternals(host);
  const top = internals.scrollTop.get(side) ?? 0;
  if (host.itemHeight === 'dynamic')
    return transferDynamicWindow(
      list.map((e) => handleRowHeight(host, e)),
      host.overscan,
      top,
      host.listHeight,
    );
  return transferWindow(
    list.length,
    host.itemHeight,
    host.overscan,
    top,
    host.listHeight,
  );
}

/** Executes scrollToIndex for WarTransferList. */
export async function handleScrollToIndex(host: TransferListHost, index: number, side = 'source', align: 'start' | 'center' | 'end' = host.scrollAlign,): Promise<void> {
  const internals = getTransferListInternals(host);
  const list = handleVisible(host, side);
  const i = Math.max(0, Math.min(list.length - 1, index));
  const h =
    host.itemHeight === 'dynamic'
      ? host.estimatedItemHeight
      : host.itemHeight;
  const top =
    align === 'start'
      ? i * h
      : align === 'end'
        ? (i + 1) * h - host.listHeight
        : i * h - (host.listHeight - h) / 2;
  const max = Math.max(0, list.length * h - host.listHeight);
  const value = Math.max(0, Math.min(max, top));
  internals.scrollTop.set(side, value);
  host.requestUpdate();
  await host.updateComplete;
  const ul = host.renderRoot.querySelector<HTMLElement>(
    `[data-side="${side}"] .list`,
  );
  if (ul) ul.scrollTop = value;
}

/** Executes scrollToKey for WarTransferList. */
export async function handleScrollToKey(host: TransferListHost, key: TransferKey, side = 'source', align: 'start' | 'center' | 'end' = host.scrollAlign,): Promise<boolean> {
  const i = handleVisible(host, side).findIndex((e) => e.canon === handleC(host, key));
  if (i < 0) return false;
  await host.scrollToIndex(i, side, align);
  return true;
}

/** Executes sizeOf for WarTransferList. */
export function handleSizeOf(host: TransferListHost): number {
  return typeof host.itemHeight === 'number' ? host.itemHeight : 36;
}
