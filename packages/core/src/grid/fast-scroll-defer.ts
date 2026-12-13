export interface GridDeferColumn {
  readonly id: string;
  readonly deferrable?: boolean;
  readonly kind?: 'text' | 'rich';
}

/** Decides which cells show placeholders while scrolling fast; plain text is never deferred. */
export class GridFastScrollDefer {
  private settledAt = 0;
  constructor(
    private readonly velocityThreshold = 3,
    readonly settleDelayMs = 120,
    private readonly enabled = true,
  ) {}
  update(velocity: number, nowMs: number): void {
    if (velocity >= this.velocityThreshold)
      this.settledAt = Number.POSITIVE_INFINITY;
    else if (this.settledAt === Number.POSITIVE_INFINITY)
      this.settledAt = nowMs + this.settleDelayMs;
  }
  isFast(nowMs: number): boolean {
    return this.enabled && nowMs < this.settledAt;
  }
  shouldDefer(col: GridDeferColumn, nowMs: number): boolean {
    return this.isFast(nowMs) && col.deferrable === true && col.kind !== 'text';
  }
  /** Placeholders keep the final cell size so fixed-height rows do not shift. */
  placeholder(
    width: number,
    height: number,
  ): { width: number; height: number; text: string } {
    return { width, height, text: '' };
  }
}
