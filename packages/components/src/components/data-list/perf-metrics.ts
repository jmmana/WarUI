/** Pure performance helpers for WarDataList (area A12): metrics, budgets, caches and harness. */

export interface WarDataListPerfBudget {
  maxRenderMs?: number;
  maxDomNodes?: number;
  minFps?: number;
  maxJankFrames?: number;
}


export interface WarDataListPerfMetrics {
  renderMs: number;
  domNodes: number;
  fps: number;
  jankFrames: number;
  frames: number;
  p95FrameMs: number;
}


export function evaluateBudget(
  metrics: Partial<WarDataListPerfMetrics>,
  budget: WarDataListPerfBudget,
): {
  passed: boolean;
  violations: { metric: string; actual: number; limit: number }[];
} {
  const violations: { metric: string; actual: number; limit: number }[] = [];
  const check = (
    metric: string,
    actual: number | undefined,
    limit: number | undefined,
    above: boolean,
  ) => {
    if (actual === undefined || limit === undefined) return;
    if (above ? actual > limit : actual < limit)
      violations.push({ metric, actual, limit });
  };
  check('renderMs', metrics.renderMs, budget.maxRenderMs, true);
  check('domNodes', metrics.domNodes, budget.maxDomNodes, true);
  check('fps', metrics.fps, budget.minFps, false);
  check('jankFrames', metrics.jankFrames, budget.maxJankFrames, true);
  return { passed: violations.length === 0, violations };
}


export function percentile(values: readonly number[], p: number): number {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[
    Math.min(
      sorted.length - 1,
      Math.max(0, Math.ceil((p / 100) * sorted.length) - 1),
    )
  ]!;
}


/** Collects frame timestamps and reports fps, p95 frame time and dropped (jank) frames. */
export class WarDataListFrameMeter {
  private times: number[] = [];
  constructor(
    private jankMs = 50,
    private capacity = 240,
  ) {}
  tick(now: number): void {
    this.times.push(now);
    if (this.times.length > this.capacity) this.times.shift();
  }
  reset(): void {
    this.times = [];
  }
  report(): Pick<
    WarDataListPerfMetrics,
    'fps' | 'jankFrames' | 'frames' | 'p95FrameMs'
  > {
    const deltas = this.times.slice(1).map((t, i) => t - this.times[i]!);
    const total = deltas.reduce((a, b) => a + b, 0);
    return {
      fps: total > 0 ? Math.round((deltas.length / total) * 1000) : 0,
      jankFrames: deltas.filter((d) => d > this.jankMs).length,
      frames: deltas.length,
      p95FrameMs: percentile(deltas, 95),
    };
  }
}
