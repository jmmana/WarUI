import { getAlertInternals } from './alert-internals.js';
import type * as Indicator from './features/indicator.js';
import type * as Queueing from './features/queueing.js';
import { getEffectiveSeverity, getRequestedSeverity } from './alert-theming.js';
import { getAlertHost } from './alert-host.js';
import { severityChanges } from './severity.js';
import { applyReportContentError, handleSlottedError } from './alert-observers.js';
import { AlertTokensBase } from './alert-base-tokens.js';
import type { WarAlert } from './war-alert.js';

/** Holds the lifecycle state, queue and connection members of the alert. */
export class AlertQueueBase extends AlertTokensBase {
  /** Resolved name after severity registration, optional inheritance and fallback. */
  get effectiveSeverity(): string { return getEffectiveSeverity(getAlertHost(this)); }

  protected get requestedSeverity(): string | undefined { return getRequestedSeverity(getAlertHost(this)); }

  override connectedCallback(): void {
    super.connectedCallback();
    severityChanges.addEventListener('change', getAlertHost(this).onSeverityRegistered);
    if (getAlertHost(this).inheritSeverity) getAlertHost(this).severityContext.start();
    this.addEventListener('keydown', getAlertHost(this).onKeyDown);
    this.addEventListener('compositionstart', getAlertHost(this).onCompositionStart);
    this.addEventListener('compositionend', getAlertHost(this).onCompositionEnd);
    this.addEventListener('error', this.onSlottedError, true);
    if (!this.hasUpdated && getAlertHost(this).defaultOpen === false) getAlertHost(this).open = false;
    if (getAlertHost(this).persistent && this.id) {
      try {
        if (localStorage.getItem(`war-alert:dismissed:${this.id}`))
          getAlertHost(this).open = false;
      } catch {
        /* storage may be unavailable */
      }
    }
    this.requestUpdate();
  }

  /** Reports a failure of slotted content and shows the fallback. */
  reportContentError(error: unknown): void { applyReportContentError(getAlertHost(this), error); }

  protected readonly onSlottedError = (event: Event): void => handleSlottedError(getAlertHost(this), event);

  override disconnectedCallback(): void {
    const internals = getAlertInternals(this);
    if (getAlertHost(this).placer?.isMoving) {
      super.disconnectedCallback();
      return;
    }
    getAlertHost(this).releaseResources();
    this.removeEventListener('keydown', getAlertHost(this).onKeyDown);
    this.removeEventListener('compositionstart', getAlertHost(this).onCompositionStart);
    this.removeEventListener('compositionend', getAlertHost(this).onCompositionEnd);
    this.removeEventListener('error', this.onSlottedError, true);
    severityChanges.removeEventListener('change', getAlertHost(this).onSeverityRegistered);
    getAlertHost(this).severityContext.stop();
    clearTimeout(internals.timer);
    clearTimeout(internals.exitTimer);
    internals.timer = undefined;
    internals.armed = false;
    this.feature<typeof Queueing>('queueing')?.leave(this as unknown as WarAlert);
    getAlertHost(this).clearIconListeners();
    this.feature<typeof Indicator>('indicator')?.release(this as unknown as WarAlert);
    super.disconnectedCallback();
  }
}
