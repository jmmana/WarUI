/**
 * Performance, reliability, observability and testing primitives for WarCopyButton (COPY-A09).
 *
 * Kept in a dedicated module so WarCopyButton stays lean while exposing
 * frame-budget metrics, large-data summarisation, shared observers, lazy
 * feature loading, error boundaries, deterministic clocks, test hooks and
 * local-only diagnostics.
 */

// ---- F01: Rendering cost and frame budget -----------------------------------

/** Documented 60fps frame budget in milliseconds. */
export const DEFAULT_RENDER_BUDGET_MS = 16.67;


export interface WarCopyPerfMetrics {
  renderCount: number;
  lastRenderMs: number;
  maxRenderMs: number;
  avgRenderMs: number;
  totalRenderMs: number;
  budgetMs: number;
  withinBudget: boolean;
  overBudgetCount: number;
  batchedUpdates: number;
  layoutReads: number;
}


export class CopyPerfTracker {
  private renderCount = 0;
  private lastRenderMs = 0;
  private maxRenderMs = 0;
  private totalRenderMs = 0;
  private overBudgetCount = 0;
  private batchedUpdates = 0;
  private layoutReads = 0;
  private renderStart: number | undefined;

  beginRender(now: number): void {
    this.renderStart = now;
  }

  endRender(now: number, budgetMs: number): number {
    const start = this.renderStart ?? now;
    this.renderStart = undefined;
    const duration = Math.max(0, now - start);
    this.renderCount += 1;
    this.lastRenderMs = duration;
    this.totalRenderMs += duration;
    if (duration > this.maxRenderMs) this.maxRenderMs = duration;
    if (budgetMs > 0 && duration > budgetMs) this.overBudgetCount += 1;
    return duration;
  }

  recordBatch(): void {
    this.batchedUpdates += 1;
  }

  recordLayoutRead(): void {
    this.layoutReads += 1;
  }

  snapshot(budgetMs: number): WarCopyPerfMetrics {
    const effectiveBudget =
      Number.isFinite(budgetMs) && budgetMs > 0
        ? budgetMs
        : DEFAULT_RENDER_BUDGET_MS;
    const avgRenderMs =
      this.renderCount > 0 ? this.totalRenderMs / this.renderCount : 0;
    return {
      renderCount: this.renderCount,
      lastRenderMs: Number(this.lastRenderMs.toFixed(3)),
      maxRenderMs: Number(this.maxRenderMs.toFixed(3)),
      avgRenderMs: Number(avgRenderMs.toFixed(3)),
      totalRenderMs: Number(this.totalRenderMs.toFixed(3)),
      budgetMs: effectiveBudget,
      withinBudget: this.lastRenderMs <= effectiveBudget,
      overBudgetCount: this.overBudgetCount,
      batchedUpdates: this.batchedUpdates,
      layoutReads: this.layoutReads,
    };
  }

  reset(): void {
    this.renderCount = 0;
    this.lastRenderMs = 0;
    this.maxRenderMs = 0;
    this.totalRenderMs = 0;
    this.overBudgetCount = 0;
    this.batchedUpdates = 0;
    this.layoutReads = 0;
    this.renderStart = undefined;
  }
}


// ---- F02: Large data sets ---------------------------------------------------

export const COPY_SAMPLING_METHODS = [
  'none',
  'uniform',
  'head-tail',
  'window',
] as const;


export type WarCopySamplingMethod = (typeof COPY_SAMPLING_METHODS)[number];


export interface WarCopyDataSummary {
  totalPoints: number;
  keptPoints: number;
  hiddenPoints: number;
  method: WarCopySamplingMethod;
  summarized: boolean;
  summaryText: string;
  windowStart: number;
  windowSize: number;
}


export interface LargeDataOptions {
  maxPoints: number;
  sampling: WarCopySamplingMethod;
  windowing?: boolean;
  windowStart?: number;
}


/**
 * Reduces a large array according to `maxPoints` and `sampling` / `windowing`
 * rules, returning both the kept items and an accessible summary of what was
 * hidden.
 *
 * Accuracy rules:
 * - `none`: keeps all items unless `windowing` is enabled.
 * - `uniform`: picks evenly spaced points including the first and last item.
 * - `head-tail`: preserves the first half and last half of `maxPoints`.
 * - `window`: slices `maxPoints` items starting at `windowStart`.
 */
export function computeLargeDataSummary<T>(
  items: readonly T[],
  options: LargeDataOptions,
): { items: T[]; summary: WarCopyDataSummary } {
  const { totalPoints, maxPoints } = computeTotalPointsOfSummarizeLargeDataMain<T>(items, options);
  const method: WarCopySamplingMethod =
    options.windowing && options.sampling === 'none'
      ? 'window'
      : options.sampling;
  const windowStart = computeWindowStart(totalPoints, options);

  if (
    totalPoints === 0 ||
    maxPoints === 0 ||
    totalPoints <= maxPoints ||
    method === 'none'
  ) {
    return {
      items: [...items],
      summary: {
        totalPoints,
        keptPoints: totalPoints,
        hiddenPoints: 0,
        method,
        summarized: false,
        summaryText: '',
        windowStart: 0,
        windowSize: totalPoints,
      },
    };
  }

  const { kept, keptPoints, hiddenPoints, summaryText }: { kept: T[]; keptPoints: number; hiddenPoints: number; summaryText: string; } = computeKeptForSummarizeLargeData<T>(method, items, windowStart, maxPoints, totalPoints);

  return {
    items: kept,
    summary: {
      totalPoints,
      keptPoints,
      hiddenPoints,
      method,
      summarized: hiddenPoints > 0,
      summaryText,
      windowStart: method === 'window' ? windowStart : 0,
      windowSize: keptPoints,
    },
  };
}

function computeTotalPointsOfSummarizeLargeDataMain<T>(items: readonly T[], options: LargeDataOptions) {
  const totalPoints = items.length;
  const maxPoints = Number.isFinite(options.maxPoints) && options.maxPoints > 0
    ? Math.floor(options.maxPoints)
    : 0;
  return { totalPoints, maxPoints };
}

/** Computes window start for summarizeLargeData. */
function computeWindowStart(totalPoints: number, options: LargeDataOptions) {
  return Math.max(
    0,
    Math.min(
      totalPoints,
      Number.isFinite(options.windowStart)
        ? Math.floor(options.windowStart ?? 0)
        : 0
    )
  );
}

function computeKeptForSummarizeLargeData<T>(method: string, items: readonly T[], windowStart: number, maxPoints: number, totalPoints: number) {
  let kept: T[];
  if (method === 'window') {
    kept = items.slice(windowStart, windowStart + maxPoints);
  } else if (method === 'head-tail') {
    const head = Math.ceil(maxPoints / 2);
    const tail = Math.floor(maxPoints / 2);
    kept = [
      ...items.slice(0, head),
      ...(tail > 0 ? items.slice(totalPoints - tail) : []),
    ];
  } else {
    // uniform sampling preserving first and last points
    kept = [];
    if (maxPoints === 1) {
      kept.push(items[0]!);
    } else {
      const step = (totalPoints - 1) / (maxPoints - 1);
      for (let i = 0; i < maxPoints; i += 1) {
        const index = Math.min(totalPoints - 1, Math.round(i * step));
        kept.push(items[index]!);
      }
    }
  }

  const keptPoints = kept.length;
  const hiddenPoints = Math.max(0, totalPoints - keptPoints);
  const summaryText = `Showing ${keptPoints} of ${totalPoints} items (${hiddenPoints} hidden via ${method})`;
  return { kept, keptPoints, hiddenPoints, summaryText };
}
