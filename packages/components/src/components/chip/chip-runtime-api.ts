import { type PropertyValues } from 'lit';

import {
  type WarChipDiagnostics,
  type WarChipErrorState,
  type WarChipFeature,
  type WarChipHealth,
  type WarChipLogEntry,
  type WarChipPerf,
  type WarChipSnapshot,
} from './chip-reliability.js';

import { getWarChipHost } from './chip-host.js';

import {
  getChipPerf,
  updateChipData,
  applyChipDestroy,
  canChipUpdate,
} from './chip-runtime.js';
import { setChipFault, applyChipRetry, getChipHealth } from './chip-faults.js';
import {
  setChipFeature,
  loadChipFeature,
  getChipFeatureList,
} from './chip-features.js';
import {
  getChipState,
  getChipDiagnostics,
  getChipSnapshot,
} from './chip-report.js';
import { isChipInvalid } from './chip-state.js';

import { syncChipAfterUpdate } from './chip-lifecycle.js';
import { syncChipBeforeUpdate } from './chip-property-sync.js';

import { WarChipAccessors } from './chip-accessors.js';

/** Adds the lifecycle hooks and the performance, error, feature and diagnostics API of the chip. */
export abstract class WarChipRuntimeApi extends WarChipAccessors {
  protected override willUpdate(changed: PropertyValues<this>): void {
    syncChipBeforeUpdate(getWarChipHost(this), changed);
  }

  protected override firstUpdated(): void {
    this.baseline = getChipSnapshot(getWarChipHost(this));
    this.wasInvalid = isChipInvalid(getWarChipHost(this));
  }

  protected override updated(changed: PropertyValues<this>): void {
    syncChipAfterUpdate(getWarChipHost(this), changed);
  }

  protected override shouldUpdate(changed: PropertyValues<this>): boolean {
    return canChipUpdate(getWarChipHost(this), changed);
  }

  /** Render timing counters since the chip was created. */
  get perf(): WarChipPerf {
    return getChipPerf(getWarChipHost(this));
  }

  /** Suspends rendering work; changes made while paused apply together on `resume()`. */
  pause(): void {
    this.paused = true;
    this.setAttribute('paused', '');
  }

  /** Resumes rendering and flushes changes coalesced while paused in one render. */
  resume(): void {
    this.paused = false;
    this.removeAttribute('paused');
    this.requestUpdate();
  }

  /** Applies multiple property changes in one batched render; unknown keys are ignored. */
  updateData(changes: Readonly<Record<string, unknown>>): Promise<boolean> {
    return updateChipData(getWarChipHost(this), changes);
  }

  /** Removes the chip, clears timers/observers/logs and restores focus to `focusReturn`. */
  destroy(): void {
    applyChipDestroy(getWarChipHost(this));
  }

  /** Current view/data health state: `ready`, `empty`, `loading`, `partial`, `invalid` or `error`. */
  get health(): WarChipHealth {
    return getChipHealth(getWarChipHost(this));
  }

  /** Last contained runtime fault, or `undefined` when healthy. */
  get errorState(): WarChipErrorState | undefined {
    return this.errorInfo;
  }

  /** Reports an external/handler fault into the chip error boundary so it stays recoverable. */
  reportError(source: string, error: unknown): void {
    setChipFault(getWarChipHost(this), source, error);
  }

  /** Clears the contained error state and re-renders; returns true when an error was cleared. */
  retry(): boolean {
    return applyChipRetry(getWarChipHost(this));
  }

  /** Registers a rarely used feature; loads on first `loadFeature()` call when `lazy` is true. */
  registerFeature(name: string, loader: () => Promise<unknown>): void {
    setChipFeature(getWarChipHost(this), name, loader);
  }

  /** Loads a registered feature once; concurrent calls share the promise. Resolves true when ready. */
  async loadFeature(name: string): Promise<boolean> {
    return loadChipFeature(getWarChipHost(this), name);
  }

  /** Returns the loaded module/value for a feature, or `undefined` if not ready. */
  getFeatureResult(name: string): unknown {
    const feature = this.features.get(name);
    return feature?.state === 'ready' ? feature.result : undefined;
  }

  /** Metadata for all registered lazy features. */
  get featureList(): WarChipFeature[] {
    return getChipFeatureList(getWarChipHost(this));
  }

  /** Recent `war-*` events in chronological order. Empty when test hooks are disabled. */
  get eventLog(): readonly WarChipLogEntry[] {
    return this.log.entries;
  }

  /** Complete plain-object snapshot of the chip's public state for tests and diagnostics. */
  getState(): WarChipSnapshot {
    return getChipState(getWarChipHost(this));
  }

  /**
   * Local-only diagnostics snapshot (timings, events, warnings and state).
   * Never sends data anywhere; warnings are collected only when diagnostics are enabled.
   */
  diagnostics(options: { emit?: boolean } = {}): WarChipDiagnostics {
    return getChipDiagnostics(getWarChipHost(this), options);
  }
}
