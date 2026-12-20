import {
  handleDestroy,
  getActiveClock,
  getPerf,
  getDataSummary,
  getErrorState,
  getDataState,
  getActiveResources,
  getEventLog,
  applyEventLogClear,
  applyUpdate,
  applyPause,
  applyResume,
} from './copy-diagnostics-control.js';
import { applyFocusRestore } from './copy-host-events.js';
import { getCopyButtonHost } from './copy-button-host.js';
import type {
  WarCopyClock,
  WarCopyPerfMetrics,
  WarCopyDataSummary,
  WarCopyErrorBoundaryState,
  WarCopyDataState,
  WarCopyEventLogEntry,
  WarCopyUpdatePatch,
  WarCopyLazyFeatureResult,
  WarCopyFeatureState,
  WarCopyStateSnapshot,
  WarCopyDiagnosticsReport,
} from './copy-reliability.js';
import {
  loadFeature,
  getFeatureState,
  handleCapturedError,
  applyRetry,
  getState,
  getDiagnostics,
  getReplaySeed,
  emitRecordedEvent,
  syncObservers,
} from './copy-feature-diagnostics.js';
import type { WarCopyResult } from './copy-button-types.js';
import { CopyLifecycleBase } from './copy-button-base-lifecycle.js';

/** Holds the destroy, clock, perf, data summary, event log, update patching, feature loading, retry and observer syncing of the copy button. */
export class CopyDiagnosticsBase extends CopyLifecycleBase {
  /**
   * Releases all listeners, timers, observers, pending work and caches.
   * Safe to call multiple times or before removing the element.
   */
  destroy(): void {
    handleDestroy(getCopyButtonHost(this));
  }

  protected get activeClock(): WarCopyClock {
    return getActiveClock(getCopyButtonHost(this));
  }

  protected restoreFocusIfActive(): void {
    applyFocusRestore(getCopyButtonHost(this));
  }

  /** Current frame-budget and render performance metrics. */
  get perf(): WarCopyPerfMetrics {
    return getPerf(getCopyButtonHost(this));
  }

  /** Summary of the most recent large dataset summarisation, if any. */
  get dataSummary(): WarCopyDataSummary | undefined {
    return getDataSummary(getCopyButtonHost(this));
  }

  /** Structured error boundary state, including `lastGoodValue` and `retryCount`. */
  get errorState(): WarCopyErrorBoundaryState {
    return getErrorState(getCopyButtonHost(this));
  }

  /** Derived data state (`ready | empty | loading | partial | invalid`). */
  get dataState(): WarCopyDataState {
    return getDataState(getCopyButtonHost(this));
  }

  /** Number of tracked active cleanup resources (0 after disconnect/destroy). */
  get activeResources(): number {
    return getActiveResources(getCopyButtonHost(this));
  }

  /** Recent recorded component events (empty when `testHooks` is false). */
  get eventLog(): readonly WarCopyEventLogEntry[] {
    return getEventLog(getCopyButtonHost(this));
  }

  clearEventLog(): void {
    applyEventLogClear(getCopyButtonHost(this));
  }

  /**
   * Applies an incremental data patch without rebuilding the DOM.
   * When paused, stores the latest patch and applies it on `resume()`.
   */
  applyUpdate(patch: WarCopyUpdatePatch): void {
    applyUpdate(getCopyButtonHost(this), patch);
  }

  /** Pauses incremental updates and feedback timers. */
  pause(): void {
    applyPause(getCopyButtonHost(this));
  }

  /** Resumes incremental updates and flushes any queued patch in one batch. */
  resume(): void {
    applyResume(getCopyButtonHost(this));
  }

  /** Loads an optional rare feature on demand with polite placeholder and fallback. */
  loadFeature(feature: string): Promise<WarCopyLazyFeatureResult> {
    return loadFeature(getCopyButtonHost(this), feature);
  }

  getFeatureState(feature: string): WarCopyFeatureState {
    return getFeatureState(getCopyButtonHost(this), feature);
  }

  /**
   * Captures an error from a custom renderer, formatter or adapter without
   * breaking the component, preserving `lastGoodValue` and notifying the host.
   */
  captureError(source: string, error: unknown): void {
    handleCapturedError(getCopyButtonHost(this), source, error);
  }

  /** Clears the error boundary and retries the copy operation. */
  retry(): Promise<WarCopyResult> {
    return applyRetry(getCopyButtonHost(this));
  }

  /** Returns a complete, serialisable state snapshot for tests. */
  getState(): WarCopyStateSnapshot {
    return getState(getCopyButtonHost(this));
  }

  /**
   * Produces a strictly local diagnostics report (never sends data over the
   * network). Off by default in production unless `diagnosticsEnabled` is true.
   */
  diagnostics(options: { seed?: number } = {}): WarCopyDiagnosticsReport {
    return getDiagnostics(getCopyButtonHost(this), options);
  }

  /** Replays a failing diagnostic seed deterministically. */
  replaySeed(seed: number): WarCopyDiagnosticsReport {
    return getReplaySeed(getCopyButtonHost(this), seed);
  }

  protected recordAndEmit(
    name: string,
    detail: unknown,
    options?: EventInit,
  ): boolean {
    return emitRecordedEvent(getCopyButtonHost(this), name, detail, options);
  }

  protected syncObservers(): void {
    syncObservers(getCopyButtonHost(this));
  }
}
