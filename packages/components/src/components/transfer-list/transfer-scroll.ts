import { html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { type TransferEntry, type TransferKey } from './transfer-model.js';
import { TransferCache, transferDynamicWindow, transferWindow } from './transfer-load.js';
import { cssomStyle } from '../../base/cssom-style.js';
import { type WarTransferListTemplateResult } from './transfer-types.js';
import { getCanonKey } from './transfer-value.js';
import { getVisibleEntries } from './transfer-visible.js';
import { renderItem } from './transfer-render-item.js';
import { emitPerf } from './transfer-perf.js';
import { loadMore } from './transfer-load-actions.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Handles scroll. */
export function handleScroll(host: WarTransferListHost, side: string, ul: HTMLElement): void {
    host.scrollTopInternal.set(side, ul.scrollTop);
    if (!host.isListScrolling) {
      host.isListScrolling = true;
      host.onScrollStateChange?.(true);
    }
    clearTimeout(host.scrollTimer);
    host.scrollTimer = setTimeout(() => {
      host.isListScrolling = false;
      host.onScrollStateChange?.(false);
      host.requestUpdate();
    }, host.scrollDebounceMs);
    if (host.loadMode === 'infinite' && side === 'source') {
      const h =
        host.itemHeight === 'dynamic'
          ? host.estimatedItemHeight
          : host.itemHeight;
      const total = getVisibleEntries(host, side).length * h;
      if (ul.scrollTop + host.listHeight >= total - host.loadThreshold * h)
        void loadMore(host);
    }
    host.requestUpdate();
  }

/** Gets row height. */
export function getRowHeight(host: WarTransferListHost, e: TransferEntry): number {
    if (host.itemHeight !== 'dynamic') return host.itemHeight;
    host.heights ??= new TransferCache<number>(
      host.measurementCacheLimit,
      host.evictionPolicy,
    );
    return (
      host.heights.get(e.canon) ??
      host.getItemHeight?.(e.item) ??
      host.estimatedItemHeight
    );
  }

/** Records a measured row height (dynamic mode). */
export function measureItem(host: WarTransferListHost, key: TransferKey, height: number): void {
    host.heights ??= new TransferCache<number>(
      host.measurementCacheLimit,
      host.evictionPolicy,
    );
    if (host.heights.get(getCanonKey(host, key)) === height) return;
    host.heights.set(getCanonKey(host, key), height);
    host.onItemMeasured?.({ key, height });
    host.requestUpdate();
  }

/** Handles reset measurement cache. */
export function applyResetMeasurementCache(host: WarTransferListHost): void {
    host.heights?.clear();
    host.requestUpdate();
  }

/** Gets row window. */
export function getRowWindow(host: WarTransferListHost, side: string, list: TransferEntry[]): { start: number; end: number; before: number; after: number } {
    const top = host.scrollTopInternal.get(side) ?? 0;
    if (host.itemHeight === 'dynamic')
      return transferDynamicWindow(
        list.map((e) => getRowHeight(host, e)),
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

/** Renders rows. */
export function renderRows(host: WarTransferListHost, side: string, list: TransferEntry[]): WarTransferListTemplateResult {
    const t0 = host.perfOverlay || host.onPerfSample ? performance.now() : 0;
    let result: WarTransferListTemplateResult;
    if (host.isLoadingInternal && host.skeleton && list.length === 0) {
      const n = host.skeletonCount;
      result = html`${Array.from({ length: n }, (_, i) => html`<li class="skeleton" part="skeleton" role="presentation" aria-hidden="true">${host.renderSkeleton ? host.renderSkeleton(i) : ''}</li>`)}`;
    } else if (!host.virtualization) {
      result = html`${repeat(
        list,
        (e) => e.canon as PropertyKey,
        (e, i) => renderItem(host, side, e, i),
      )}`;
    } else {
      const w = getRowWindow(host, side, list);
      const dynamic = host.itemHeight === 'dynamic';
      const slice = list.slice(w.start, w.end);
      result = html`<li
          class="spacer"
          role="presentation"
          style=${cssomStyle({ height: `${w.before}px` })}
        ></li>
        ${repeat(
          slice,
          (e) => e.canon as PropertyKey,
          (e, i) =>
            host.isListScrolling && host.scrollingPlaceholder
              ? html`<li
                  class="item placeholder"
                  role="presentation"
                  data-index=${w.start + i}
                ></li>`
              : renderItem(host, side, e, w.start + i),
        )}
        <li
          class="spacer"
          role="presentation"
          style=${cssomStyle({ height: `${w.after}px` })}
        ></li>
        ${dynamic ? nothing : nothing}`;
    }
    if (t0) emitPerf(host, 'render', performance.now() - t0, list.length);
    return result;
  }

/** Scrolls a pane so the row at an index is mounted and aligned. */
export async function applyScrollToIndex(host: WarTransferListHost, index: number, side = 'source', align: 'start' | 'center' | 'end' = host.scrollAlign): Promise<void> {
    const list = getVisibleEntries(host, side);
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
    host.scrollTopInternal.set(side, value);
    host.requestUpdate();
    await host.updateComplete;
    const ul = host.renderRoot.querySelector<HTMLElement>(
      `[data-side="${side}"] .list`,
    );
    if (ul) ul.scrollTop = value;
  }

/** Handles scroll to key. */
export async function applyScrollToKey(host: WarTransferListHost, key: TransferKey, side = 'source', align: 'start' | 'center' | 'end' = host.scrollAlign): Promise<boolean> {
    const i = getVisibleEntries(host, side).findIndex((e) => e.canon === getCanonKey(host, key));
    if (i < 0) return false;
    await applyScrollToIndex(host, i, side, align);
    return true;
  }
