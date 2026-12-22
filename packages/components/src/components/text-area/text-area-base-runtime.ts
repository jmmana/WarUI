import { type WarTextAreaPerfMetrics, snapshotPerfMetrics, type WarTextAreaErrorBoundaryState, type WarTextAreaContainerSize, type WarTextAreaEventLogEntry, type WarTextAreaLargeDataSummary, type WarTextAreaIncrementalUpdate, type WarTextAreaLazyFeature, type WarTextAreaLazyFeatureStatus, type WarTextAreaDiagnosticsReport, type WarTextAreaDiagnosticSeed } from './text-area-reliability-helpers.js';
import { getTextAreaHost, type WithoutHost } from './text-area-host.js';
import { getContainerSize, applyBatchedLayoutSync } from './text-area-layout-observation.js';
import { getLargeDataSummary, getResourceStats, handleDiagnostics, getTestIdAttr } from './text-area-diagnostics.js';
import { applyIncrementalUpdate } from './text-area-incremental-updates.js';
import { handlePause, handleResume, handleDestroy } from './text-area-lifecycle-control.js';
import { loadFeatureForTextArea, getLazyStatus } from './text-area-lazy-features.js';
import { handleCaptureBoundaryError, handleClearError, handleRetry, applyReferenceState, handleReplaySeed } from './text-area-reliability.js';
import { TextAreaBaseLocale } from './text-area-base-locale.js';

/** Runtime diagnostics, lazy features, error state and layout scheduling of the text area. */
export abstract class TextAreaBaseRuntime extends TextAreaBaseLocale {
  /** Live rendering and frame-budget performance metrics for this instance. */
  get perf(): WarTextAreaPerfMetrics {
    const host = getTextAreaHost(this);
    return snapshotPerfMetrics(host.perfTracker, host.renderBudget);
  }

  /** Current error boundary status and last known good value. */
  get errorState(): WarTextAreaErrorBoundaryState {
    const host = getTextAreaHost(this);
    return { ...host.boundaryErrorState };
  }

  /** Current measured container dimensions and responsive tier. */
  get containerSize(): WarTextAreaContainerSize {
    return getContainerSize(getTextAreaHost(this));
  }

  /** Bounded ring buffer of recent `war-*` events emitted by this instance. */
  get eventLog(): readonly WarTextAreaEventLogEntry[] {
    const host = getTextAreaHost(this);
    if (!host.testHooks) return [];
    return host.eventLogEntries.slice();
  }

  /** Clears the recorded local event log. */
  clearEventLog(): void {
    const host = getTextAreaHost(this);
    host.eventLogEntries = [];
  }

  /** Returns active large-data summarisation, sampling, or windowing status. @exception default-path */
  getLargeDataSummary(): WarTextAreaLargeDataSummary {
    return getLargeDataSummary(getTextAreaHost(this));
  }

  /**
   * Applies an incremental text patch while reusing existing DOM elements.
   * Queues the patch without doing layout/DOM work while `paused` is true.
   */
  applyIncrementalUpdate(patch: string | WarTextAreaIncrementalUpdate): boolean {
    return applyIncrementalUpdate(getTextAreaHost(this), patch);
  }

  /** Pauses incremental updates and animations until `resume()` is called. */
  pause(): void {
    return handlePause(getTextAreaHost(this));
  }

  /** Resumes incremental updates and flushes any coalesced pending patch. */
  resume(): void {
    return handleResume(getTextAreaHost(this));
  }

  /** Releases all listeners, timers, observers, caches, and restores focus if needed. */
  destroy(): void {
    return handleDestroy(getTextAreaHost(this));
  }

  /** Lazily loads an optional feature module on demand, falling back cleanly on error. */
  loadFeature(feature: WarTextAreaLazyFeature): Promise<boolean> {
    return loadFeatureForTextArea(getTextAreaHost(this), feature);
  }

  /** Returns the load status of every lazy feature module. */
  getLazyStatus(): Readonly<
    Record<WarTextAreaLazyFeature, WarTextAreaLazyFeatureStatus>
  > {
    return getLazyStatus(getTextAreaHost(this));
  }

  /** Reports an error into the component error boundary without breaking the UI. */
  reportError(source: string, error: unknown): void {
    handleCaptureBoundaryError(getTextAreaHost(this), source, error);
  }

  /** Clears the active error boundary state. */
  clearError(): void {
    return handleClearError(getTextAreaHost(this));
  }

  /** Attempts recovery from the current error boundary failure and re-renders. */
  retry(): Promise<boolean> {
    return handleRetry(getTextAreaHost(this));
  }

  /** Applies one of `referenceStates` by ID for visual/a11y testing. */
  applyReferenceState(id: string): boolean {
    return applyReferenceState(getTextAreaHost(this), id);
  }

  /** Returns active resource counts for memory/leak verification. */
  getResourceStats(): {
    listeners: number;
    timers: number;
    observers: number;
    cachedFormatters: number;
    activeInstances: number;
  } {
    return getResourceStats(getTextAreaHost(this));
  }

  /** Returns a local-only diagnostics report with timings, warnings, and replay seed. */
  diagnostics(): WarTextAreaDiagnosticsReport {
    return handleDiagnostics(getTextAreaHost(this));
  }

  /** Replays a captured diagnostic seed locally for deterministic debugging. */
  replaySeed(seed: WarTextAreaDiagnosticSeed): boolean {
    return handleReplaySeed(getTextAreaHost(this), seed);
  }

  private get testIdAttr(): WithoutHost<typeof getTestIdAttr> {
    return (...args) => getTestIdAttr(getTextAreaHost(this), ...args);
  }

  private get scheduleBatchedLayoutSync(): WithoutHost<typeof applyBatchedLayoutSync> {
    return (...args) => applyBatchedLayoutSync(getTextAreaHost(this), ...args);
  }
}
