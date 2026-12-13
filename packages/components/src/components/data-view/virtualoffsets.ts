import { dataViewFeatures, registerDataViewFeatures } from './features.js';

type Key = string | number;

/** Prefix-sum (Fenwick) index: offset and index lookups are O(log n). */
export class OffsetIndex {
  private sizes: number[] = [];
  private tree: number[] = [];

  constructor(
    count: number,
    private readonly sizeOf: (index: number) => number,
  ) {
    this.reset(0, count);
  }

  get length(): number {
    return this.sizes.length;
  }

  private clamp(value: number, index: number): number {
    if (Number.isFinite(value) && value > 0) return value;
    console.warn(
      `[war-data-view] itemSize(${index}) returned ${String(value)}; clamped to 1`,
    );
    return 1;
  }

  /** Recomputes sizes from `from` onward; earlier prefix sums are untouched. */
  reset(from = 0, count = this.sizes.length): void {
    const next = this.sizes.slice(0, Math.min(from, count));
    for (let i = next.length; i < count; i++)
      next.push(this.clamp(this.sizeOf(i), i));
    this.sizes = next;
    const n = next.length;
    const tree = new Array<number>(n + 1).fill(0);
    for (let i = 1; i <= n; i++) {
      tree[i]! += next[i - 1]!;
      const parent = i + (i & -i);
      if (parent <= n) tree[parent]! += tree[i]!;
    }
    this.tree = tree;
  }

  size(index: number): number {
    return this.sizes[index] ?? 0;
  }

  /** Point update; returns the size difference. */
  setSize(index: number, size: number): number {
    const delta = size - (this.sizes[index] ?? 0);
    if (!delta || index < 0 || index >= this.sizes.length) return 0;
    this.sizes[index] = size;
    for (let i = index + 1; i < this.tree.length; i += i & -i)
      this.tree[i]! += delta;
    return delta;
  }

  /** Sum of the sizes of items 0..index-1. */
  offset(index: number): number {
    let sum = 0;
    for (let i = Math.min(index, this.sizes.length); i > 0; i -= i & -i)
      sum += this.tree[i]!;
    return sum;
  }

  total(): number {
    return this.offset(this.sizes.length);
  }

  /** Index of the item containing a pixel offset. */
  indexAt(offset: number): number {
    const n = this.sizes.length;
    if (!n) return 0;
    let position = 0;
    let remaining = Math.max(0, offset);
    let step = 1;
    while (step * 2 <= n) step *= 2;
    for (; step > 0; step >>= 1) {
      const next = position + step;
      if (next <= n && this.tree[next]! <= remaining) {
        position = next;
        remaining -= this.tree[next]!;
      }
    }
    return Math.min(position, n - 1);
  }
}

export interface WarDataViewSizedVirtualization {
  itemSize?: number | 'dynamic' | ((index: number, item: unknown) => number);
  estimatedItemSize?: number;
}

/** Builds an offset index from a size function and the item list. */
export function buildOffsetIndex(
  items: readonly unknown[],
  itemSize: (index: number, item: unknown) => number,
): OffsetIndex {
  return new OffsetIndex(items.length, (i) => itemSize(i, items[i]));
}

interface IndexHost extends HTMLElement {
  virtualization?: WarDataViewSizedVirtualization & { enabled?: boolean };
  visibleKeys(): Key[];
  getItemByKey(key: Key): unknown;
}

const indexes = new WeakMap<object, OffsetIndex>();
const measured = new WeakMap<object, Map<Key, number>>();
const measuredOf = (host: object): Map<Key, number> => {
  let map = measured.get(host);
  if (!map) measured.set(host, (map = new Map()));
  return map;
};

function indexOf(host: IndexHost): OffsetIndex {
  let index = indexes.get(host);
  const keys = host.visibleKeys();
  if (!index || index.length !== keys.length) {
    const options = host.virtualization;
    const estimate = options?.estimatedItemSize ?? 40;
    const fn = options?.itemSize;
    const cache = measuredOf(host);
    index = new OffsetIndex(keys.length, (i) =>
      cache.has(keys[i]!)
        ? cache.get(keys[i]!)!
        : typeof fn === 'function'
          ? fn(i, host.getItemByKey(keys[i]!))
          : typeof fn === 'number'
            ? fn
            : estimate,
    );
    indexes.set(host, index);
  }
  return index;
}

export const getItemOffset = (host: IndexHost, index: number): number =>
  indexOf(host).offset(index);

/** Invalidates sizes from an index onward; earlier offsets are reused. */
export function resetItemSizes(host: IndexHost, fromIndex = 0): void {
  const index = indexOf(host);
  index.reset(fromIndex, host.visibleKeys().length);
}

/** Window of rows for a scroll position using the offset index. */
export function sizedWindow(
  host: IndexHost,
  scrollTop: number,
  viewport: number,
  overscan = 5,
): { start: number; end: number; before: number; after: number } {
  const index = indexOf(host);
  const n = index.length;
  const first = index.indexAt(scrollTop);
  let last = first;
  while (last < n && index.offset(last) < scrollTop + viewport) last++;
  const start = Math.max(0, first - overscan);
  const end = Math.min(n, last + overscan);
  const before = index.offset(start);
  return { start, end, before, after: index.total() - index.offset(end) };
}

export interface WarDataViewItemMeasured {
  key: Key;
  height: number;
  previous: number;
}

interface MeasureHost extends IndexHost {
  scrollTop: number;
  emit(name: string, detail: unknown): void;
  requestUpdate(): void;
}

/**
 * Stores a measured height by item key. When the item sits above the first
 * visible row, scrollTop is corrected so visible content does not move.
 * Returns the applied scroll correction in px.
 */
export function measureItemHeight(
  host: MeasureHost,
  key: Key,
  height: number,
): number {
  const keys = host.visibleKeys();
  const position = keys.indexOf(key);
  if (position < 0 || !(height > 0)) return 0;
  const cache = measuredOf(host);
  const index = indexOf(host);
  const previous = cache.get(key) ?? index.size(position);
  if (Math.abs(previous - height) < 1 && cache.has(key)) return 0;
  const firstVisible = index.indexAt(host.scrollTop);
  cache.set(key, height);
  const delta = index.setSize(position, height);
  let correction = 0;
  if (delta && position < firstVisible) {
    correction = delta;
    host.scrollTop += delta;
  }
  host.emit('item-measured', { key, height, previous });
  host.requestUpdate();
  return correction;
}

/** Drops cached measurements (container width change, fonts loaded). */
export function remeasure(host: MeasureHost): void {
  measuredOf(host).clear();
  indexes.delete(host);
  host.requestUpdate();
}

export const measuredCount = (host: object): number => measuredOf(host).size;

export type WarDataViewScrollAlign = 'start' | 'center' | 'end' | 'auto';

export interface WarDataViewScrollToIndexOptions {
  align?: WarDataViewScrollAlign;
  behavior?: 'instant' | 'smooth';
  /** Extra px added to the aligned position. */
  offset?: number;
  /** Space covered by sticky headers, kept clear of the target. */
  padding?: number;
  /** Move focus to the target row once the scroll settles. */
  focus?: boolean;
}

/** Scroll position that puts an item at the requested alignment. */
export function alignedScrollTop(
  index: OffsetIndex,
  target: number,
  options: WarDataViewScrollToIndexOptions,
  viewport: number,
  scrollTop: number,
): number {
  const padding = options.padding ?? 0;
  const top = index.offset(target);
  const size = index.size(target);
  const start = top - padding;
  const end = top + size - viewport;
  let align = options.align ?? 'start';
  if (align === 'auto') {
    if (top - padding >= scrollTop && top + size <= scrollTop + viewport)
      return scrollTop;
    align = top - padding < scrollTop ? 'start' : 'end';
  }
  const raw =
    align === 'center'
      ? top - (viewport - size) / 2
      : align === 'end'
        ? end
        : start;
  const max = Math.max(0, index.total() - viewport);
  return Math.max(0, Math.min(max, raw + (options.offset ?? 0)));
}

interface ScrollHost extends MeasureHost {
  clientHeight: number;
  paging?: { mode?: string; load?: unknown };
  scrollTo?: (options: ScrollToOptions) => void;
  emit(name: string, detail: unknown): void;
}

const runs = new WeakMap<object, number>();
const frame = (): Promise<void> =>
  new Promise((resolve) =>
    typeof requestAnimationFrame === 'function'
      ? requestAnimationFrame(() => resolve())
      : setTimeout(resolve, 0),
  );

/**
 * Scrolls to an index with alignment. Resolves when the position settles;
 * a newer call interrupts an older one. Dynamic heights are corrected in a loop.
 */
export async function scrollToIndexAligned(
  host: ScrollHost,
  index: number,
  options: WarDataViewScrollToIndexOptions = {},
): Promise<void> {
  const run = (runs.get(host) ?? 0) + 1;
  runs.set(host, run);
  let target = Math.trunc(index) || 0;
  const info = dataViewFeatures.getPageInfo?.(host as never);
  if (
    host.paging &&
    (!host.paging.mode || host.paging.mode === 'pager') &&
    !host.paging.load &&
    info
  ) {
    dataViewFeatures.goToPagerPage?.(
      host as never,
      Math.floor(target / info.pageSize) + 1,
    );
    target %= info.pageSize;
    await frame();
  }
  const count = host.visibleKeys().length;
  if (target < 0 || target >= count) {
    console.warn(
      `[war-data-view] scrollToIndex(${index}) is out of range 0..${count - 1}; clamped`,
    );
    target = Math.max(0, Math.min(count - 1, target));
  }
  const reduced =
    typeof matchMedia === 'function' &&
    matchMedia('(prefers-reduced-motion: reduce)').matches;
  const smooth = options.behavior === 'smooth' && !reduced;
  for (let attempt = 0; attempt < 8; attempt++) {
    if (runs.get(host) !== run) return;
    const offsets = indexOf(host);
    const top = alignedScrollTop(
      offsets,
      target,
      options,
      host.clientHeight || 600,
      host.scrollTop,
    );
    if (Math.abs(top - host.scrollTop) <= 1 && attempt > 0) break;
    if (smooth && attempt === 0 && host.scrollTo)
      host.scrollTo({ top, behavior: 'smooth' });
    else host.scrollTop = top;
    host.requestUpdate();
    await frame();
  }
  if (runs.get(host) !== run) return;
  if (options.focus)
    host.shadowRoot
      ?.querySelector<HTMLElement>(
        `[role="row"][data-key="${String(host.visibleKeys()[target])}"]`,
      )
      ?.focus();
  host.emit('scroll-to-complete', { index: target });
}

registerDataViewFeatures({
  scrollToIndexAligned,
  measureItemHeight,
  remeasure,
  measuredCount,
  getItemOffset,
  resetItemSizes,
  sizedWindow,
});
