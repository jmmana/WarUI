export type Key = string | number;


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


export interface IndexHost extends HTMLElement {
  virtualization?: WarDataViewSizedVirtualization & { enabled?: boolean };
  visibleKeys(): Key[];
  getItemByKey(key: Key): unknown;
}


export const indexes = new WeakMap<object, OffsetIndex>();

const measured = new WeakMap<object, Map<Key, number>>();

export const measuredOf = (host: object): Map<Key, number> => {
  let map = measured.get(host);
  if (!map) measured.set(host, (map = new Map<Key, number>()));
  return map;
};


export function indexOf(host: IndexHost): OffsetIndex {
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
