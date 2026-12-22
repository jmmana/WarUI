import { handleEnqueueAnnouncement } from './slider-announce.js';
import { getEffectiveStep } from './slider-scale-getters.js';
import { getBounds } from './slider-option-getters.js';
import { isDevMode } from '../../base/dev-warn.js';
import { DEFAULT_SLIDER_RENDER_BUDGET_MS, loadSliderFeatureModule, getSliderSharedObserverStats, replaySliderSeed, type WarSliderDataSummary, type WarSliderDiagnosticsReport, type WarSliderLazyFeature, type WarSliderLazyFeatureStatus, type WarSliderPerfMetrics, type WarSliderSeedReplayResult } from './slider-reliability.js';
import type { WarSliderFeatureDetail } from './slider-feature-event-types.js';
import type { SliderHost } from './slider-host.js';
import { updateDiagnosticWarning } from './slider-reliability-ops.js';

/** Executes loadFeature for the slider. */
export async function loadFeature(host: SliderHost, feature: WarSliderLazyFeature,): Promise<WarSliderLazyFeatureStatus> {
  if (host.lazyFeatureStatuses[feature] === 'loaded') {
    host.dispatchEvent(
      new CustomEvent<WarSliderFeatureDetail>('war-slider-feature-load', {
        detail: { feature, status: 'loaded', cached: true },
        bubbles: true,
        composed: true,
      }),
    );
    return 'loaded';
  }
  const existing = host.lazyFeaturePromises.get(feature);
  if (existing) {
    return await existing;
  }
  host.lazyFeatureStatuses[feature] = 'loading';
  host.lazyFeatureLoading = feature;
  host.lazyFeatureStatusStamp += 1;
  if (host.isConnected) {
    handleEnqueueAnnouncement(host, 
      'status',
      host.getMessage('sliderLazyLoading', { feature }),
    );
  }

  const promise = loadSliderFeature(feature, host);

  host.lazyFeaturePromises.set(feature, promise);
  return await promise;
}

/** Starts loading a lazy feature module and reports success or fallback. */
function loadSliderFeature(feature: WarSliderLazyFeature, host: SliderHost) {
  return (async (): Promise<WarSliderLazyFeatureStatus> => {
    try {
      const mod = await loadSliderFeatureModule(feature, host.lazyLoader);
      host.lazyFeatureModules.set(feature, mod);
      host.lazyFeatureStatuses[feature] = 'loaded';
      if (host.lazyFeatureLoading === feature) {
        host.lazyFeatureLoading = null;
      }
      host.lazyFeatureStatusStamp += 1;
      host.dispatchEvent(
        new CustomEvent<WarSliderFeatureDetail>('war-slider-feature-load', {
          detail: { feature, status: 'loaded', cached: false },
          bubbles: true,
          composed: true,
        })
      );
      return 'loaded';
    } catch (err) {
      host.lazyFeatureStatuses[feature] = 'fallback';
      if (host.lazyFeatureLoading === feature) {
        host.lazyFeatureLoading = null;
      }
      host.lazyFeatureStatusStamp += 1;
      const msg = host.getMessage('sliderLazyFallback', { feature });
      updateDiagnosticWarning(host, msg);
      if (host.isConnected) {
        handleEnqueueAnnouncement(host, 'status', msg);
      }
      host.dispatchEvent(
        new CustomEvent<WarSliderFeatureDetail>('war-slider-feature-error', {
          detail: { feature, status: 'fallback', cached: false, error: err },
          bubbles: true,
          composed: true,
        })
      );
      return 'fallback';
    } finally {
      host.lazyFeaturePromises.delete(feature);
    }
  })();
}

/** Executes getPerfMetrics for the slider. */
export function getPerfMetrics(host: SliderHost): WarSliderPerfMetrics {
  const budget =
    Number.isFinite(host.renderBudget) && host.renderBudget > 0
      ? host.renderBudget
      : DEFAULT_SLIDER_RENDER_BUDGET_MS;
  const avg =
    host.perfRenderCount > 0
      ? host.perfTotalRenderMs / host.perfRenderCount
      : 0;
  return {
    renderCount: host.perfRenderCount,
    batchedCount: host.perfBatchedCount,
    lastRenderMs: host.perfLastRenderMs,
    maxRenderMs: host.perfMaxRenderMs,
    averageRenderMs: Number(avg.toFixed(3)),
    budgetMs: budget,
    withinBudget: host.perfLastRenderMs <= budget,
    budgetExceededCount: host.perfBudgetExceededCount,
    layoutReadCount: host.perfLayoutReadCount,
    yieldedToInputCount: host.perfYieldedToInputCount,
  };
}

/** Executes getDataSummary for the slider. */
export function getDataSummary(host: SliderHost): WarSliderDataSummary {
  return { ...host.latestDataSummary };
}

/** Executes replaySeed for the slider. */
export function computeReplaySeed(host: SliderHost, seed: number | string = host.lastDiagnosticsSeed): WarSliderSeedReplayResult {
  const { min, max } = getBounds(host);
  const res = replaySliderSeed(seed, min, max, getEffectiveStep(host));
  host.lastDiagnosticsSeed = res.seed;
  host.lastSeedReplay = res;
  host.diagnosticsNonce += 1;
  return res;
}

/** Executes diagnostics for the slider. */
export function getDiagnosticsReport(host: SliderHost, options?: { seed?: number | string }): WarSliderDiagnosticsReport {
  const productionOff = !isDevMode() && !(host.constructor as unknown as { development: boolean }).development && !host.diagnosticsPanel && !host.debug;
  if (options?.seed !== undefined) {
    host.replaySeed(options.seed);
  }
  return {
    localOnly: true,
    productionOff,
    enabled: host.diagnosticsPanel || host.debug || isDevMode() || (host.constructor as unknown as { development: boolean }).development,
    seed: host.lastDiagnosticsSeed,
    timings: host.getPerfMetrics(),
    warnings: host.diagnosticWarnings.slice(),
    recentEvents: host.eventLog.slice(-20),
    resources: host.getResourceCounts(),
    observerStats: getSliderSharedObserverStats(),
    dataSummary: host.getDataSummary(),
    state: host.getState(),
  };
}
