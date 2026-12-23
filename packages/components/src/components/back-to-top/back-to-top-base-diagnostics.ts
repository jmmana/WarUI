import { type WarBackToTopClock, systemBackToTopClock, type WarBackToTopTestPart, warBackToTopTestHooks, DEFAULT_BACK_TO_TOP_RENDER_BUDGET_MS, type WarBackToTopPerf, type WarBackToTopCountSummary, summariseBackToTopCount, type WarBackToTopWindowResult, windowBackToTopSections, type WarBackToTopHealth, type WarBackToTopErrorState, type WarBackToTopErrorDetail, type WarBackToTopFeatureState, type WarBackToTopFeature } from './back-to-top-reliability.js';
import { getBackToTopHost, getBackToTopClass } from './back-to-top-host.js';
import { BackToTopBaseState } from './back-to-top-base-state.js';

/** Timers, events, pause and diagnostics of the back-to-top button. */
export abstract class BackToTopBaseDiagnostics extends BackToTopBaseState {
  abstract formatMessage(key: string, values?: Record<string, string>): string;

  private get activeClock(): WarBackToTopClock {
    const host = getBackToTopHost(this);
    return host.clock ?? systemBackToTopClock;
  }
  private get diagnosticsOn(): boolean {
    const host = getBackToTopHost(this);
    return host.diagnosticsEnabled || getBackToTopClass(this).diagnosticsEnabled;
  }
  private emitWarning(message: string): void {
    const host = getBackToTopHost(this);
    if (this.diagnosticsOn) host.warnings.push(message);
  }
  private getTestId(part: WarBackToTopTestPart): string | undefined {
    return warBackToTopTestHooks.testId(part);
  }
  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    const host = getBackToTopHost(this);
    if (getBackToTopClass(this).testHooks) {
      host.log.push({
        type: `war-${name}`,
        detail,
        at: this.activeClock.now(),
      });
    }
    return super.emit(name, detail, options);
  }
  private get budget(): number {
    const host = getBackToTopHost(this);
    const value = Number(host.renderBudget);
    return Number.isFinite(value) && value > 0
      ? value
      : DEFAULT_BACK_TO_TOP_RENDER_BUDGET_MS;
  }
  /** Render timing counters since the element was created. */
  get perf(): WarBackToTopPerf {
    const host = getBackToTopHost(this);
    const { renders, totalMs, lastMs, maxMs, overBudget, layoutReads } =
      host.stats;
    return {
      renders,
      lastMs,
      maxMs,
      averageMs: renders === 0 ? 0 : totalMs / renders,
      budgetMs: this.budget,
      overBudget,
      layoutReads,
    };
  }
  /** True when rendering and scroll evaluation are paused via `pause()`. */
  get paused(): boolean {
    const host = getBackToTopHost(this);
    return host.pausedState;
  }
  /** Suspends rendering and scroll evaluation; changes made while paused flush on `resume()`. */
  pause(): void {
    const host = getBackToTopHost(this);
    host.pausedState = true;
    this.setAttribute('paused', '');
  }
  /** Resumes rendering and flushes changes coalesced while paused in one render. */
  resume(): void {
    const host = getBackToTopHost(this);
    host.pausedState = false;
    this.removeAttribute('paused');
    this.requestUpdate();
    if (this.isConnected) host.syncVisibility();
  }
  /** Applies multiple property changes in one batched render; unknown keys are ignored. */
  updateData(changes: Readonly<Record<string, unknown>>): Promise<boolean> {
    const known = Object.fromEntries(getBackToTopClass(this).elementProperties);
    for (const [name, value] of Object.entries(changes)) {
      if (known[name] && !known[name].state) {
        (this as unknown as Record<string, unknown>)[name] = value;
      } else {
        this.emitWarning(`updateData ignored unknown property "${name}".`);
      }
    }
    return this.updateComplete;
  }
  /** Removes the element, clears timers/observers/logs and restores focus to `focusReturn`. */
  destroy(): void {
    const host = getBackToTopHost(this);
    let focused = host.isHoldingFocus;
    if (!focused) {
      try {
        focused = this.matches(':focus-within');
      } catch {
        focused = false;
      }
    }
    this.closeTimers();
    host.active?.stop('removed');
    host.unbind?.();
    host.closeObservers();
    host.instanceStyle?.remove();
    host.instanceStyle = undefined;
    host.log.clear();
    host.warnings.clear();
    this.remove();
    if (focused && host.focusReturn?.isConnected) host.focusReturn.focus();
  }
  private closeTimers(): void {
    const host = getBackToTopHost(this);
    if (host.tooltipTimer !== undefined) {
      this.activeClock.clearTimeout(host.tooltipTimer);
      host.tooltipTimer = undefined;
    }
    if (host.delayTimer !== undefined) {
      this.activeClock.clearTimeout(host.delayTimer);
      host.delayTimer = undefined;
    }
    if (host.frame !== undefined) {
      host.view?.cancelAnimationFrame?.(host.frame);
      host.frame = undefined;
    }
  }
  /** Summarisation details for `badge` when `maxPoints > 0`. */
  get badgeSummary(): WarBackToTopCountSummary {
    const host = getBackToTopHost(this);
    return summariseBackToTopCount(host.badge, {
      maxPoints: host.maxPoints,
      sampling: host.sampling,
      locale: host.effectiveLocale,
    });
  }
  /** Windows or samples matched sections when `maxPoints > 0`. */
  windowedSections(): WarBackToTopWindowResult<Element> {
    const host = getBackToTopHost(this);
    const all = host.sections ? host.getAllMatches(host.sections) : [];
    return windowBackToTopSections(all, {
      maxPoints: host.maxPoints,
      offset: host.windowOffset,
      method: host.sampling === 'window' ? 'window' : 'sample',
    });
  }
  /** Current view/data health state: `ready`, `empty`, `loading`, `partial`, `invalid` or `error`. */
  get health(): WarBackToTopHealth {
    const host = getBackToTopHost(this);
    if (host.errorInfo) return 'error';
    if (host.loading) return 'loading';
    if (host.invalid || host.invalidValue) return 'invalid';
    if (host.partial) return 'partial';
    if (
      host.emptyMessage.trim() ||
      (host.sections && host.getAllMatches(host.sections).length === 0)
    ) {
      return 'empty';
    }
    return 'ready';
  }
  /** Last contained runtime fault, or `undefined` when healthy. */
  get errorState(): WarBackToTopErrorState | undefined {
    const host = getBackToTopHost(this);
    return host.errorInfo;
  }
  private handleFault(source: string, error: unknown): void {
    const host = getBackToTopHost(this);
    host.pendingFault = { source, error };
    queueMicrotask(() => this.emitFault());
  }
  private emitFault(): void {
    const host = getBackToTopHost(this);
    const fault = host.pendingFault;
    if (!fault) return;
    host.pendingFault = undefined;
    host.faultCount += 1;
    const message =
      fault.error instanceof Error ? fault.error.message : String(fault.error);
    const same =
      host.errorInfo?.source === fault.source &&
      host.errorInfo.message === message;
    host.errorInfo = {
      source: fault.source,
      message,
      count: host.faultCount,
    };
    this.emitWarning(`${fault.source} fault: ${message}`);
    host.announce(this.formatMessage('backToTopError', { message }));
    if (!same) {
      this.emit<WarBackToTopErrorDetail>('back-to-top-error', {
        source: fault.source,
        message,
        error: fault.error,
        recoverable: true,
      });
    }
  }
  /** Reports an external/handler fault into the error boundary so the button stays recoverable. */
  reportError(source: string, error: unknown): void {
    this.handleFault(source, error);
  }
  /** Clears the contained error state and re-renders; returns true when an error was cleared. */
  retry(): boolean {
    const host = getBackToTopHost(this);
    const had = host.errorInfo !== undefined;
    host.errorInfo = undefined;
    host.pendingFault = undefined;
    host.faultCount = 0;
    this.requestUpdate();
    return had;
  }
  /** Registers a rarely used feature; loads on first `loadFeature()` call when `lazy` is true. */
  registerFeature(name: string, loader: () => Promise<unknown>): void {
    const host = getBackToTopHost(this);
    host.features.set(name, { loader, state: 'idle', loads: 0 });
    host.syncFeatures();
    if (!host.lazy) void this.loadFeature(name);
  }
  /** Loads a registered feature once; concurrent calls share the promise. Resolves true when ready. */
  async loadFeature(name: string): Promise<boolean> {
    const host = getBackToTopHost(this);
    const feature = host.features.get(name);
    if (!feature) return false;
    if (feature.state === 'ready') return true;
    if (!feature.promise) {
      feature.state = 'loading';
      feature.loads += 1;
      host.syncFeatures();
      feature.promise = Promise.resolve()
        .then(() => feature.loader())
        .then((result) => {
          feature.result = result;
          feature.state = 'ready';
        })
        .catch((error: unknown) => {
          feature.state = 'failed';
          feature.promise = undefined;
          this.handleFault(`feature:${name}`, error);
        })
        .finally(() => host.syncFeatures());
    }
    await feature.promise;
    return (feature.state as WarBackToTopFeatureState) === 'ready';
  }
  /** Returns the loaded module/value for a feature, or `undefined` if not ready. */
  getFeatureResult(name: string): unknown {
    const host = getBackToTopHost(this);
    const feature = host.features.get(name);
    return feature?.state === 'ready' ? feature.result : undefined;
  }
  /** Metadata for all registered lazy features. */
  get featureList(): WarBackToTopFeature[] {
    const host = getBackToTopHost(this);
    return [...host.features].map(([name, feature]) => ({
      name,
      state: feature.state,
      loads: feature.loads,
    }));
  }
}
