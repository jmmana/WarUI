import { type WarSliderDataSummary, type WarSliderIncrementalPatch, type WarSliderLazyFeature, type WarSliderLazyFeatureStatus, type WarSliderEventLogEntry, type WarSliderSeedReplayResult, type WarSliderPerfMetrics, type WarSliderDiagnosticsReport } from './slider-reliability.js';
import { type WarSliderDebugState } from './slider-model.js';
import { getState } from './slider-debug-state.js';
import { getSliderHost } from './slider-host.js';
import { getEffectiveTestHooks, getEventLog, handleClearEventLog, applyIncrementalUpdate, setPausedState, handleResume } from './slider-reliability-ops.js';
import { getCurrentTime } from './slider-clock.js';
import { loadFeature, getPerfMetrics, getDataSummary, computeReplaySeed, getDiagnosticsReport } from './slider-diagnostics.js';
import { SliderMediaModesBase } from './slider-base-media-modes.js';

/** Holds the performance, lazy feature, event log, incremental update and diagnostics members of the slider. */
export class SliderDiagnosticsBase extends SliderMediaModesBase {
  private perfRenderCount = 0;

  private perfBatchedCount = 0;

  private perfPendingRequestsInCycle = 0;

  private perfTotalRenderMs = 0;

  private perfLastRenderMs = 0;

  private perfMaxRenderMs = 0;

  private perfBudgetExceededCount = 0;

  private perfLayoutReadCount = 0;

  private perfYieldedToInputCount = 0;

  private renderMeasureStartMs = 0;

  private partialDataNotice = '';

  private latestDataSummary: WarSliderDataSummary = {
    totalPoints: 0,
    renderedPoints: 0,
    hiddenPoints: 0,
    method: 'auto',
    windowed: false,
    windowStart: 0,
    windowEnd: 0,
    accuracyNote: '',
  };

  private pendingIncrementalPatch: WarSliderIncrementalPatch | null = null;

  private incrementalUpdateCount = 0;

  private skippedNoopUpdates = 0;

  private lazyFeatureStatuses: Record<WarSliderLazyFeature, WarSliderLazyFeatureStatus> = {
    zoom: 'idle',
    export: 'idle',
    editor: 'idle',
    diagnostics: 'idle',
  };

  private lazyFeaturePromises = new Map<
    WarSliderLazyFeature,
    Promise<WarSliderLazyFeatureStatus>
  >();

  private lazyFeatureModules = new Map<WarSliderLazyFeature, unknown>();

  private eventLogEntries: WarSliderEventLogEntry[] = [];

  private eventLogSeq = 0;

  private diagnosticWarnings: string[] = [];

  private lastDiagnosticsSeed = 'default-seed';

  private lastSeedReplay: WarSliderSeedReplayResult | null = null;

  /** Returns a plain JSON-serializable snapshot of the slider's full model, bounds, and interaction state. */
  getState(): WarSliderDebugState { return getState(getSliderHost(this)); }

  override dispatchEvent(event: Event): boolean {
    if (
      getEffectiveTestHooks(getSliderHost(this)) &&
      typeof event.type === 'string' &&
      event.type.startsWith('war-slider-')
    ) {
      const detail: unknown =
        event instanceof CustomEvent ? event.detail : undefined;
      this.eventLogSeq += 1;
      this.eventLogEntries.push({
        seq: this.eventLogSeq,
        name: event.type,
        detail,
        timestamp: getCurrentTime(getSliderHost(this)),
      });
      if (this.eventLogEntries.length > 100) {
        this.eventLogEntries.shift();
      }
    }
    return super.dispatchEvent(event);
  }

  /** Returns the capped local log of emitted `war-slider-*` events (empty when test hooks are disabled). */
  get eventLog(): readonly WarSliderEventLogEntry[] { return getEventLog(getSliderHost(this)); }

  /** Clears the in-memory `eventLog` buffer. */
  clearEventLog(): void { handleClearEventLog(getSliderHost(this)); }

  /** Applies incremental data updates, reusing existing DOM elements and queuing when paused or hidden. */
  applyIncrementalUpdate(patch: WarSliderIncrementalPatch | number | string | Date,): boolean { return applyIncrementalUpdate(getSliderHost(this), patch); }

  /** Pauses or resumes incremental updates without tearing down element state. */
  pause(paused = true): boolean { return setPausedState(getSliderHost(this), paused); }

  /** Resumes paused incremental and stream updates and flushes pending data. */
  resume(): boolean { return handleResume(getSliderHost(this)); }

  /** Lazily loads an optional feature module on demand with placeholder status and fallback handling. */
  async loadFeature(feature: WarSliderLazyFeature,): Promise<WarSliderLazyFeatureStatus> { return loadFeature(getSliderHost(this), feature); }

  /** Returns documented frame-budget and render performance metrics for this instance. */
  getPerfMetrics(): WarSliderPerfMetrics { return getPerfMetrics(getSliderHost(this)); }

  /** Returns a summary of large-dataset sampling/windowing and accuracy rules. */
  getDataSummary(): WarSliderDataSummary { return getDataSummary(getSliderHost(this)); }

  /** Deterministically replays a seeded adjustment sequence for regression diagnosis. */
  replaySeed(seed: number | string = this.lastDiagnosticsSeed): WarSliderSeedReplayResult { return computeReplaySeed(getSliderHost(this), seed); }

  /** Returns a local-only diagnostics report (never transmits data externally; off by default in production). */
  diagnostics(options?: { seed?: number | string }): WarSliderDiagnosticsReport { return getDiagnosticsReport(getSliderHost(this), options); }
}
