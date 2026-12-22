// ---------------------------------------------------------------------------
// F01 — Rendering Cost & Frame Budget
// ---------------------------------------------------------------------------

/** Default documented frame budget in milliseconds (16 ms ~ 60 fps). */
export const DEFAULT_RENDER_BUDGET_MS = 16;

export interface WarTextAreaPerfMetrics {
  readonly renderBudgetMs: number;
  readonly lastRenderMs: number;
  readonly avgRenderMs: number;
  readonly maxRenderMs: number;
  readonly renderCount: number;
  readonly overBudgetCount: number;
  readonly layoutReadCount: number;
  readonly batchedUpdates: number;
  readonly yieldedFrames: number;
  readonly withinBudget: boolean;
}

export interface WarTextAreaPerfTracker {
  lastRenderMs: number;
  totalRenderMs: number;
  maxRenderMs: number;
  renderCount: number;
  overBudgetCount: number;
  layoutReadCount: number;
  batchedUpdates: number;
  yieldedFrames: number;
}

/** Creates an isolated per-instance performance tracker. @exception default-path */
export function createPerfTracker(): WarTextAreaPerfTracker {
  return {
    lastRenderMs: 0,
    totalRenderMs: 0,
    maxRenderMs: 0,
    renderCount: 0,
    overBudgetCount: 0,
    layoutReadCount: 0,
    batchedUpdates: 0,
    yieldedFrames: 0,
  };
}

/** Normalizes a configured frame budget in milliseconds. @exception default-path */
export function resolveRenderBudget(value: unknown): number {
  const num = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(num) && num > 0 ? num : DEFAULT_RENDER_BUDGET_MS;
}

/** Records one render sample against the active frame budget. @exception default-path */
export function updateRenderSample(
  tracker: WarTextAreaPerfTracker,
  durationMs: number,
  budgetMs: number,
): boolean {
  const safeDuration =
    Number.isFinite(durationMs) && durationMs >= 0 ? durationMs : 0;
  tracker.lastRenderMs = safeDuration;
  tracker.totalRenderMs += safeDuration;
  if (safeDuration > tracker.maxRenderMs) {
    tracker.maxRenderMs = safeDuration;
  }
  tracker.renderCount += 1;
  const over = safeDuration > budgetMs;
  if (over) tracker.overBudgetCount += 1;
  return !over;
}

/** Builds a readonly metrics snapshot from a mutable tracker. */
export function createPerfMetrics(
  tracker: WarTextAreaPerfTracker,
  budgetMs: number,
): WarTextAreaPerfMetrics {
  const effectiveBudget = resolveRenderBudget(budgetMs);
  const avgRenderMs =
    tracker.renderCount > 0 ? tracker.totalRenderMs / tracker.renderCount : 0;
  return {
    renderBudgetMs: effectiveBudget,
    lastRenderMs: Math.round(tracker.lastRenderMs * 1000) / 1000,
    avgRenderMs: Math.round(avgRenderMs * 1000) / 1000,
    maxRenderMs: Math.round(tracker.maxRenderMs * 1000) / 1000,
    renderCount: tracker.renderCount,
    overBudgetCount: tracker.overBudgetCount,
    layoutReadCount: tracker.layoutReadCount,
    batchedUpdates: tracker.batchedUpdates,
    yieldedFrames: tracker.yieldedFrames,
    withinBudget: tracker.lastRenderMs <= effectiveBudget,
  };
}
