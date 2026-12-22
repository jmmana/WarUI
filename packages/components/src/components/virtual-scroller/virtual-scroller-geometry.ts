import { virtualScrollerLanguageIsRtl } from './virtual-scroller-a11y.js';
import { virtualScrollerBreakpoint, virtualScrollerColumns } from './virtual-scroller-model.js';
import { VirtualScrollerSourceApi } from './virtual-scroller-source-api.js';
import type { WarVirtualScrollerRange } from './virtual-scroller-api-types.js';

/** Viewport sizes, direction and item keys. */
export abstract class VirtualScrollerGeometry extends VirtualScrollerSourceApi {
  protected static detected: 'negative' | 'reverse' | 'default' | undefined;

  protected static detectModel(): 'negative' | 'reverse' | 'default' {
    try {
      const box = document.createElement('div');
      box.setAttribute('dir', 'rtl');
      const inner = document.createElement('div');
      for (const [name, value] of [
        ['position', 'fixed'],
        ['inline-size', '4px'],
        ['block-size', '1px'],
        ['overflow', 'scroll'],
        ['visibility', 'hidden'],
      ] as const)
        box.style.setProperty(name, value);
      inner.style.setProperty('inline-size', '8px');
      inner.style.setProperty('block-size', '1px');
      box.append(inner);
      document.body.append(box);
      let model: 'negative' | 'reverse' | 'default' = 'negative';
      if (box.scrollWidth <= box.clientWidth) model = 'negative';
      else if (box.scrollLeft > 0) model = 'default';
      else {
        box.scrollLeft = 1;
        model = box.scrollLeft === 0 ? 'negative' : 'reverse';
      }
      box.remove();
      return model;
    } catch {
      return 'negative';
    }
  }

  protected get vertical(): boolean {
    return this.orientation !== 'horizontal';
  }

  protected get viewportSize(): number {
    if (this.targetKind !== 'element' && this.targetSize > 0)
      return this.targetSize;
    return this.vertical ? this.height : this.width || 400;
  }

  protected get padStart(): number {
    return (this.paddingStart ?? this.padding) + this.headerSize;
  }

  protected get padEnd(): number {
    return (this.paddingEnd ?? this.padding) + this.footerSize;
  }

  protected get viewportEl(): HTMLElement | null {
    return this.renderRoot?.querySelector<HTMLElement>('.viewport') ?? null;
  }

  protected crossExtent(): number {
    return this.vertical
      ? this.width || this.viewportEl?.clientWidth || 400
      : this.height || 400;
  }

  /** The number of columns in use. */
  get laneCount(): number {
    const extent = this.crossExtent();
    if (this.minItemWidth > 0)
      return virtualScrollerColumns(extent, this.gap, this.minItemWidth);
    if (this.breakpoints)
      return virtualScrollerBreakpoint(extent, this.breakpoints, this.columns);
    return Math.max(1, Math.trunc(this.columns));
  }

  /** Whether the list reads right to left. */
  get rtl(): boolean {
    if (this.stressMode === 'expand+rtl') return true;
    if (this.writingMode === 'vertical-rl' && this.scrollAxis === 'block')
      return true;
    const marked = this.closest('[dir]')?.getAttribute('dir');
    if (marked === 'rtl' || marked === 'ltr') return marked === 'rtl';
    if (this.locale && virtualScrollerLanguageIsRtl(this.locale)) return true;
    return getComputedStyle(this).direction === 'rtl';
  }

  /** The direction the list uses: its own `dir`, the page's or the locale's. */
  get resolvedDir(): 'ltr' | 'rtl' {
    return this.rtl ? 'rtl' : 'ltr';
  }

  protected rawModel(): 'negative' | 'reverse' | 'default' {
    if (this.scrollModel !== 'auto') return this.scrollModel;
    return (VirtualScrollerGeometry.detected ??= VirtualScrollerGeometry.detectModel());
  }

  /** From the raw scrollLeft to a distance from the inline-start edge. */
  protected fromRaw(raw: number): number {
    if (!this.rtl) return raw;
    const max = Math.max(0, this.getTotalSize() - this.viewportSize);
    const model = this.rawModel();
    return model === 'negative' ? -raw : model === 'reverse' ? raw : max - raw;
  }

  /** From a distance from the inline-start edge to the raw scrollLeft. */
  protected toRaw(logical: number): number {
    if (!this.rtl) return logical;
    const max = Math.max(0, this.getTotalSize() - this.viewportSize);
    const model = this.rawModel();
    return model === 'negative'
      ? -logical
      : model === 'reverse'
        ? logical
        : max - logical;
  }

  /** The largest logical scroll offset. */
  getMaxScrollOffset(): number {
    this.rebuild();
    return Math.max(0, this.getTotalSize() - this.viewportSize);
  }

  /** Which logical sides the scrollbar takes space on, and how much. */
  getViewportInsets(): {
    start: number;
    end: number;
    top: number;
    bottom: number;
  } {
    const el = this.viewportEl;
    const bar = el ? Math.max(0, el.offsetWidth - el.clientWidth) : 0;
    const low = el ? Math.max(0, el.offsetHeight - el.clientHeight) : 0;
    const side = this.vertical ? (this.rtl ? 'start' : 'end') : 'bottom';
    return {
      start: side === 'start' ? bar : 0,
      end: side === 'end' ? bar : 0,
      top: 0,
      bottom: side === 'bottom' ? low : 0,
    };
  }

  /** A position that is the same in any direction, locale or browser. */
  getSnapshot(): { version: 2; index: number; offset: number; key: unknown } {
    this.rebuild();
    const index = this.rangeOf().visibleStart;
    return {
      version: 2,
      index,
      offset: this.scrollOffset - this.offsetOf(index),
      key: this.keyOf(index),
    };
  }

  /** Puts a snapshot back; the achieved accuracy is sent with `war-restored`. */
  restoreSnapshot(snapshot: {
    version: number;
    index: number;
    offset: number;
    key?: unknown;
  }): { accuracy: 'exact' | 'item' | 'rejected' } {
    if (!snapshot || snapshot.version !== 2) {
      this.send('restored', { accuracy: 'rejected' });
      return { accuracy: 'rejected' };
    }
    this.rebuild();
    let at = this.getItemKey ? this.getIndexForKey(snapshot.key) : -1;
    const moved = at >= 0 && at !== snapshot.index;
    if (at < 0) at = Math.min(snapshot.index, Math.max(0, this.totalItems - 1));
    this.setScroll(this.offsetOf(at) + snapshot.offset);
    const accuracy = moved ? 'item' : 'exact';
    this.send('restored', { accuracy });
    return { accuracy };
  }

  protected keyOf(index: number): unknown {
    if (this.rows) return this.rows[index]?.key ?? index;
    return this.getItemKey && this.items && index < this.items.length
      ? this.getItemKey(this.items[index], index)
      : index + this.firstItemIndex;
  }

  protected slotOf(index: number): number {
    const row = this.rows?.[index];
    if (row?.kind === 'header')
      return (this.groupHeaderSize || this.itemSize) + this.gap;
    if (row?.kind === 'footer')
      return (this.groupFooterSize || this.itemSize) + this.gap;
    const sizes = this.itemSizes;
    const size = !sizes
      ? this.itemSize
      : typeof sizes === 'function'
        ? sizes(index)
        : (sizes[index] ?? this.itemSize);
    return Math.max(1, size) + this.gap;
  }

  protected estimate(): number {
    return (
      (this.itemSizes
        ? (this.estimatedItemSize ?? this.itemSize)
        : this.itemSize) + this.gap
    );
  }

  abstract getTotalSize(): number;
  protected abstract rebuild(): void;
  protected abstract rangeOf(): WarVirtualScrollerRange;
  abstract offsetOf(index: number): number;
  abstract getIndexForKey(key: unknown): number;
  protected abstract setScroll(offset: number): void;
}
