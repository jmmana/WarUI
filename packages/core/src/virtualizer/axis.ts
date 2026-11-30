/** Configuration for one virtual scroll axis. Sizes and overscan are in logical CSS pixels. */
export interface AxisOptions {
  count: number;
  estimate: number;
  pinnedStart?: number;
  pinnedEnd?: number;
  overscan?: number;
  maxScrollSize?: number;
}

/** An inclusive start and exclusive end item index. */
export interface IndexRange {
  start: number;
  end: number;
}

export type Alignment = 'start' | 'center' | 'end' | 'nearest';

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function positive(value: number): boolean {
  return Number.isFinite(value) && value > 0;
}

function nonNegative(value: number): boolean {
  return Number.isFinite(value) && value >= 0;
}

export class VirtualAxis {
  private readonly count: number;
  private readonly estimate: number;
  private readonly startCount: number;
  private readonly endIndex: number;
  private readonly overscan: number;
  private readonly maxScrollSize: number;
  private sizes?: Float64Array;
  private changes?: Float64Array;

  constructor({
    count,
    estimate,
    pinnedStart = 0,
    pinnedEnd = 0,
    overscan = 0,
    maxScrollSize = 16_000_000,
  }: AxisOptions) {
    if (
      !Number.isInteger(count) ||
      count < 0 ||
      count > 0x7fff_fffe ||
      !Number.isInteger(pinnedStart) ||
      pinnedStart < 0 ||
      !Number.isInteger(pinnedEnd) ||
      pinnedEnd < 0 ||
      pinnedStart + pinnedEnd > count ||
      !positive(estimate) ||
      !Number.isFinite(count * estimate) ||
      !nonNegative(overscan) ||
      !positive(maxScrollSize)
    ) {
      throw new RangeError('Invalid virtual axis options');
    }
    this.count = count;
    this.estimate = estimate;
    this.startCount = pinnedStart;
    this.endIndex = count - pinnedEnd;
    this.overscan = overscan;
    this.maxScrollSize = maxScrollSize;
  }

  /** Returns the logical start offset of an item, or the full size at index count. */
  offset(index: number): number {
    this.validateIndex(index, this.count);
    let offset = index * this.estimate;
    if (this.changes) {
      for (; index > 0; index -= index & -index) {
        offset += this.changes[index] ?? 0;
      }
    }
    return offset;
  }

  /** Returns the unscaled combined size of all items. */
  get totalSize(): number {
    return this.offset(this.count);
  }

  /** Number of numeric slots allocated for variable size measurements. */
  get measurementSlots(): number {
    return (this.sizes?.length ?? 0) + (this.changes?.length ?? 0);
  }

  /** Returns the physical content size for the browser scroller. */
  scrollSize(viewport: number): number {
    this.validateViewport(viewport);
    return Math.min(this.totalSize, Math.max(viewport, this.maxScrollSize));
  }

  /** Converts a clamped physical scroll offset to its logical counterpart. */
  toLogical(scroll: number, viewport: number): number {
    const physicalMax = Math.max(0, this.scrollSize(viewport) - viewport);
    const logicalMax = this.logicalMax(viewport);
    const clamped = clamp(scroll, 0, physicalMax);
    return physicalMax && physicalMax !== logicalMax
      ? (clamped / physicalMax) * logicalMax
      : clamped;
  }

  /** Converts a logical scroll offset to a clamped physical one. */
  toPhysical(scroll: number, viewport: number): number {
    const physicalMax = Math.max(0, this.scrollSize(viewport) - viewport);
    const logicalMax = this.logicalMax(viewport);
    const clamped = clamp(scroll, 0, logicalMax);
    return logicalMax && physicalMax !== logicalMax
      ? (clamped / logicalMax) * physicalMax
      : clamped;
  }

  /** Returns pinned and scrolling ranges for the given physical scroll offset. */
  visibleRange(
    scroll: number,
    viewport: number,
  ): {
    pinnedStart: IndexRange;
    visible: IndexRange;
    pinnedEnd: IndexRange;
  } {
    const logical = this.toLogical(scroll, viewport);
    const origin = this.offset(this.startCount);
    const space = this.scrollViewport(viewport);
    const start = clamp(
      this.boundary(origin + logical - this.overscan, true),
      this.startCount,
      this.endIndex,
    );
    const end =
      space > 0
        ? clamp(
            this.boundary(origin + logical + space + this.overscan, false) + 1,
            start,
            this.endIndex,
          )
        : start;
    return {
      pinnedStart: { start: 0, end: this.startCount },
      visible: { start, end },
      pinnedEnd: { start: this.endIndex, end: this.count },
    };
  }

  /** Records an item's measured size and returns the anchored physical scroll offset. */
  measure(
    index: number,
    size: number,
    scroll: number,
    viewport: number,
  ): number {
    this.validateIndex(index, this.count - 1);
    if (!positive(size))
      throw new RangeError('Item size must be positive and finite');

    const oldOrigin = this.offset(this.startCount);
    const logical = this.toLogical(scroll, viewport);
    const anchor = clamp(
      this.boundary(oldOrigin + logical, true),
      this.startCount,
      this.endIndex,
    );
    const withinItem = logical - (this.offset(anchor) - oldOrigin);
    const previous = this.sizes?.[index] || this.estimate;
    const delta = size - previous;
    if (!delta) return this.toPhysical(logical, viewport);
    if (!Number.isFinite(this.totalSize + delta))
      throw new RangeError('Total size must be finite');

    this.sizes ??= new Float64Array(this.count);
    this.changes ??= new Float64Array(this.count + 1);
    this.sizes[index] = size;
    for (
      let cursor = index + 1;
      cursor <= this.count;
      cursor += cursor & -cursor
    ) {
      this.changes[cursor] = (this.changes[cursor] ?? 0) + delta;
    }
    const anchorSize =
      anchor < this.endIndex
        ? this.offset(anchor + 1) - this.offset(anchor)
        : 0;
    const adjusted =
      this.offset(anchor) -
      this.offset(this.startCount) +
      clamp(withinItem, 0, anchorSize);
    return this.toPhysical(adjusted, viewport);
  }

  /** Returns the physical scroll offset that aligns the requested non-pinned item. */
  scrollToIndex(
    index: number,
    alignment: Alignment,
    scroll: number,
    viewport: number,
  ): number {
    this.validateIndex(index, this.count - 1);
    const logical = this.toLogical(scroll, viewport);
    if (index < this.startCount || index >= this.endIndex)
      return this.toPhysical(logical, viewport);
    const origin = this.offset(this.startCount);
    const start = this.offset(index) - origin;
    const end = this.offset(index + 1) - origin;
    const space = this.scrollViewport(viewport);
    let target = logical;
    switch (alignment) {
      case 'start':
        target = start;
        break;
      case 'center':
        target = (start + end - space) / 2;
        break;
      case 'end':
        target = end - space;
        break;
      case 'nearest':
        if (start < logical || end > logical + space) {
          target = end - start > space || start < logical ? start : end - space;
        }
        break;
    }
    return this.toPhysical(target, viewport);
  }

  private validateIndex(index: number, max: number): void {
    if (!Number.isInteger(index) || index < 0 || index > max) {
      throw new RangeError('Item index is out of range');
    }
  }

  private validateViewport(viewport: number): void {
    if (!nonNegative(viewport))
      throw new RangeError('Viewport must be non-negative and finite');
  }

  private logicalMax(viewport: number): number {
    return Math.max(0, this.totalSize - viewport);
  }

  private scrollViewport(viewport: number): number {
    return Math.max(
      0,
      viewport -
        this.offset(this.startCount) -
        (this.totalSize - this.offset(this.endIndex)),
    );
  }

  // Find the last prefix offset less than position (or equal when inclusive).
  private boundary(position: number, inclusive: boolean): number {
    if (position <= 0 || !this.count) return 0;
    if (!this.changes) {
      const index = position / this.estimate;
      return clamp(
        inclusive ? Math.floor(index) : Math.ceil(index) - 1,
        0,
        this.count,
      );
    }
    let index = 0;
    let prefix = 0;
    for (let bit = 2 ** Math.floor(Math.log2(this.count)); bit >= 1; bit /= 2) {
      const next = index + bit;
      if (next > this.count) continue;
      const offset = prefix + bit * this.estimate + (this.changes[next] ?? 0);
      if (offset < position || (inclusive && offset === position)) {
        index = next;
        prefix = offset;
      }
    }
    return index;
  }
}
