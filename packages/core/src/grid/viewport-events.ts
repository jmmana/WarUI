export interface GridRange {
  readonly first: number;
  readonly last: number;
}

export interface GridViewportEvent {
  readonly visible: GridRange;
  readonly rendered: GridRange;
  readonly direction: 'up' | 'down' | 'none';
  readonly velocity: number;
  readonly settled: boolean;
}

/** Computes visible and rendered (overscan-included) ranges and throttles events to one per frame. */
export class GridViewportTracker {
  private lastTop = 0;
  private lastTime = 0;
  private queued?: GridViewportEvent;
  events: GridViewportEvent[] = [];
  constructor(
    private readonly rowHeight: number,
    private readonly viewportHeight: number,
    private readonly rowCount: number,
    private readonly overscan = 3,
    private readonly onViewportChange: (e: GridViewportEvent) => void = () =>
      undefined,
  ) {}
  getVisibleRange(scrollTop: number): GridRange {
    const first = Math.floor(scrollTop / this.rowHeight);
    return {
      first,
      last: Math.min(
        this.rowCount - 1,
        Math.ceil((scrollTop + this.viewportHeight) / this.rowHeight) - 1,
      ),
    };
  }
  getRenderedRange(scrollTop: number): GridRange {
    const v = this.getVisibleRange(scrollTop);
    return {
      first: Math.max(0, v.first - this.overscan),
      last: Math.min(this.rowCount - 1, v.last + this.overscan),
    };
  }
  /** Called on every scroll event; coalesced until the next frame. */
  scroll(scrollTop: number, timeMs: number): void {
    const dt = Math.max(1, timeMs - this.lastTime);
    const velocity = Math.abs(scrollTop - this.lastTop) / dt;
    this.queued = {
      visible: this.getVisibleRange(scrollTop),
      rendered: this.getRenderedRange(scrollTop),
      direction:
        scrollTop > this.lastTop
          ? 'down'
          : scrollTop < this.lastTop
            ? 'up'
            : 'none',
      velocity,
      settled: false,
    };
    this.lastTop = scrollTop;
    this.lastTime = timeMs;
  }
  /** Animation frame tick: emit at most one event. */
  frame(): void {
    if (!this.queued) return;
    this.emit(this.queued);
    this.queued = undefined;
  }
  /** Scrolling stopped: final event with velocity 0. */
  settle(): void {
    this.frame();
    const last = this.events[this.events.length - 1];
    if (last)
      this.emit({ ...last, velocity: 0, direction: 'none', settled: true });
  }
  private emit(e: GridViewportEvent): void {
    this.events.push(e);
    this.onViewportChange(e);
  }
}
