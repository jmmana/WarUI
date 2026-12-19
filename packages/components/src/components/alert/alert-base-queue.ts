import { getAlertInternals } from './alert-internals.js';
import { queues, updateAlertQueue } from './alert-shared-state.js';
import { getEffectiveSeverity, getRequestedSeverity } from './alert-theming.js';
import { getAlertHost } from './alert-host.js';
import { severityChanges } from './severity.js';
import { applyReportContentError, handleSlottedError } from './alert-observers.js';
import { AlertTokensBase } from './alert-base-tokens.js';
import type { WarAlert } from './war-alert.js';

/** Holds the lifecycle state, queue and connection members of the alert. */
export class AlertQueueBase extends AlertTokensBase {
  protected syncQueue(): void {
    const internals = getAlertInternals(this);
    if (internals.queueName !== getAlertHost(this).queue) {
      if (internals.queueName) {
        queues.get(internals.queueName)?.delete(this as unknown as WarAlert);
        updateAlertQueue(internals.queueName);
      }
      internals.queueName = getAlertHost(this).queue;
      if (getAlertHost(this).queue) {
        if (!queues.has(getAlertHost(this).queue)) queues.set(getAlertHost(this).queue, new Set());
        queues.get(getAlertHost(this).queue)?.add(this as unknown as WarAlert);
      }
    }
    if (getAlertHost(this).queue) updateAlertQueue(getAlertHost(this).queue);
  }

  /** Resolved name after severity registration, optional inheritance and fallback. */
  get effectiveSeverity(): string { return getEffectiveSeverity(getAlertHost(this)); }

  protected get requestedSeverity(): string | undefined { return getRequestedSeverity(getAlertHost(this)); }

  override connectedCallback(): void {
    super.connectedCallback();
    severityChanges.addEventListener('change', getAlertHost(this).handleSeverityRegistered);
    if (getAlertHost(this).inheritSeverity) getAlertHost(this).severityContext.start();
    this.addEventListener('pointerenter', getAlertHost(this).handleEnter);
    this.addEventListener('pointerleave', getAlertHost(this).handleLeave);
    this.addEventListener('focusin', getAlertHost(this).handleFocusIn);
    this.addEventListener('focusout', getAlertHost(this).handleFocusOut);
    this.addEventListener('keydown', getAlertHost(this).handleKeyDown);
    this.addEventListener('compositionstart', getAlertHost(this).handleCompositionStart);
    this.addEventListener('compositionend', getAlertHost(this).handleCompositionEnd);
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
    if (getAlertHost(this).getPlacer?.isMoving) {
      super.disconnectedCallback();
      return;
    }
    getAlertHost(this).applyReleaseResources();
    this.removeEventListener('keydown', getAlertHost(this).handleKeyDown);
    this.removeEventListener('compositionstart', getAlertHost(this).handleCompositionStart);
    this.removeEventListener('compositionend', getAlertHost(this).handleCompositionEnd);
    this.removeEventListener('error', this.onSlottedError, true);
    severityChanges.removeEventListener('change', getAlertHost(this).handleSeverityRegistered);
    getAlertHost(this).severityContext.stop();
    this.removeEventListener('pointerenter', getAlertHost(this).handleEnter);
    this.removeEventListener('pointerleave', getAlertHost(this).handleLeave);
    this.removeEventListener('focusin', getAlertHost(this).handleFocusIn);
    this.removeEventListener('focusout', getAlertHost(this).handleFocusOut);
    clearTimeout(internals.timer);
    clearTimeout(internals.exitTimer);
    internals.timer = undefined;
    internals.armed = false;
    if (internals.queueName) {
      queues.get(internals.queueName)?.delete(this as unknown as WarAlert);
      updateAlertQueue(internals.queueName);
      internals.queueName = '';
    }
    getAlertHost(this).applyIconListeners();
    getAlertHost(this).externalIndicator?.remove();
    getAlertHost(this).externalIndicator = undefined;
    super.disconnectedCallback();
  }
}
