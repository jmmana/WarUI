import type { WarBadgeErrorState, WarBadgeErrorDetail, WarBadgeLogEntry, WarBadgeSnapshot, WarBadgeDiagnostics } from './badge-types.js';
import type { WarBadgeFeatureState, WarBadgeFeature } from './reliability.js';
import { getBadgeHost } from './badge-host.js';
import { BadgeBaseHandlers } from './badge-base-handlers.js';

/** Fault, feature and snapshot reporting of the badge. */
export abstract class BadgeBaseDiagnostics extends BadgeBaseHandlers {
  /** What went wrong last, or `undefined`. */
  get errorState(): WarBadgeErrorState | undefined {
    const host = getBadgeHost(this);
    return host.errorInfo;
  }
  private handleFault(source: string, error: unknown): void {
    const host = getBadgeHost(this);
    host.pendingFault = { source, error };
    queueMicrotask(() => this.emitFault());
  }
  private emitFault(): void {
    const host = getBadgeHost(this);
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
    host.emitWarning(`${fault.source} fault: ${message}`);
    if (!same)
      host.emit<WarBadgeErrorDetail>('error', {
        source: fault.source,
        error: fault.error,
        recoverable: true,
      });
  }
  /** Clears the error state and renders again; returns true when there was an error. */
  retry(): boolean {
    const host = getBadgeHost(this);
    const had = host.errorInfo !== undefined;
    host.errorInfo = undefined;
    host.pendingFault = undefined;
    host.faultCount = 0;
    this.requestUpdate();
    return had;
  }
  /** Registers a rarely used feature; it loads on first use (`loadFeature`) or at once when `lazy` is false. */
  registerFeature(name: string, loader: () => Promise<unknown>): void {
    const host = getBadgeHost(this);
    host.features.set(name, { loader, state: 'idle', loads: 0 });
    this.syncFeatures();
    if (!host.lazy) void this.loadFeature(name);
  }
  /** Loads a feature once; concurrent calls share the load. Resolves to true when it is ready. */
  async loadFeature(name: string): Promise<boolean> {
    const host = getBadgeHost(this);
    const feature = host.features.get(name);
    if (!feature) return false;
    if (feature.state === 'ready') return true;
    if (!feature.promise) {
      feature.state = 'loading';
      feature.loads += 1;
      this.syncFeatures();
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
        .finally(() => this.syncFeatures());
    }
    await feature.promise;
    return (feature.state as WarBadgeFeatureState) === 'ready';
  }
  /** The registered features and their load state. */
  get featureList(): WarBadgeFeature[] {
    const host = getBadgeHost(this);
    return [...host.features].map(([name, f]) => ({
      name,
      state: f.state,
      loads: f.loads,
    }));
  }
  private syncFeatures(): void {
    const host = getBadgeHost(this);
    host.featureStates = Object.fromEntries(
      [...host.features].map(([name, f]) => [name, f.state]),
    );
  }
  /** Recent events (`war-*`) in order, newest last. Empty when `testHooks` is off. */
  get eventLog(): readonly WarBadgeLogEntry[] {
    const host = getBadgeHost(this);
    return host.log.entries;
  }
  /** The complete public state in one plain object. */
  getState(): WarBadgeSnapshot {
    const host = getBadgeHost(this);
    const info = host.content;
    return {
      health: this.health,
      display: info.display,
      full: info.full,
      value: host.value,
      count: host.count,
      text: host.text,
      status: host.status,
      variant: host.variant,
      disabled: host.disabled,
      dismissed: host.dismissed,
      loading: host.loading,
      paused: host.paused,
      summarised: host.maxPoints > 0 && (info.count ?? 0) > host.maxPoints,
      compact: host.isCompact,
      partsReady: host.isPartsReady,
      connected: this.isConnected,
      error: host.errorInfo,
      features: this.featureList,
      perf: this.perf,
    };
  }
  /** Local timings, events and warnings for debugging. Warnings are kept only when diagnostics are on. */
  diagnostics(): WarBadgeDiagnostics {
    const host = getBadgeHost(this);
    return {
      perf: this.perf,
      events: host.log.entries,
      warnings: host.diagnosticsOn ? host.warnings.entries : [],
      state: this.getState(),
    };
  }
}
