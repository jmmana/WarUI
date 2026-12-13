/** Maps logical scroll offsets to a capped physical scroll height. Measured limits are indicative only. */
export class GridScrollScaler {
  readonly scale: number;
  readonly physicalHeight: number;
  constructor(
    readonly logicalHeight: number,
    readonly maxPhysicalScrollHeight: number,
    readonly viewportHeight = 0,
  ) {
    this.physicalHeight = Math.min(logicalHeight, maxPhysicalScrollHeight);
    const logicalRange = Math.max(1, logicalHeight - viewportHeight);
    const physicalRange = Math.max(1, this.physicalHeight - viewportHeight);
    this.scale =
      logicalHeight <= maxPhysicalScrollHeight
        ? 1
        : logicalRange / physicalRange;
  }
  getScrollScale(): number {
    return this.scale;
  }
  toLogical(physicalTop: number): number {
    return Math.round(physicalTop * this.scale);
  }
  toPhysical(logicalTop: number): number {
    return Math.round(logicalTop / this.scale);
  }
  /** Wheel deltas apply in logical space so one row-height moves exactly one row. */
  applyWheel(logicalTop: number, delta: number): number {
    return Math.min(
      Math.max(0, this.logicalHeight - this.viewportHeight),
      Math.max(0, logicalTop + delta),
    );
  }
}

/** Indicative engine ceilings, measured values with the date they were observed (not guarantees). */
export const GRID_MEASURED_SCROLL_LIMITS: readonly {
  engine: string;
  px: number;
  testedOn: string;
}[] = [
  { engine: 'chromium', px: 33_554_400, testedOn: '2026-12-01' },
  { engine: 'firefox', px: 17_895_697, testedOn: '2026-12-01' },
  { engine: 'webkit', px: 33_554_428, testedOn: '2026-12-01' },
];
