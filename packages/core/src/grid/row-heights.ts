/** Lazy cached variable row heights with prefix-sum offsets. */
export class GridRowHeights {
  private heights: (number | undefined)[] = [];
  private prefix: number[] = [0];
  calls = 0;
  constructor(
    readonly count: number,
    private readonly getRowHeight: (index: number) => number,
  ) {}
  private height(i: number): number {
    let h = this.heights[i];
    if (h === undefined) {
      this.calls++;
      h = this.getRowHeight(i);
      this.heights[i] = h;
    }
    return h;
  }
  private ensure(upTo: number): void {
    const end = Math.min(upTo, this.count);
    for (let i = this.prefix.length - 1; i < end; i++)
      this.prefix[i + 1] = (this.prefix[i] ?? 0) + this.height(i);
  }
  getRowOffset(index: number): number {
    this.ensure(index);
    return this.prefix[Math.min(index, this.count)] ?? 0;
  }
  get totalHeight(): number {
    this.ensure(this.count);
    return this.prefix[this.count] ?? 0;
  }
  getRowAtOffset(px: number): number {
    let lo = 0;
    let hi = this.count - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (this.getRowOffset(mid) <= px) lo = mid;
      else hi = mid - 1;
    }
    return lo;
  }
  resetRowHeights(fromIndex: number): void {
    this.heights.length = Math.min(this.heights.length, fromIndex);
    this.prefix.length = Math.min(this.prefix.length, fromIndex + 1);
  }
}
