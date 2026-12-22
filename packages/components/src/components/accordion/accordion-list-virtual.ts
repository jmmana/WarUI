import { WarAccordionLookup } from './accordion-list-lookup.js';
import { WarAccordionItem } from './war-accordion-item.js';
import type { WarAccordionAlignment } from './accordion-list-types.js';

/** Virtual list window, offsets and scrolling. */
export abstract class WarAccordionVirtual extends WarAccordionLookup {
  protected abstract applyOpenedScroll(
    item: WarAccordionItem,
    force?: boolean,
  ): Promise<number>;
  #virtualTop = 0;
  #getOffset(index: number): number {
    const base = Math.max(1, this.estimatedItemHeight || this.itemHeight);
    let offset = index * base;
    for (const [key, height] of this.measuredHeights) {
      const position = this.indices.get(key);
      if (position !== undefined && position < index) offset += height - base;
    }
    return offset;
  }
  #getIndexAt(offset: number): number {
    let low = 0,
      high = this.items?.length ?? 0;
    while (low < high) {
      const mid = Math.ceil((low + high) / 2);
      if (this.#getOffset(mid) <= offset) low = mid;
      else high = mid - 1;
    }
    return low;
  }
  /** Align a logical item, with two measurement correction frames. */
  scrollToItem(
    target: number | string,
    align: WarAccordionAlignment = 'start',
  ): void {
    if (typeof target === 'string') {
      const item = this.getItems().find(
        (candidate) => candidate.value === target,
      );
      if (item) void this.applyOpenedScroll(item, true);
      return;
    }
    const index = target;
    if (!this.items?.[index]) return;
    const place = () => {
      const viewport =
        this.renderRoot.querySelector<HTMLElement>('.virtual-viewport');
      const height = this.#getOffset(index + 1) - this.#getOffset(index);
      const shift =
        align === 'center'
          ? (this.viewportHeight - height) / 2
          : align === 'end'
            ? this.viewportHeight - height
            : 0;
      this.#virtualTop = Math.max(0, this.#getOffset(index) - shift);
      if (viewport) viewport.scrollTop = this.#virtualTop;
      this.requestUpdate();
    };
    place();
    requestAnimationFrame(() => {
      place();
      requestAnimationFrame(place);
    });
  }
  protected handleVirtualScroll = (event: Event): void => {
    this.#virtualTop = (event.currentTarget as HTMLElement).scrollTop;
    if (this.virtualFrame) return;
    this.virtualFrame = requestAnimationFrame(() => {
      this.virtualFrame = 0;
      this.requestUpdate();
      this.emit('range-change', this.#getVirtualRange());
    });
  };
  #getVirtualRange(): { start: number; end: number } {
    const count = this.items?.length ?? 0;
    return {
      start: Math.max(0, this.#getIndexAt(this.#virtualTop) - this.overscan),
      end: Math.min(
        count,
        this.#getIndexAt(this.#virtualTop + this.viewportHeight) +
          this.overscan +
          1,
      ),
    };
  }
  protected measureVirtualRows(): void {
    this.virtualObserver?.disconnect();
    if (
      !this.virtualize ||
      !this.estimatedItemHeight ||
      typeof ResizeObserver === 'undefined'
    )
      return;
    this.virtualObserver = new ResizeObserver((entries) => {
      const anchor = this.#getIndexAt(this.#virtualTop);
      const before = this.#getOffset(anchor);
      let isChanged = false;
      for (const entry of entries) {
        const item = entry.target as WarAccordionItem;
        const height =
          entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height;
        if (height > 0 && this.measuredHeights.get(item.value) !== height) {
          this.measuredHeights.set(item.value, height);
          isChanged = true;
        }
      }
      if (!isChanged) return;
      if (this.scrollAnchoring) {
        this.#virtualTop += this.#getOffset(anchor) - before;
        const viewport =
          this.renderRoot.querySelector<HTMLElement>('.virtual-viewport');
        if (viewport) viewport.scrollTop = this.#virtualTop;
      }
      this.requestUpdate();
    });
    this.getItems().forEach((item) => this.virtualObserver!.observe(item));
  }
  /** The entry indexes to render: all, or the virtual window. */
  protected getRenderIndices(total: number): number[] {
    const range = this.#getVirtualRange();
    const indices = this.virtualize
      ? Array.from(
          { length: range.end - range.start },
          (_, i) => i + range.start,
        )
      : Array.from({ length: total }, (_, i) => i);
    if (
      this.virtualize &&
      this.focusedIndex >= 0 &&
      this.focusedIndex < total &&
      !indices.includes(this.focusedIndex)
    )
      indices.push(this.focusedIndex);
    return indices;
  }
  /** Position rules of the virtual rows. */
  protected getVirtualRules(
    data: ReadonlyArray<{ index: number }>,
    total: number,
  ): string {
    return this.virtualize
      ? `.virtual-viewport{height:${Math.max(1, this.viewportHeight)}px;overflow:auto;position:relative}.virtual-space{height:${this.#getOffset(total)}px;position:relative}.virtual-space>war-accordion-item{position:absolute;inset-inline:0}` +
          data
            .map(
              ({ index }) =>
                `.virtual-space>[data-index="${index}"]{top:${this.#getOffset(index)}px;min-height:${Math.max(1, this.estimatedItemHeight || this.itemHeight)}px}`,
            )
            .join('')
      : '';
  }
}
