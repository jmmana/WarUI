/** Pauses painting while hidden and caps paints to maxRenderHz; shows the latest revision when visible again. */
export class GridRenderGovernor {
  paints = 0;
  scheduled = 0;
  latestRevision = 0;
  shownRevision = 0;
  private visible = true;
  private lastPaint = -Infinity;
  constructor(
    private readonly maxRenderHz = 30,
    private readonly pauseWhenHidden = true,
    private readonly onRenderActivity: (a: {
      paints: number;
      skipped: number;
    }) => void = () => undefined,
  ) {}
  private skipped = 0;
  setVisible(v: boolean, nowMs: number): void {
    this.visible = v;
    if (v) this.tick(nowMs);
  }
  /** A new data revision arrives; it paints only if allowed by visibility and the rate cap. */
  update(revision: number, nowMs: number): void {
    this.latestRevision = revision;
    this.tick(nowMs);
  }
  tick(nowMs: number): void {
    if (this.shownRevision === this.latestRevision) return;
    if (!this.visible && this.pauseWhenHidden) {
      this.skipped++;
      return;
    }
    this.scheduled++;
    if (nowMs - this.lastPaint < 1000 / this.maxRenderHz) {
      this.skipped++;
      return;
    }
    this.lastPaint = nowMs;
    this.paints++;
    this.shownRevision = this.latestRevision;
    this.onRenderActivity({ paints: this.paints, skipped: this.skipped });
  }
}
