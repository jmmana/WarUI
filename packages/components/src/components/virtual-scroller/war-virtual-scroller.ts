import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import { virtualScrollerStyles } from './virtual-scroller-styles.js';
import {
  virtualScrollerAxis,
  virtualScrollerTarget,
  VirtualScrollerPrefixAxis,
  type VirtualScrollerAxis,
  type WarVirtualScrollerAlign,
  type WarVirtualScrollerCache,
} from './virtual-scroller-model.js';

/** The mounted and visible index ranges, end exclusive. */
export interface WarVirtualScrollerRange {
  start: number;
  end: number;
  visibleStart: number;
  visibleEnd: number;
}

/** A saved scroll position that survives remounts and data changes. */
export interface WarVirtualScrollerState {
  offset: number;
  index: number;
  key: unknown;
  within: number;
}

export type WarVirtualScrollerSizes = number[] | ((index: number) => number);

let nextId = 0;

/**
 * Renders only the items of a long list that are in view.
 *
 * @tag war-virtual-scroller
 * @fires war-rangechange - The mounted range changed.
 * @fires war-scroll - The list scrolled.
 * @fires war-measure - An item size was measured.
 * @slot - Not used; items come from `items` and `renderItem`.
 * @csspart viewport - The scrolling box.
 * @csspart sizer - The box that holds the full scroll size.
 * @csspart item - One mounted item.
 * @csspart debug - The debug overlay.
 */
export class WarVirtualScroller extends WarKitElement {
  static readonly suffix = 'virtual-scroller';

  static override styles = [
    WarKitElement.styles as never,
    virtualScrollerStyles,
  ];

  static override properties = {
    ...WarKitElement.properties,
    items: { attribute: false },
    itemCount: { type: Number, attribute: 'item-count' },
    itemSize: { type: Number, attribute: 'item-size' },
    estimatedItemSize: { type: Number, attribute: 'estimated-item-size' },
    itemSizes: { attribute: false },
    overscan: { type: Number },
    orientation: { reflect: true },
    height: { type: Number },
    width: { type: Number },
    padding: { type: Number },
    paddingStart: { type: Number, attribute: 'padding-start' },
    paddingEnd: { type: Number, attribute: 'padding-end' },
    gap: { type: Number },
    cache: {},
    measureItems: { type: Boolean, attribute: 'measure-items' },
    recycle: { type: Boolean },
    getItemKey: { attribute: false },
    renderItem: { attribute: false },
    renderPlaceholder: { attribute: false },
    scrollParent: { attribute: 'scroll-parent' },
    maxScrollSize: { type: Number, attribute: 'max-scroll-size' },
    velocityOverscan: { type: Boolean, attribute: 'velocity-overscan' },
    fastScrollThreshold: { type: Number, attribute: 'fast-scroll-threshold' },
    placeholders: { type: Boolean },
    itemRole: { attribute: 'item-role' },
    role: { reflect: true },
    debug: { type: Boolean, reflect: true },
    activeIndex: { type: Number, attribute: 'active-index' },
    keepMounted: { attribute: false },
    anchorStrategy: { attribute: 'anchor-strategy' },
    scrolling: { type: Boolean, reflect: true },
  };

  declare items: unknown[] | null;
  declare itemCount: number | null;
  declare itemSize: number;
  declare estimatedItemSize: number | null;
  declare itemSizes: WarVirtualScrollerSizes | null;
  declare overscan: number;
  declare orientation: 'vertical' | 'horizontal';
  declare height: number;
  declare width: number;
  declare padding: number;
  declare paddingStart: number | null;
  declare paddingEnd: number | null;
  declare gap: number;
  declare cache: WarVirtualScrollerCache;
  declare measureItems: boolean;
  declare recycle: boolean;
  declare getItemKey: ((item: unknown, index: number) => unknown) | null;
  declare renderItem:
    ((item: unknown, index: number) => TemplateResult | string) | null;
  declare renderPlaceholder:
    ((index: number) => TemplateResult | string) | null;
  declare scrollParent: string;
  declare maxScrollSize: number;
  declare velocityOverscan: boolean;
  declare fastScrollThreshold: number;
  declare placeholders: boolean;
  declare itemRole: string;
  declare role: string;
  declare debug: boolean;
  declare activeIndex: number;
  declare keepMounted: ((index: number) => boolean) | null;
  declare anchorStrategy: 'first' | 'focused';
  declare scrolling: boolean;

  private readonly uid = `war-vs-${nextId++}`;
  private axis: VirtualScrollerAxis | null = null;
  private axisKey = '';
  private scrollOffset = 0;
  private lastScroll = 0;
  private lastTime = 0;
  private boost = 1;
  private settleTimer: ReturnType<typeof setTimeout> | undefined;
  private measured = new Map<unknown, number>();
  private observer: ResizeObserver | null = null;
  private keysByIndex: unknown[] = [];
  private anchor: { key: unknown; within: number } | null = null;
  private lastRange = '';
  private created = 0;
  private recycled = 0;
  private slots = new Map<number, number>();
  private pendingScroll: number | null = null;
  private focusIndex = -1;
  private updates = 0;
  private lastInvalidate = -1;
  private warned = new Set<string>();

  constructor() {
    super();
    this.items = null;
    this.itemCount = null;
    this.itemSize = 32;
    this.estimatedItemSize = null;
    this.itemSizes = null;
    this.overscan = 3;
    this.orientation = 'vertical';
    this.height = 400;
    this.width = 400;
    this.padding = 0;
    this.paddingStart = null;
    this.paddingEnd = null;
    this.gap = 0;
    this.cache = 'fenwick';
    this.measureItems = false;
    this.recycle = false;
    this.getItemKey = null;
    this.renderItem = null;
    this.renderPlaceholder = null;
    this.scrollParent = 'self';
    this.maxScrollSize = 16_000_000;
    this.velocityOverscan = false;
    this.fastScrollThreshold = 2;
    this.placeholders = false;
    this.itemRole = 'listitem';
    this.role = 'list';
    this.debug = false;
    this.activeIndex = -1;
    this.keepMounted = null;
    this.anchorStrategy = 'first';
    this.scrolling = false;
  }

  /** The number of items in the list. */
  get totalItems(): number {
    return Math.max(0, this.itemCount ?? this.items?.length ?? 0);
  }

  private get vertical(): boolean {
    return this.orientation !== 'horizontal';
  }

  private get viewportSize(): number {
    return this.vertical ? this.height : this.width;
  }

  private get padStart(): number {
    return this.paddingStart ?? this.padding;
  }

  private get padEnd(): number {
    return this.paddingEnd ?? this.padding;
  }

  private get viewportEl(): HTMLElement | null {
    return this.renderRoot?.querySelector<HTMLElement>('.viewport') ?? null;
  }

  private keyOf(index: number): unknown {
    return this.getItemKey && this.items && index < this.items.length
      ? this.getItemKey(this.items[index], index)
      : index;
  }

  private slotOf(index: number): number {
    const sizes = this.itemSizes;
    const size = !sizes
      ? this.itemSize
      : typeof sizes === 'function'
        ? sizes(index)
        : (sizes[index] ?? this.itemSize);
    return Math.max(1, size) + this.gap;
  }

  private estimate(): number {
    return (
      (this.itemSizes
        ? (this.estimatedItemSize ?? this.itemSize)
        : this.itemSize) + this.gap
    );
  }

  /** Rebuilds the position cache when its inputs change. */
  private rebuild(): void {
    const sizes = this.itemSizes;
    const identity =
      typeof sizes === 'function' ? 'fn' : sizes ? sizes.length : 0;
    const key = [
      this.totalItems,
      this.estimate(),
      this.cache,
      this.maxScrollSize,
      identity,
      this.gap,
    ].join('|');
    const sizesChanged =
      this.sizesRef !== sizes || this.keyFnRef !== this.getItemKey;
    const itemsChanged = this.itemsRef !== this.items;
    if (this.axis && key === this.axisKey && !sizesChanged && !itemsChanged)
      return;
    const old = this.axis;
    if (old && itemsChanged && this.getItemKey && this.keysByIndex.length) {
      const first = this.rangeOf().visibleStart;
      const anchorKey = this.keysByIndex[first];
      if (anchorKey !== undefined)
        this.anchor = {
          key: anchorKey,
          within: this.scrollOffset - this.padStart - old.offset(first),
        };
    }
    this.sizesRef = sizes;
    this.keyFnRef = this.getItemKey;
    this.itemsRef = this.items;
    this.axisKey = key;
    const count = this.totalItems;
    const axis = virtualScrollerAxis(
      this.cache,
      count,
      this.estimate(),
      0,
      this.maxScrollSize,
    );
    this.axis = axis;
    if (this.getItemKey && this.items) {
      this.keysByIndex = this.items.map((item, i) => this.getItemKey!(item, i));
      if (new Set(this.keysByIndex).size !== this.keysByIndex.length)
        this.warn('duplicate-key', 'duplicate item keys');
    } else {
      this.keysByIndex = [];
    }
    const estimate = this.estimate();
    for (let i = 0; i < count; i++) {
      const known = this.measured.get(this.keyOf(i));
      const slot = known ?? (sizes ? this.slotOf(i) : estimate);
      if (slot !== estimate) axis.measure(i, slot, 0, 1);
    }
    if (this.anchor) {
      const index = this.keysByIndex.indexOf(this.anchor.key);
      if (index >= 0)
        this.pendingScroll =
          this.padStart + axis.offset(index) + this.anchor.within;
      this.anchor = null;
    }
  }

  private sizesRef: WarVirtualScrollerSizes | null = null;
  private keyFnRef: unknown = null;
  private itemsRef: unknown[] | null = null;

  /** The mounted range and the visible range of the current scroll position. */
  private rangeOf(): WarVirtualScrollerRange {
    const axis = this.axis;
    if (!axis || !this.totalItems)
      return { start: 0, end: 0, visibleStart: 0, visibleEnd: 0 };
    const viewport = this.viewportSize;
    const scroll = Math.max(0, this.scrollOffset - this.padStart);
    const { visible } = axis.visibleRange(scroll, viewport);
    const extra = Math.ceil(Math.max(0, this.overscan) * this.boost);
    return {
      start: Math.max(0, visible.start - extra),
      end: Math.min(this.totalItems, visible.end + extra),
      visibleStart: visible.start,
      visibleEnd: visible.end,
    };
  }

  /** The mounted and visible ranges. */
  getVisibleRange(): WarVirtualScrollerRange {
    this.rebuild();
    return this.rangeOf();
  }

  /** The full scrollable size of the list, in pixels. */
  getTotalSize(): number {
    this.rebuild();
    const axis = this.axis;
    if (!axis) return 0;
    const gaps = this.totalItems ? this.gap : 0;
    return (
      axis.scrollSize(this.viewportSize) - gaps + this.padStart + this.padEnd
    );
  }

  /** The start of an item along the scroll axis. */
  offsetOf(index: number): number {
    this.rebuild();
    return this.padStart + (this.axis?.offset(index) ?? 0);
  }

  /** The size of an item along the scroll axis, without the gap. */
  sizeOf(index: number): number {
    this.rebuild();
    const axis = this.axis;
    return axis ? axis.offset(index + 1) - axis.offset(index) - this.gap : 0;
  }

  /** Offsets of the items from `from` up to `to`, from the position cache. */
  getPrefixSums(from = 0, to = this.totalItems): number[] {
    this.rebuild();
    const result: number[] = [];
    for (let i = Math.max(0, from); i <= Math.min(this.totalItems, to); i++)
      result.push(this.axis?.offset(i) ?? 0);
    return result;
  }

  /** Counts that show how much work the scroller has done. */
  getStats(): {
    mounted: number;
    total: number;
    created: number;
    recycled: number;
    measured: number;
  } {
    const range = this.getVisibleRange();
    return {
      mounted: range.end - range.start,
      total: this.getTotalSize(),
      created: this.created,
      recycled: this.recycled,
      measured: this.measured.size,
    };
  }

  /** Records the real size of an item and keeps the visible items in place. */
  measure(index: number, size: number): void {
    this.rebuild();
    const axis = this.axis;
    if (!axis || index < 0 || index >= this.totalItems || !(size > 0)) return;
    const slot = size + this.gap;
    const key = this.keyOf(index);
    if (this.measured.get(key) === slot) return;
    const range = this.rangeOf();
    const focused =
      this.anchorStrategy === 'focused' &&
      this.focusIndex >= range.visibleStart &&
      this.focusIndex < range.visibleEnd;
    const first = focused ? this.focusIndex : range.visibleStart;
    const before = axis.offset(first);
    this.measured.set(key, slot);
    this.updates++;
    this.lastInvalidate = index;
    axis.measure(index, slot, this.scrollOffset, this.viewportSize);
    if (index < first) {
      const delta = axis.offset(first) - before;
      if (delta) {
        this.setScroll(this.scrollOffset + delta);
        this.send('anchoradjust', { delta });
      }
    }
    this.send('measure', { index, size });
    this.requestUpdate();
  }

  /** Forgets measured sizes so items are measured again. */
  invalidate(index?: number): void {
    if (index === undefined) this.measured.clear();
    else this.measured.delete(this.keyOf(index));
    this.axisKey = '';
    this.requestUpdate();
  }

  private setScroll(offset: number): void {
    const el = this.viewportEl;
    const max = Math.max(0, this.getTotalSize() - this.viewportSize);
    const value = Math.max(0, Math.min(max, offset));
    this.scrollOffset = value;
    if (this.scrollParent === 'window') window.scrollTo?.(0, value);
    else if (el) {
      if (this.vertical) el.scrollTop = value;
      else el.scrollLeft = value;
    }
    this.requestUpdate();
  }

  /** The item that covers a scroll offset. */
  findIndexAtOffset(offset: number): number {
    this.rebuild();
    if (!this.totalItems) return -1;
    const at = Math.max(0, offset - this.padStart);
    return this.axis?.visibleRange(at, 1).visible.start ?? 0;
  }

  /** Read-only facts about the position cache. */
  getCacheStats(): {
    strategy: WarVirtualScrollerCache;
    validUpTo: number;
    recomputeCount: number;
    lastInvalidateIndex: number;
    updates: number;
  } {
    this.rebuild();
    const axis = this.axis;
    const prefix = axis instanceof VirtualScrollerPrefixAxis ? axis : null;
    return {
      strategy: this.cache,
      validUpTo: prefix ? prefix.validUpTo : this.totalItems,
      recomputeCount: prefix ? prefix.recomputeCount : 0,
      lastInvalidateIndex: prefix
        ? prefix.lastInvalidateIndex
        : this.lastInvalidate,
      updates: this.updates,
    };
  }

  /** Everything the debug overlay shows, as plain data. */
  getDebugSnapshot(): Record<string, unknown> {
    return {
      range: this.getVisibleRange(),
      stats: this.getStats(),
      cache: this.getCacheStats(),
      scroll: this.scrollOffset,
      total: this.getTotalSize(),
    };
  }

  private warn(code: string, message: string): void {
    if (this.warned.has(code)) return;
    this.warned.add(code);
    this.send('warning', { code, message });
    console.warn(`war-virtual-scroller: ${message}`);
  }

  private logicalOffset(): number {
    const axis = this.axis;
    const scroll = Math.max(0, this.scrollOffset - this.padStart);
    return (
      this.padStart +
      (axis ? axis.toLogical(scroll, this.viewportSize) : scroll)
    );
  }

  private toPhysicalOffset(logical: number): number {
    const axis = this.axis;
    const at = Math.max(0, logical - this.padStart);
    return this.padStart + (axis ? axis.toPhysical(at, this.viewportSize) : at);
  }

  /** Scrolls so that an item is in view. */
  scrollToIndex(index: number, align: WarVirtualScrollerAlign = 'start'): void {
    this.rebuild();
    if (!this.totalItems) return;
    const i = Math.max(0, Math.min(this.totalItems - 1, Math.trunc(index)));
    if (i !== Math.trunc(index))
      this.warn(
        'index-range',
        `index ${index} is out of range and was clamped`,
      );
    const start = this.offsetOf(i);
    const target = virtualScrollerTarget(
      start,
      this.sizeOf(i),
      this.viewportSize,
      this.logicalOffset(),
      align,
    );
    this.setScroll(this.toPhysicalOffset(target));
    this.send('scrollcomplete', { index: i, cancelled: false });
  }

  /** Scrolls to an offset in pixels. */
  scrollToOffset(offset: number): void {
    this.rebuild();
    this.setScroll(this.toPhysicalOffset(offset));
  }

  /** The current scroll offset in pixels. */
  get scrollPosition(): number {
    return this.scrollOffset;
  }

  /** A position that can be restored after a remount or data change. */
  getScrollState(): WarVirtualScrollerState {
    this.rebuild();
    const index = this.rangeOf().visibleStart;
    return {
      offset: this.scrollOffset,
      index,
      key: this.keyOf(index),
      within: this.scrollOffset - this.offsetOf(index),
    };
  }

  /** Goes back to a saved position, finding the item by key when it moved. */
  restoreScrollState(state: WarVirtualScrollerState): void {
    this.rebuild();
    let index = state.index;
    if (this.getItemKey && this.items) {
      const found = this.keysByIndex.indexOf(state.key);
      index = found >= 0 ? found : state.index;
    }
    this.setScroll(
      this.offsetOf(Math.min(index, Math.max(0, this.totalItems - 1))) +
        state.within,
    );
  }

  override asText(): string[] {
    return [`${this.label || 'List'}: ${this.totalItems} items`];
  }

  /** Whether the list is scrolling fast enough to show placeholders. */
  get isScrolling(): boolean {
    return this.scrolling;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.scrollParent === 'window')
      window.addEventListener('scroll', this.onWindowScroll, { passive: true });
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener('scroll', this.onWindowScroll);
    clearTimeout(this.settleTimer);
    this.observer?.disconnect();
    this.observer = null;
  }

  private readonly onWindowScroll = (): void => {
    const top = this.getBoundingClientRect();
    this.track(this.vertical ? -top.top : -top.left);
  };

  private readonly onScroll = (event: Event): void => {
    const el = event.currentTarget as HTMLElement;
    this.track(this.vertical ? el.scrollTop : el.scrollLeft);
  };

  private track(offset: number): void {
    const now = this.clock ? this.clock() : Date.now();
    const elapsed = Math.max(1, now - this.lastTime);
    const speed = Math.abs(offset - this.lastScroll) / elapsed;
    this.lastScroll = offset;
    this.lastTime = now;
    this.scrollOffset = offset;
    if (this.velocityOverscan && speed > this.fastScrollThreshold) {
      this.boost = Math.min(4, 1 + speed / this.fastScrollThreshold);
      this.scrolling = true;
      clearTimeout(this.settleTimer);
      this.settleTimer = setTimeout(() => {
        this.boost = 1;
        this.scrolling = false;
      }, 120);
    }
    this.send('scroll', { offset });
    this.requestUpdate();
  }

  private readonly onFocusIn = (event: FocusEvent): void => {
    const item = (event.target as HTMLElement).closest<HTMLElement>('.item');
    this.focusIndex = item ? Number(item.dataset.index) : -1;
  };

  private readonly onFocusOut = (): void => {
    this.focusIndex = -1;
  };

  private readonly onKey = (event: KeyboardEvent): void => {
    const last = this.totalItems - 1;
    if (last < 0) return;
    const vertical = this.vertical;
    const page = Math.max(1, Math.floor(this.viewportSize / this.itemSize) - 1);
    const here =
      this.activeIndex < 0 ? this.rangeOf().visibleStart : this.activeIndex;
    const moves: Record<string, number> = {
      [vertical ? 'ArrowDown' : 'ArrowRight']: here + 1,
      [vertical ? 'ArrowUp' : 'ArrowLeft']: here - 1,
      PageDown: here + page,
      PageUp: here - page,
      Home: 0,
      End: last,
    };
    const next = moves[event.key];
    if (next === undefined) return;
    event.preventDefault();
    this.activeIndex = Math.max(0, Math.min(last, next));
    this.scrollToIndex(this.activeIndex, 'auto');
    this.speak(
      this.messages?.position
        ? this.messages.position
            .replace('{index}', String(this.activeIndex + 1))
            .replace('{count}', String(this.totalItems))
        : `Item ${this.activeIndex + 1} of ${this.totalItems}`,
      'verbose',
    );
  };

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    this.rebuild();
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    const el = this.viewportEl;
    if (el && this.pendingScroll !== null) {
      const target = this.pendingScroll;
      this.pendingScroll = null;
      this.setScroll(target);
    }
    if (el) this.place(el);
    const range = this.rangeOf();
    const key = `${range.start}:${range.end}:${range.visibleStart}:${range.visibleEnd}`;
    if (key !== this.lastRange) {
      this.lastRange = key;
      this.send('rangechange', range);
    }
    if (this.measureItems && typeof ResizeObserver !== 'undefined')
      this.observeItems(el);
  }

  private observeItems(el: HTMLElement | null): void {
    this.observer ??= new ResizeObserver((entries) => {
      for (const entry of entries) {
        const index = Number((entry.target as HTMLElement).dataset.index);
        const box = entry.borderBoxSize?.[0];
        const size = box
          ? this.vertical
            ? box.blockSize
            : box.inlineSize
          : this.vertical
            ? entry.contentRect.height
            : entry.contentRect.width;
        this.measure(index, size);
      }
    });
    for (const node of el?.querySelectorAll<HTMLElement>('.item') ?? [])
      this.observer.observe(node);
  }

  /** Writes positions into the items without inline style attributes. */
  private place(el: HTMLElement): void {
    const axis = this.axis;
    if (!axis) return;
    const viewport = this.viewportSize;
    const scroll = Math.max(0, this.scrollOffset - this.padStart);
    const shift = scroll - axis.toLogical(scroll, viewport);
    const sizer = el.querySelector<HTMLElement>('.sizer');
    const total = this.getTotalSize();
    const axisName = this.vertical ? 'height' : 'width';
    const startName = this.vertical ? 'top' : 'left';
    el.style.setProperty(this.vertical ? 'height' : 'width', `${viewport}px`);
    if (!this.vertical) el.style.setProperty('height', 'auto');
    sizer?.style.setProperty(axisName, `${total}px`);
    for (const node of el.querySelectorAll<HTMLElement>('.item')) {
      const index = Number(node.dataset.index);
      const start = this.padStart + shift + axis.offset(index);
      node.style.setProperty(startName, `${start}px`);
      if (!this.measureItems)
        node.style.setProperty(axisName, `${this.sizeOf(index)}px`);
    }
  }

  private slotFor(index: number, range: WarVirtualScrollerRange): unknown {
    if (!this.recycle) return this.keyOf(index);
    const pool = range.end - range.start + 1;
    const slot = index % pool;
    const previous = this.slots.get(slot);
    if (previous === undefined) this.created++;
    else if (previous !== index) this.recycled++;
    this.slots.set(slot, index);
    return slot;
  }

  private defaultText(index: number): string {
    const item = this.items?.[index];
    if (item === undefined || item === null) return `Item ${index + 1}`;
    return typeof item === 'object'
      ? JSON.stringify(item)
      : `${item as string}`;
  }

  private pinned(range: WarVirtualScrollerRange): number[] {
    const result: number[] = [];
    const outside = (i: number) =>
      i >= 0 && i < this.totalItems && (i < range.start || i >= range.end);
    if (outside(this.focusIndex)) result.push(this.focusIndex);
    if (this.keepMounted)
      for (let i = 0; i < this.totalItems && result.length < 50; i++)
        if (outside(i) && i !== this.focusIndex && this.keepMounted(i))
          result.push(i);
    return result;
  }

  protected override render(): TemplateResult {
    this.rebuild();
    const range = this.rangeOf();
    const indices: number[] = [];
    for (let i = range.start; i < range.end; i++) indices.push(i);
    for (const pin of this.pinned(range)) indices.push(pin);
    const total = this.totalItems;
    if (!this.recycle) this.created = Math.max(this.created, indices.length);
    const stats = `${indices.length} mounted · ${range.visibleStart}-${range.visibleEnd} visible · ${total} total`;
    return html`<div
      class="viewport"
      part="viewport"
      tabindex="0"
      role=${this.role}
      aria-label=${this.label || nothing}
      aria-rowcount=${this.role === 'grid' ? total : nothing}
      aria-activedescendant=${
        this.activeIndex >= 0 &&
        this.activeIndex >= range.start &&
        this.activeIndex < range.end
          ? `${this.uid}-${this.activeIndex}`
          : nothing
      }
      @scroll=${this.onScroll}
      @keydown=${this.onKey}
      @focusin=${this.onFocusIn}
      @focusout=${this.onFocusOut}
    >
      ${this.debug ? html`<div class="debug" part="debug">${stats}</div>` : nothing}
      <div class="sizer" part="sizer">
        ${repeat(
          indices,
          (i) => this.slotFor(i, range),
          (i) => {
            const fast = this.placeholders && this.scrolling;
            return html`<div
              class="item"
              part="item"
              id=${`${this.uid}-${i}`}
              role=${this.itemRole}
              data-index=${i}
              aria-setsize=${total}
              aria-posinset=${i + 1}
              ?data-active=${i === this.activeIndex}
              ?data-placeholder=${fast}
            >
              ${
                fast
                  ? (this.renderPlaceholder?.(i) ?? '')
                  : this.renderItem
                    ? this.renderItem(this.items?.[i], i)
                    : this.defaultText(i)
              }
            </div>`;
          },
        )}
      </div>
    </div>`;
  }
}

defineWarElement('virtual-scroller', WarVirtualScroller);

declare global {
  interface HTMLElementTagNameMap {
    'war-virtual-scroller': WarVirtualScroller;
  }
}
