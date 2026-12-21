export interface WarPivotGridWindow {
  first: number;
  last: number;
}


/** Cumulative offsets for rows of fixed, measured or callback heights. */
export class HeightIndex {
  readonly measured: Map<string, number>;
  private offsets: number[] = [0];
  constructor(
    public count = 0,
    public estimated = 28,
    private readonly heightOf?: (index: number) => number | undefined,
    private readonly keyOf: (index: number) => string = String,
    measured: Map<string, number> = new Map(),
  ) {
    this.measured = measured;
    this.rebuild();
  }

  setCount(n: number): void {
    this.count = n;
    this.rebuild();
  }

  height(i: number): number {
    return (
      this.heightOf?.(i) ?? this.measured.get(this.keyOf(i)) ?? this.estimated
    );
  }

  /** Returns true when the value is new (the offsets were rebuilt). */
  measure(i: number, h: number): boolean {
    const k = this.keyOf(i);
    if (this.measured.get(k) === h) return false;
    this.measured.set(k, h);
    return true;
  }

  isMeasured(i: number): boolean {
    return this.measured.has(this.keyOf(i));
  }

  reset(): void {
    this.measured.clear();
    this.rebuild();
  }

  rebuild(): void {
    const o = [0];
    for (let i = 0; i < this.count; i++)
      o.push((o[i] as number) + this.height(i));
    this.offsets = o;
  }

  offset(i: number): number {
    return this.offsets[Math.max(0, Math.min(i, this.count))] ?? 0;
  }

  get total(): number {
    return this.offsets[this.count] ?? 0;
  }

  /** Index of the row that holds this scroll offset. */
  at(top: number): number {
    let lo = 0;
    let hi = this.count - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (this.offset(mid) <= top) lo = mid;
      else hi = mid - 1;
    }
    return Math.max(0, lo);
  }
}


/** Rows to render for a scroll position, with overscan; `lead` widens the leading side. */
export function windowFor(
  index: HeightIndex,
  scrollTop: number,
  viewport: number,
  buffer: number,
  lead = 0,
  dir: 1 | -1 | 0 = 0,
): WarPivotGridWindow {
  if (index.count === 0) return { first: 0, last: -1 };
  const first = index.at(scrollTop);
  let last = index.at(scrollTop + Math.max(0, viewport - 1));
  last = Math.max(first, last);
  const before = buffer + (dir < 0 ? lead : 0);
  const after = buffer + (dir > 0 ? lead : 0);
  return {
    first: Math.max(0, first - before),
    last: Math.min(index.count - 1, last + after),
  };
}
