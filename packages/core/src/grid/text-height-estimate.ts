export interface GridTextEstimateOptions {
  readonly avgCharPx: number;
  readonly lineHeight: number;
  readonly padding: number;
  readonly fontSignature: string;
}

/** DOM-free wrapped text height estimate. */
export function gridEstimateTextHeight(
  text: string,
  width: number,
  o: GridTextEstimateOptions,
): number {
  const perLine = Math.max(1, Math.floor(width / o.avgCharPx));
  let lines = 0;
  for (const para of text.split('\n'))
    lines += Math.max(1, Math.ceil(para.length / perLine));
  return lines * o.lineHeight + o.padding;
}

/** Estimate cache that drops entries made with another font signature and skips non-text renderers. */
export class GridTextEstimator {
  private readonly cache = new Map<string, number>();
  constructor(
    private o: GridTextEstimateOptions,
    readonly estimateTolerance = 0.1,
  ) {}
  estimate(
    id: string,
    text: string,
    width: number,
    customRenderer = false,
  ): number | undefined {
    if (customRenderer) return undefined;
    const k = `${this.o.fontSignature}|${width}|${id}`;
    let h = this.cache.get(k);
    if (h === undefined) {
      h = gridEstimateTextHeight(text, width, this.o);
      this.cache.set(k, h);
    }
    return h;
  }
  onFontLoaded(fontSignature: string, avgCharPx?: number): void {
    this.o = {
      ...this.o,
      fontSignature,
      avgCharPx: avgCharPx ?? this.o.avgCharPx,
    };
    this.cache.clear();
  }
  withinTolerance(estimated: number, measured: number): boolean {
    return Math.abs(estimated - measured) <= measured * this.estimateTolerance;
  }
}
