export interface GridAutoHeightOptions {
  readonly estimatedRowHeight: number;
  readonly minRowHeight?: number;
  readonly maxRowHeight?: number;
}

/** Cache of measured row heights by row id with clamping and scroll anchoring. */
export class GridMeasuredHeights {
  private readonly cache = new Map<string, number>();
  constructor(
    private readonly opts: GridAutoHeightOptions,
    private readonly onRowHeightMeasured: (
      id: string,
      h: number,
    ) => void = () => undefined,
  ) {}
  heightOf(id: string): number {
    return this.cache.get(id) ?? this.opts.estimatedRowHeight;
  }
  /** Batch measure: reads first, returns clamped heights and the scrollTop correction for rows above the anchor. */
  measure(
    entries: readonly {
      id: string;
      contentHeight: number;
      aboveViewport?: boolean;
    }[],
  ): { clipped: string[]; scrollDelta: number } {
    const min = this.opts.minRowHeight ?? 0;
    const max = this.opts.maxRowHeight ?? Infinity;
    const clipped: string[] = [];
    let scrollDelta = 0;
    for (const e of entries) {
      const h = Math.min(max, Math.max(min, e.contentHeight));
      if (e.contentHeight > max) clipped.push(e.id);
      const prev = this.heightOf(e.id);
      this.cache.set(e.id, h);
      if (e.aboveViewport) scrollDelta += h - prev;
      this.onRowHeightMeasured(e.id, h);
    }
    return { clipped, scrollDelta };
  }
  invalidateRowHeight(id: string): void {
    this.cache.delete(id);
  }
  has(id: string): boolean {
    return this.cache.has(id);
  }
}
