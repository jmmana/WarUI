import { activeClock, effectiveBudget, isMotionReduced, perf, errorState, eventLog, paused, featureList, health, summarised, windowedButtons, recordRender } from './button-group-metrics.js';
import type {
  WarButtonGroupClock,
  WarButtonGroupPerf,
  WarButtonGroupErrorState,
  WarButtonGroupLogEntry,
  WarButtonGroupFeature,
  WarButtonGroupHealth,
  WarButtonGroupSnapshot,
  WarButtonGroupDiagnostics,
} from './button-group-reliability.js';
import { getButtonGroupHost } from './button-group-host.js';
import { buttons } from './button-group-layout-state.js';
import { recordWarning } from './button-group-metrics.js';
import { releaseObservers, syncObservers, restoreFocusIfInside, applyButtonFormatter, reportError, captureError, retry, pause, resume, updateData, destroy, registerFeature, loadFeature, getFeatureResult } from './button-group-error-recovery.js';
import { getState, diagnostics, stateGuidance } from './button-group-metrics.js';
import type { WarButtonGroup } from './war-button-group.js';
import { ButtonGroupToolbarBase } from './button-group-base-toolbar.js';

/** Holds the clock, budget, perf, event log, error, feature and diagnostics handling of the button group. */
export class ButtonGroupDiagnosticsBase extends ButtonGroupToolbarBase {
  protected get activeClock(): WarButtonGroupClock {
    return activeClock(getButtonGroupHost(this));
  }

  protected get effectiveBudget(): number {
    return effectiveBudget(getButtonGroupHost(this));
  }

  /** True when animation is disabled via `animated="false"` or `prefers-reduced-motion: reduce`. */
  get isMotionReduced(): boolean {
    return isMotionReduced(getButtonGroupHost(this));
  }

  /** Render timing metrics against `renderBudget`. */
  get perf(): WarButtonGroupPerf {
    return perf(getButtonGroupHost(this));
  }

  /** Current error captured by the local error boundary, if any. */
  get errorState(): WarButtonGroupErrorState | undefined {
    return errorState(getButtonGroupHost(this));
  }

  /** Recent events recorded when `WarButtonGroup.testHooks` is enabled. */
  get eventLog(): readonly WarButtonGroupLogEntry[] {
    return eventLog(getButtonGroupHost(this));
  }

  /** Whether incremental updates are currently paused. */
  get paused(): boolean {
    return paused(getButtonGroupHost(this));
  }

  /** Registered lazy features and their loading states. */
  get featureList(): WarButtonGroupFeature[] {
    return featureList(getButtonGroupHost(this));
  }

  /** Current health / data state of the group. */
  get health(): WarButtonGroupHealth {
    return health(getButtonGroupHost(this));
  }

  /** Whether the button list is currently summarised by `maxPoints`. */
  get summarised(): boolean {
    return summarised(getButtonGroupHost(this));
  }

  protected windowedButtons(buttons: readonly HTMLElement[]) {
    return windowedButtons(getButtonGroupHost(this), buttons);
  }

  protected recordRender(): void {
    recordRender(getButtonGroupHost(this));
  }

  protected recordWarning(message: string): void {
    recordWarning(getButtonGroupHost(this), message);
  }

  protected releaseObservers(): void {
    releaseObservers(getButtonGroupHost(this));
  }

  protected syncObservers(): void {
    syncObservers(getButtonGroupHost(this));
  }

  protected restoreFocusIfInside(): void {
    restoreFocusIfInside(getButtonGroupHost(this));
  }

  protected applyButtonFormatter(button: HTMLElement): void {
    applyButtonFormatter(getButtonGroupHost(this), button);
  }

  /** Captures a fault into the local error boundary and emits `war-button-group-error`. */
  reportError(source: string, error: unknown, recoverable = true): void {
    reportError(getButtonGroupHost(this), source, error, recoverable);
  }

  protected captureError(
    source: string,
    error: unknown,
    recoverable: boolean,
  ): void {
    captureError(getButtonGroupHost(this), source, error, recoverable);
  }

  /** Clears the current error boundary state and schedules a recovery render. */
  retry(): boolean {
    return retry(getButtonGroupHost(this));
  }

  /** Pauses rendering; intermediate property updates coalesce until `resume()`. */
  pause(): void {
    pause(getButtonGroupHost(this));
  }

  /** Resumes rendering and flushes any coalesced updates in a single frame. */
  resume(): void {
    resume(getButtonGroupHost(this));
  }

  /** Applies whitelisted property updates incrementally without recreating DOM elements. */
  updateData(patch: Record<string, unknown>): Promise<boolean> {
    return updateData(getButtonGroupHost(this), patch);
  }

  /** Releases all timers, observers, buffers and removes the element cleanly. Idempotent. */
  destroy(): void {
    destroy(getButtonGroupHost(this));
  }

  /** Registers a lazily loaded optional feature (such as export or editor). */
  registerFeature(name: string, loader: () => Promise<unknown>): void {
    registerFeature(getButtonGroupHost(this), name, loader);
  }

  /** Loads a registered feature once on demand, showing a polite placeholder while loading. */
  loadFeature(name: string): Promise<boolean> {
    return loadFeature(getButtonGroupHost(this), name);
  }

  /** Returns the loaded module/value of a lazily loaded feature, if ready. */
  getFeatureResult(name: string): unknown {
    return getFeatureResult(getButtonGroupHost(this), name);
  }

  /** Complete plain-object state snapshot for unit and end-to-end tests. */
  getState(): WarButtonGroupSnapshot {
    return getState(getButtonGroupHost(this));
  }

  /** Returns local-only diagnostics; off by default in production and never transmitted. */
  diagnostics(options: { emit?: boolean } = {}): WarButtonGroupDiagnostics {
    return diagnostics(getButtonGroupHost(this), options);
  }

  protected stateGuidance(): string {
    return stateGuidance(getButtonGroupHost(this));
  }
}
