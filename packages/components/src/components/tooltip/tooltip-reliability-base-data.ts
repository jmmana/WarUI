import { getReliabilityInternals, getReliabilityHost } from './tooltip-reliability-internals.js';
import type { WarTooltipChartPoint } from './tooltip-integration.js';
import { getChart, resolveFeature, emitEvent } from './tooltip-reliability-loading.js';
import { type WarTooltipSummary, type WarTooltipFailureSource, MAX_FAILURES, type WarTooltipFailure } from './tooltip-reliability-registry.js';
import type { TooltipFeatures } from './tooltip-features.js';
import { TooltipReliabilityBatchingBase } from './tooltip-reliability-base-batching.js';

/** Holds the large data, chart summary and failure handling of the tooltip reliability state. */
export abstract class TooltipReliabilityDataBase extends TooltipReliabilityBatchingBase {
  // ---- lazy parts and resize -------------------------------------------

  /** Whether the lazy parts have been created. */
  get materialised(): boolean {
    const internals = getReliabilityInternals(this);
    return internals.materialised;
  }


  materialise(): void {
    const internals = getReliabilityInternals(this);
    if (internals.materialised) return;
    internals.materialised = true;
    getReliabilityHost(this).host.requestUpdate();
  }


  /** Smaller nodes and tighter padding for many nodes. */
  get compact(): boolean {
    const internals = getReliabilityInternals(this);
    return internals.compact;
  }


  // ---- large data ----------------------------------------------------------

  /** Points actually used for lookups, after cleaning and sampling. */
  points(): readonly WarTooltipChartPoint[] {
    return getChart(getReliabilityHost(this))?.getChartPoints(this) ?? [];
  }


  /** Shows a strip of totals above the chart. */
  get summary(): WarTooltipSummary | null {
    return Array.isArray(getReliabilityHost(this).host.chartPoints) && getReliabilityHost(this).host.chartPoints.length
      ? (getChart(getReliabilityHost(this))?.createChartPointSet(this).summary ?? null)
      : null;
  }


  nearest(x: number, y: number, bounds: Pick<DOMRect, 'width' | 'height'>) {
    return getChart(getReliabilityHost(this))?.getNearestPoint(this, x, y, bounds);
  }


  /** Summary line of hidden content, or an empty string. */
  summaryText(): string {
    const summary = this.summary;
    return summary && summary.hidden > 0
      ? getReliabilityHost(this).message('tooltipSummary', {
          shown: summary.shown,
          total: summary.total,
          hidden: summary.hidden,
          method: summary.method === 'none' ? 'filtering' : summary.method,
        })
      : '';
  }


  /** Loads a lazy sampling feature; `undefined` until it is ready. */
  feature(name: string, needed: boolean): TooltipFeatures | undefined {
    return resolveFeature(getReliabilityHost(this), name, needed);
  }


  /** Message of a needed feature that failed to load. */
  get featureStatus(): string {
    const internals = getReliabilityInternals(this);
    for (const name of internals.needed)
      if (internals.featureState.get(name) === 'failed')
        return getReliabilityHost(this).message('tooltipFeatureFailed');
    for (const name of internals.needed)
      if (internals.featureState.get(name) === 'loading')
        return getReliabilityHost(this).message('tooltipFeatureLoading');
    return '';
  }


  // ---- failures -------------------------------------------------------------------

  /** Runs a custom callback; on failure reports it and keeps the last good result. */
  guard(
    source: WarTooltipFailureSource,
    run: () => string,
    fallback = '',
    keepLast = true,
  ): string {
    const internals = getReliabilityInternals(this);
    if (internals.failures.get(source)?.tripped)
      return keepLast ? (internals.good.get(source) ?? fallback) : fallback;
    try {
      const value = run();
      if (typeof value !== 'string')
        throw new TypeError('Result must be a string');
      internals.good.set(source, value);
      if (internals.failures.delete(source)) getReliabilityHost(this).host.requestUpdate();
      return value;
    } catch (error) {
      this.fail(source, error);
      return keepLast ? (internals.good.get(source) ?? fallback) : fallback;
    }
  }


  fail(source: WarTooltipFailureSource, error: unknown): void {
    const internals = getReliabilityInternals(this);
    const message = error instanceof Error ? error.message : String(error);
    const previous = internals.failures.get(source);
    const count = (previous?.count ?? 0) + 1;
    const tripped = count >= MAX_FAILURES;
    internals.failures.set(source, { source, message, count, tripped });
    if (previous?.message === message && previous.tripped === tripped) return;
    getReliabilityHost(this).host.requestUpdate();
    emitEvent(getReliabilityHost(this), 'error', { source, message, count, tripped });
  }


  /** First recorded failure, if any. */
  get failure(): WarTooltipFailure | null {
    const internals = getReliabilityInternals(this);
    const first = internals.failures.values().next().value;
    return first ? { ...first } : null;
  }


  get hadFailures(): boolean {
    const internals = getReliabilityInternals(this);
    return (
      internals.failures.size > 0 ||
      [...internals.featureState.values()].includes('failed')
    );
  }


  /** Clears failures, trips and failed features so the next sync tries again. */
  reset(): void {
    const internals = getReliabilityInternals(this);
    internals.failures.clear();
    for (const [name, state] of internals.featureState)
      if (state === 'failed') internals.featureState.delete(name);
    getChart(getReliabilityHost(this))?.drop(this);
    getReliabilityHost(this).host.requestUpdate();
  }
}
