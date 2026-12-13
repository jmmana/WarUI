export type GridFramePhase =
  'scroll' | 'range' | 'patch' | 'measure' | 'renderer' | 'other';

export interface GridFrameStats {
  readonly frames: number;
  readonly overBudget: number;
  readonly phases: Readonly<Record<GridFramePhase, number>>;
}

export const GRID_FRAME_TRACE_SCHEMA_VERSION = 1;

/** Opt-in, local-only frame instrumentation. When disabled, record() is a constant-time flag check. */
export class GridFrameInstrumentation {
  private cur: Record<GridFramePhase, number> = {
    scroll: 0,
    range: 0,
    patch: 0,
    measure: 0,
    renderer: 0,
    other: 0,
  };
  private total: Record<GridFramePhase, number> = {
    scroll: 0,
    range: 0,
    patch: 0,
    measure: 0,
    renderer: 0,
    other: 0,
  };
  private frames = 0;
  private over = 0;
  private trace: {
    frame: number;
    ms: number;
    phases: Record<GridFramePhase, number>;
  }[] = [];
  timedCalls = 0;
  constructor(
    readonly enabled = false,
    private readonly frameBudgetMs = 16,
    private readonly onFrameBudgetExceeded: (ms: number) => void = () =>
      undefined,
  ) {}
  record(phase: GridFramePhase, ms: number): void {
    if (!this.enabled) return;
    this.timedCalls++;
    this.cur[phase] += ms;
  }
  endFrame(): void {
    if (!this.enabled) return;
    const ms = Object.values(this.cur).reduce((a, b) => a + b, 0);
    this.frames++;
    for (const k of Object.keys(this.cur) as GridFramePhase[])
      this.total[k] += this.cur[k];
    this.trace.push({ frame: this.frames, ms, phases: { ...this.cur } });
    if (ms > this.frameBudgetMs) {
      this.over++;
      this.onFrameBudgetExceeded(ms);
    }
    this.cur = {
      scroll: 0,
      range: 0,
      patch: 0,
      measure: 0,
      renderer: 0,
      other: 0,
    };
  }
  getFrameStats(): GridFrameStats {
    return {
      frames: this.frames,
      overBudget: this.over,
      phases: { ...this.total },
    };
  }
  /** Versioned JSON; all values are environment-specific measurements, kept in the browser. */
  exportFrameTrace(): string {
    return JSON.stringify({
      schemaVersion: GRID_FRAME_TRACE_SCHEMA_VERSION,
      note: 'environment-specific measurements',
      frames: this.trace,
    });
  }
}
