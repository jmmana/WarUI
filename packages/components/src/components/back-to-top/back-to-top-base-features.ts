import { type WarBackToTopLogEntry, type WarBackToTopSnapshot, type WarBackToTopDiagnostics, observeBackToTopVisibility, observeBackToTopSize } from './back-to-top-reliability.js';
import type { WarBackToTopReason } from './appearance.js';
import { getBackToTopHost } from './back-to-top-host.js';
import { BackToTopBaseDiagnostics } from './back-to-top-base-diagnostics.js';

/** Feature loading, snapshots and observers of the back-to-top button. */
export abstract class BackToTopBaseFeatures extends BackToTopBaseDiagnostics {
  private get hasLoadingFeature(): boolean {
    const host = getBackToTopHost(this);
    return Object.values(host.featureStates).includes('loading');
  }
  private syncFeatures(): void {
    const host = getBackToTopHost(this);
    host.featureStates = Object.fromEntries(
      [...host.features].map(([name, feature]) => [name, feature.state]),
    );
  }
  /** Recent `war-*` events in chronological order. Empty when test hooks are disabled. */
  get eventLog(): readonly WarBackToTopLogEntry[] {
    const host = getBackToTopHost(this);
    return host.log.entries;
  }
  /** Complete plain-object snapshot of the component's public state for tests and diagnostics. */
  getState(): WarBackToTopSnapshot {
    const host = getBackToTopHost(this);
    return {
      health: this.health,
      shown: host.isShownState,
      reason: host.lastReason,
      label: host.label,
      position: host.position,
      mode: host.mode,
      size: host.size,
      scrollDirection: host.scrollDirection,
      badge: host.badge,
      progress: host.progress,
      ratio: host.ratio,
      disabled: host.disabled,
      loading: host.loading,
      invalid: host.invalid || host.invalidValue,
      partial: host.partial,
      paused: host.pausedState,
      animated: host.animated,
      tooltipOpen: host.isTooltipOpen,
      confirming: host.isConfirming,
      summarised: this.badgeSummary.summarised,
      compact: host.compact,
      partsReady: host.partsReady,
      connected: this.isConnected,
      locale: host.effectiveLocale,
      direction: host.direction,
      error: host.errorInfo,
      features: this.featureList,
      perf: this.perf,
    };
  }
  /**
   * Local-only diagnostics snapshot (timings, events, warnings and state).
   * Never sends data anywhere; warnings are collected only when diagnostics are enabled.
   */
  diagnostics(options: { emit?: boolean } = {}): WarBackToTopDiagnostics {
    const host = getBackToTopHost(this);
    const report: WarBackToTopDiagnostics = {
      perf: this.perf,
      events: host.log.entries,
      warnings: host.diagnosticsOn ? host.warnings.entries : [],
      state: this.getState(),
      localOnly: true,
      enabled: host.diagnosticsOn,
    };
    if (options.emit && host.diagnosticsOn)
      host.emit('back-to-top-diagnostics', report);
    return report;
  }
  private readonly handleFocusIn = (): void => {
    const host = getBackToTopHost(this);
    host.isHoldingFocus = true;
  };
  private readonly handleFocusOut = (): void => {
    const host = getBackToTopHost(this);
    host.isHoldingFocus = false;
  };
  private syncObservers(): void {
    const host = getBackToTopHost(this);
    if (!this.isConnected) {
      this.closeObservers();
      return;
    }
    if (host.lazyParts && !host.partsReady) {
      if (!host.stopVisible) {
        host.stopVisible = observeBackToTopVisibility(this, (visible) => {
          if (visible) {
            host.partsReady = true;
            host.stopVisible?.();
            host.stopVisible = undefined;
          }
        });
        if (host.partsReady) {
          host.stopVisible?.();
          host.stopVisible = undefined;
        }
      }
    } else if (host.stopVisible) {
      host.stopVisible();
      host.stopVisible = undefined;
    }
    if (host.resizeMode === 'observe' || host.resizeMode === 'adapt') {
      if (!host.stopSize) {
        host.stopSize = observeBackToTopSize(this, (size) => {
          // Hidden containers report 0x0 and perform no work.
          if (size.width === 0 && size.height === 0) return;
          if (
            host.lastSize &&
            host.lastSize.width === size.width &&
            host.lastSize.height === size.height
          ) {
            return;
          }
          host.lastSize = size;
          host.compact =
            host.resizeMode === 'adapt' &&
            host.minSize > 0 &&
            size.width < host.minSize;
        });
      }
    } else if (host.stopSize) {
      host.stopSize();
      host.stopSize = undefined;
    }
  }
  private closeObservers(): void {
    const host = getBackToTopHost(this);
    host.stopVisible?.();
    host.stopVisible = undefined;
    host.stopSize?.();
    host.stopSize = undefined;
  }
  /** Read-only: whether the button is currently shown. */
  get shown(): boolean {
    const host = getBackToTopHost(this);
    return host.isShownState;
  }
  /** Read-only: why the button is shown or hidden. */
  get reason(): WarBackToTopReason {
    const host = getBackToTopHost(this);
    return host.lastReason;
  }
  override connectedCallback(): void {
    const host = getBackToTopHost(this);
    super.connectedCallback();
    this.addEventListener('focusin', this.handleFocusIn);
    this.addEventListener('focusout', this.handleFocusOut);
    this.ownerDocument.addEventListener('keydown', host.handleShortcut);
    this.ownerDocument.addEventListener('war-route-change', host.handleRouteChange);
    this.ownerDocument.addEventListener('war-export-start', host.handleExportStart);
    this.ownerDocument.addEventListener('war-export-end', host.handleExportEnd);
    host.view?.addEventListener('popstate', host.handleRouteChange);
    this.setAttribute('data-state', host.isShownState ? 'shown' : 'hidden');
    if (host.lazyParts) host.partsReady = false;
    this.syncObservers();
    if (this.hasUpdated) this.requestUpdate();
  }
  override click(): void {
    this.renderRoot.querySelector<HTMLElement>('[part=base]')?.click();
  }
  override focus(options?: FocusOptions): void {
    this.renderRoot.querySelector<HTMLElement>('[part=base]')?.focus(options);
  }
}
