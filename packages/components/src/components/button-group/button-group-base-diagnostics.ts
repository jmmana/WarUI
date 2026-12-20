import { getActiveClock, getEffectiveBudget, isMotionReduced, getPerf, getErrorState, getEventLog, isButtonGroupPaused, getFeatureList, getHealth, isSummarised, getWindowedButtons, emitRender } from './button-group-metrics.js';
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
import { emitWarning } from './button-group-metrics.js';
import { applyReleaseObservers, syncObservers, applyRestoreFocusIfInside, applyButtonFormatter, emitError, applyCaptureError, applyRetry, applyPause, applyResume, updateData, applyDestroy, applyRegisterFeature, loadFeature, getFeatureResult } from './button-group-error-recovery.js';
import { getState, getDiagnostics, getStateGuidance } from './button-group-metrics.js';
import { ButtonGroupToolbarBase } from './button-group-base-toolbar.js';

/** Holds the clock, budget, perf, event log, error, feature and diagnostics handling of the button group. */
export class ButtonGroupDiagnosticsBase extends ButtonGroupToolbarBase {
  protected get activeClock(): WarButtonGroupClock {
    return getActiveClock(getButtonGroupHost(this));
  }

  protected get effectiveBudget(): number {
    return getEffectiveBudget(getButtonGroupHost(this));
  }

  /** True when animation is disabled via `animated="false"` or `prefers-reduced-motion: reduce`. */
  get isMotionReduced(): boolean {
    return isMotionReduced(getButtonGroupHost(this));
  }

  /** Render timing metrics against `renderBudget`. */
  get perf(): WarButtonGroupPerf {
    return getPerf(getButtonGroupHost(this));
  }

  /** Current error captured by the local error boundary, if any. */
  get errorState(): WarButtonGroupErrorState | undefined {
    return getErrorState(getButtonGroupHost(this));
  }

  /** Recent events recorded when `WarButtonGroup.testHooks` is enabled. */
  get eventLog(): readonly WarButtonGroupLogEntry[] {
    return getEventLog(getButtonGroupHost(this));
  }

  /** Whether incremental updates are currently paused. */
  get paused(): boolean {
    return isButtonGroupPaused(getButtonGroupHost(this));
  }

  /** Registered lazy features and their loading states. */
  get featureList(): WarButtonGroupFeature[] {
    return getFeatureList(getButtonGroupHost(this));
  }

  /** Current health / data state of the group. */
  get health(): WarButtonGroupHealth {
    return getHealth(getButtonGroupHost(this));
  }

  /** Whether the button list is currently summarised by `maxPoints`. */
  get summarised(): boolean {
    return isSummarised(getButtonGroupHost(this));
  }

  protected windowedButtons(buttons: readonly HTMLElement[]) {
    return getWindowedButtons(getButtonGroupHost(this), buttons);
  }

  protected recordRender(): void {
    emitRender(getButtonGroupHost(this));
  }

  protected recordWarning(message: string): void {
    emitWarning(getButtonGroupHost(this), message);
  }

  protected releaseObservers(): void {
    applyReleaseObservers(getButtonGroupHost(this));
  }

  protected syncObservers(): void {
    syncObservers(getButtonGroupHost(this));
  }

  protected restoreFocusIfInside(): void {
    applyRestoreFocusIfInside(getButtonGroupHost(this));
  }

  protected applyButtonFormatter(button: HTMLElement): void {
    applyButtonFormatter(getButtonGroupHost(this), button);
  }

  /** Captures a fault into the local error boundary and emits `war-button-group-error`. */
  reportError(source: string, error: unknown, recoverable = true): void {
    emitError(getButtonGroupHost(this), source, error, recoverable);
  }

  protected captureError(
    source: string,
    error: unknown,
    recoverable: boolean,
  ): void {
    applyCaptureError(getButtonGroupHost(this), source, error, recoverable);
  }

  /** Clears the current error boundary state and schedules a recovery render. */
  retry(): boolean {
    return applyRetry(getButtonGroupHost(this));
  }

  /** Pauses rendering; intermediate property updates coalesce until `resume()`. */
  pause(): void {
    applyPause(getButtonGroupHost(this));
  }

  /** Resumes rendering and flushes any coalesced updates in a single frame. */
  resume(): void {
    applyResume(getButtonGroupHost(this));
  }

  /** Applies whitelisted property updates incrementally without recreating DOM elements. */
  updateData(patch: Record<string, unknown>): Promise<boolean> {
    return updateData(getButtonGroupHost(this), patch);
  }

  /** Releases all timers, observers, buffers and removes the element cleanly. Idempotent. */
  destroy(): void {
    applyDestroy(getButtonGroupHost(this));
  }

  /** Registers a lazily loaded optional feature (such as export or editor). */
  registerFeature(name: string, loader: () => Promise<unknown>): void {
    applyRegisterFeature(getButtonGroupHost(this), name, loader);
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
    return getDiagnostics(getButtonGroupHost(this), options);
  }

  protected stateGuidance(): string {
    return getStateGuidance(getButtonGroupHost(this));
  }
}
