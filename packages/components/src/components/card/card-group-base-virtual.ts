import { cssLengthOr, virtualWindow, type VirtualRange } from './card-group.js';
import { getCardGroupHost } from './card-group-host.js';
import { html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { getCount } from './war-card-group-helpers.js';
import { CardGroupMotionBase } from './card-group-base-motion.js';

/** Holds the virtual list rendering, measuring, batch ending and slot handling of the card group. */
export class CardGroupVirtualBase extends CardGroupMotionBase {
  protected renderVirtual() {
    const items = getCardGroupHost(this).itemList();
    const height = cssLengthOr(this.virtualHeight, '480px');
    const viewport = this.viewportPx || parseFloat(height) || 480;
    const cols = getCardGroupHost(this).effectiveColumns;
    const rows = Math.ceil(items.length / cols);
    const range = virtualWindow({
      count: rows,
      estimate: getCardGroupHost(this).estimate(),
      sizes: this.sizes,
      scrollTop: this.scrollOffset,
      viewport,
      overscan: Math.min(50, getCount(this.overscan, 3)),
    });
    this.range = range;
    return this.computeFirst(range, cols, items, height);
  }

  /** Computes first for renderVirtual. */
  private computeFirst(range: VirtualRange, cols: number, items: unknown[], height: string) {
    for (const key of [...this.cache.keys()])
      if (key < range.start * cols || key >= range.end * cols)
        this.cache.delete(key);
    const first = range.start * cols;
    const indexes = Array.from(
      { length: Math.min(items.length, range.end * cols) - first },
      (_, i) => first + i
    );
    return html`<div
      part="viewport"
      class="viewport"
      role="list"
      tabindex="0"
      aria-label=${this.label || nothing}
      style=${`max-height:${height};overflow:auto`}
      @scroll=${this.onScroll}
    >
      <div part="spacer" style=${`position:relative;height:${range.total}px`}>
        <div
          part="window"
          style=${`position:absolute;inset-inline:0;top:0;transform:translateY(${range.offset}px)${cols > 1
        ? `;display:grid;grid-template-columns:repeat(${cols},minmax(0,1fr));column-gap:var(--_gap)`
        : ''}`}
        >
          ${repeat(
          indexes,
          (index) => index,
          (index) => html`<div
                role="listitem"
                part="item"
                data-index=${index}
                aria-posinset=${index + 1}
                aria-setsize=${items.length}
                style="padding-block-end:var(--_gap)"
              >
                ${this.itemContent(index, items[index])}
              </div>`
        )}
        </div>
      </div>
    </div>`;
  }

  protected itemContent(index: number, item: unknown): unknown {
    if (!this.cache.has(index))
      this.cache.set(index, this.renderItemSafe(item, index));
    return this.cache.get(index);
  }

  protected renderItemSafe(item: unknown, index: number): unknown {
    if (typeof this.renderItem !== 'function') return String(item);
    return this.renderItem(item, index);
  }

  protected readonly onScroll = (event: Event): void => {
    this.scrollOffset = (event.currentTarget as HTMLElement).scrollTop;
  };

  /** Measures rendered items; real heights replace the estimates and the window is recomputed. */
  protected measure(): void {
    let isChanged = false;
    const cols = getCardGroupHost(this).effectiveColumns;
    if (cols !== this.lastColumns) {
      this.lastColumns = cols;
      this.sizes.clear();
    }
    const rowHeights = new Map<number, number>();
    for (const element of this.renderRoot.querySelectorAll<HTMLElement>(
      '[data-index]',
    )) {
      const row = Math.floor(Number(element.dataset['index']) / cols);
      rowHeights.set(
        row,
        Math.max(rowHeights.get(row) ?? 0, element.offsetHeight),
      );
    }
    for (const [row, height] of rowHeights)
      if (height > 0 && Math.abs((this.sizes.get(row) ?? -1) - height) >= 1) {
        this.sizes.set(row, height);
        isChanged = true;
      }
    const viewport =
      this.renderRoot.querySelector<HTMLElement>('[part~="viewport"]');
    if (
      viewport &&
      viewport.clientHeight > 0 &&
      viewport.clientHeight !== this.viewportPx
    ) {
      this.viewportPx = viewport.clientHeight;
      isChanged = true;
    }
    if (viewport && !this.resizer && typeof ResizeObserver === 'function') {
      this.resizer = new ResizeObserver(() => {
        this.viewportPx = viewport.clientHeight;
        this.requestUpdate();
      });
      this.resizer.observe(viewport);
    }
    if (isChanged) this.requestUpdate();
  }

  // Layout pass

  protected endBatch(): void {
    if (!this.gate.end()) return;
    this.force = true;
    this.requestUpdate();
  }

  protected readonly onSlot = (): void => {
    const cards = getCardGroupHost(this).cards();
    if (
      cards.length === this.lastCards.length &&
      cards.every((card, index) => card === this.lastCards[index])
    )
      return;
    this.force = true;
    this.requestUpdate();
  };
}
