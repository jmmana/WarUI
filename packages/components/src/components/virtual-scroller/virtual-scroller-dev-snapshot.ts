import * as devKit from './virtual-scroller-dev.js';
import { html, nothing } from 'lit';
import { VirtualScrollerDevWatch } from './virtual-scroller-dev-watch.js';
import type { WarVirtualScrollerTemplateResult } from './virtual-scroller-api-types.js';
import type { WarVirtualScroller } from './war-virtual-scroller.js';

/** Debug overlay and snapshots. */
export abstract class VirtualScrollerDevSnapshot extends VirtualScrollerDevWatch {
  protected devLayoutCheck(): void {
    if (this.perfDestroyed || !this.isConnected || !this.viewportEl) return;
    const style = this.view.getComputedStyle(this);
    const hidden =
      style.display === 'none' ||
      !this.visible ||
      !!this.closest('details:not([open])');
    if (hidden) return;
    const payload = {
      path: devKit.elementPath(this),
      display: style.display,
      height: this.height,
      overflow: this.view.getComputedStyle(this.viewportEl).overflowY,
    };
    if (this.height <= 0)
      this.devWarn('ZERO_SIZE_VIEWPORT', 'the scroller has no height', payload);
    const total = this.getTotalSize();
    const unbounded =
      this.height >= total && this.totalItems > this.devSafetyCap;
    if (unbounded !== this.devUnbounded) {
      this.devUnbounded = unbounded;
      if (unbounded) {
        this.devWarn(
          'UNBOUNDED_VIEWPORT',
          `the viewport fits all ${this.totalItems} items; rendering is clamped to ${this.devSafetyCap}`,
          { ...payload, total },
        );
        this.requestUpdate();
      }
    }
  }

  protected renderOverlay(): WarVirtualScrollerTemplateResult | typeof nothing {
    if (!this.debugOverlay) return nothing;
    const range = this.rangeOf();
    return html`<div class="overlay" part="debug-overlay" aria-hidden="true">
      ${
        this.showRangeBands
          ? html`<span
                class="band"
                data-band="overscan"
                data-from=${range.start}
                data-to=${range.end}
              ></span
              ><span
                class="band"
                data-band="visible"
                data-from=${range.visibleStart}
                data-to=${range.visibleEnd}
              ></span>`
          : nothing
      }
      ${
        this.showHud
          ? html`<span class="overlay-hud" data-position=${this.hudPosition}
              >${range.start}-${range.end} ·
              ${range.visibleStart}-${range.visibleEnd}</span
            >`
          : nothing
      }
    </div>`;
  }

  /** Every cached size, as a copy. */
  getSizeCacheSnapshot(): {
    index: number;
    key: unknown;
    size: number;
    source: 'measured' | 'estimated';
    measuredAt: number | null;
  }[] {
    this.rebuild();
    const out: ReturnType<WarVirtualScroller['getSizeCacheSnapshot']> = [];
    for (let i = 0; i < this.totalItems; i++) {
      const key = this.keyOf(i);
      const known = this.measured.get(key);
      if (known === undefined && i >= 2000) break;
      out.push({
        index: i,
        key,
        size: known ?? this.estimate(),
        source: known === undefined ? 'estimated' : 'measured',
        measuredAt:
          known === undefined ? null : (this.measuredAt.get(key) ?? null),
      });
    }
    return out;
  }

  /** Forgets every measured size. */
  resetSizeCache(): void {
    this.measuredAt.clear();
    this.invalidateAll();
  }

  /** The state a bug report needs; items are left out unless asked for. */
  exportDebugSnapshot(
    options: { includeItems?: boolean } = {},
  ): devKit.WarDebugSnapshot {
    const range = this.getVisibleRange();
    return {
      snapshotVersion: 1,
      count: this.totalItems,
      itemSize: this.itemSize,
      overscan: this.overscan,
      height: this.height,
      scrollOffset: this.scrollOffset,
      orientation: this.orientation,
      range: { start: range.start, end: range.end },
      sizes: [...this.measured],
      ...(options.includeItems ? { items: [...(this.items ?? [])] } : {}),
    };
  }

  /** Rebuilds the state of a snapshot; items become plain placeholders. */
  importDebugSnapshot(data: unknown): void {
    const snapshot = devKit.readDebugSnapshot(data);
    this.itemSize = snapshot.itemSize;
    this.overscan = snapshot.overscan;
    this.height = snapshot.height;
    this.orientation = snapshot.orientation as 'vertical' | 'horizontal';
    this.items =
      snapshot.items ?? Array.from({ length: snapshot.count }, (_, i) => i);
    this.measured = new Map(snapshot.sizes);
    this.axisKey = '';
    this.requestUpdate();
    void this.updateComplete.then(() => this.setScroll(snapshot.scrollOffset));
  }
}
