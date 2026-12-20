import {
  destroy,
  activeClock,
  perf,
  dataSummary,
  errorState,
  dataState,
  activeResources,
  eventLog,
  clearEventLog,
  applyUpdate,
  pause,
  resume,
} from './copy-diagnostics-control.js';
import { restoreFocusIfActive } from './copy-host-events.js';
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
  captureError,
  retry,
  getState,
  diagnostics,
  replaySeed,
  recordAndEmit,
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
    destroy(getCopyButtonHost(this));
  }

  protected get activeClock(): WarCopyClock {
    return activeClock(getCopyButtonHost(this));
  }

  protected restoreFocusIfActive(): void {
    restoreFocusIfActive(getCopyButtonHost(this));
  }

  /** Current frame-budget and render performance metrics. */
  get perf(): WarCopyPerfMetrics {
    return perf(getCopyButtonHost(this));
  }

  /** Summary of the most recent large dataset summarisation, if any. */
  get dataSummary(): WarCopyDataSummary | undefined {
    return dataSummary(getCopyButtonHost(this));
  }

  /** Structured error boundary state, including `lastGoodValue` and `retryCount`. */
  get errorState(): WarCopyErrorBoundaryState {
    return errorState(getCopyButtonHost(this));
  }

  /** Derived data state (`ready | empty | loading | partial | invalid`). */
  get dataState(): WarCopyDataState {
    return dataState(getCopyButtonHost(this));
  }

  /** Number of tracked active cleanup resources (0 after disconnect/destroy). */
  get activeResources(): number {
    return activeResources(getCopyButtonHost(this));
  }

  /** Recent recorded component events (empty when `testHooks` is false). */
  get eventLog(): readonly WarCopyEventLogEntry[] {
    return eventLog(getCopyButtonHost(this));
  }

  clearEventLog(): void {
    clearEventLog(getCopyButtonHost(this));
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
    pause(getCopyButtonHost(this));
  }

  /** Resumes incremental updates and flushes any queued patch in one batch. */
  resume(): void {
    resume(getCopyButtonHost(this));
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
    captureError(getCopyButtonHost(this), source, error);
  }

  /** Clears the error boundary and retries the copy operation. */
  retry(): Promise<WarCopyResult> {
    return retry(getCopyButtonHost(this));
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
    return diagnostics(getCopyButtonHost(this), options);
  }

  /** Replays a failing diagnostic seed deterministically. */
  replaySeed(seed: number): WarCopyDiagnosticsReport {
    return replaySeed(getCopyButtonHost(this), seed);
  }

  protected recordAndEmit(
    name: string,
    detail: unknown,
    options?: EventInit,
  ): boolean {
    return recordAndEmit(getCopyButtonHost(this), name, detail, options);
  }

  protected syncObservers(): void {
    syncObservers(getCopyButtonHost(this));
  }
}
