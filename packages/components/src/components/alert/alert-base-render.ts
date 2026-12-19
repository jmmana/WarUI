import { type PropertyValues } from 'lit';
import { willUpdate } from './alert-observers.js';
import { getAlertHost } from './alert-host.js';
import { getAlertInternals } from './alert-internals.js';
import type * as Actions from './features/actions.js';
import { releaseOpenSlot } from './scheduler.js';
import { alertHistory, dismissedHistory } from './alert-shared-state.js';
import { closeValue, handleDismiss, getTarget } from './alert-visibility.js';
import { handleSeverityRegistered, handleIconError, handleIconLoad, applyIconListeners, syncIconListeners, handleIconSlot, syncIndicator, renderIcon } from './alert-icons.js';
import { type WarAlertSeverity } from './severity.js';
import { getSeverityLabel, getMoreLabel, getLessLabel, isClamped } from './alert-theming.js';
import { renderMessages, renderSecondary } from './alert-render.js';
import { render } from './alert-render-shell.js';
import { AlertQueueBase } from './alert-base-queue.js';
import type { WarAlert } from './war-alert.js';

/** Holds the update, dismissal, icon and render members of the alert. */
export class AlertRenderBase extends AlertQueueBase {
  protected renderStarted = 0;

  protected override willUpdate(changed: PropertyValues<WarAlert>): void { willUpdate(getAlertHost(this), changed); }

  protected override updated(changed: PropertyValues<WarAlert>): void {
    const internals = getAlertInternals(this);
    getAlertHost(this).syncTokens();
    this.feature<typeof Actions>('actions')?.syncExpiry(this as unknown as WarAlert);
    getAlertHost(this).syncValidation();
    getAlertHost(this).syncSizeObserver();
    const visibleNow = getAlertHost(this).open && !getAlertHost(this).getRules?.blocked && !getAlertHost(this).rateLimited;
    if (visibleNow !== getAlertHost(this).wasVisible) {
      getAlertHost(this).wasVisible = visibleNow;
      if (visibleNow) getAlertHost(this).focusOnOpen();
    }
    if (getAlertHost(this).onMetrics && this.renderStarted)
      getAlertHost(this).applyReport('render', this.renderStarted);
    // A slot is held only while the enter sequence runs.
    if (
      getAlertHost(this).maxConcurrentOpen > 0 &&
      visibleNow &&
      (changed.has('open') || changed.has('rateLimited' as keyof WarAlert))
    )
      setTimeout(() => releaseOpenSlot(this), getAlertHost(this).transitionDuration);
    if (
      changed.has('politeness') &&
      changed.get('politeness') !== undefined &&
      getAlertHost(this).politeness === 'assertive'
    )
      getAlertHost(this).reannounce();
    this.syncIndicator();
    this.syncIconListeners();
    alertHistory.limit = Math.max(0, getAlertHost(this).historySize);
    if (
      changed.has('queue') ||
      changed.has('queuePriority') ||
      changed.has('open')
    )
      getAlertHost(this).syncQueue();
    if (changed.has('open')) this.emit('open-change', { open: getAlertHost(this).open });
    if (changed.has('open') && internals.ready) this.applyOpenChange(internals);
    this.syncAutoClose(changed, visibleNow, internals);
    if (!internals.ready) {
      internals.ready = true;
      getAlertHost(this).lifecycle = getAlertHost(this).open ? 'open' : 'closed';
    }
  }

  /** Runs the enter or exit sequence when `open` changes. */
  private applyOpenChange(internals: ReturnType<typeof getAlertInternals>): void {
    if (getAlertHost(this).open) {
      if (getAlertHost(this).syncAcrossTabs && getAlertHost(this).effectiveSeverity === 'error')
        getAlertHost(this).getRules?.broadcast('show');
      getAlertHost(this).setLifecycle('entering');
      this.emit('enter-start', {});
      const done = () => {
        getAlertHost(this).setLifecycle('open');
        this.emit('enter-end', {});
      };
      if (getAlertHost(this).transitionDuration > 0)
        internals.exitTimer = setTimeout(done, getAlertHost(this).transitionDuration);
      else done();
    } else {
      clearTimeout(internals.exitTimer);
      getAlertHost(this).setLifecycle('closed');
      this.emit('exit-end', {});
      this.emit('close', { severity: getAlertHost(this).effectiveSeverity });
      if (!dismissedHistory.includes(this as unknown as WarAlert)) dismissedHistory.push(this as unknown as WarAlert);
      while (dismissedHistory.length > alertHistory.limit) dismissedHistory.shift();
      if (getAlertHost(this).persistent && this.id) {
        try {
          localStorage.setItem(`war-alert:dismissed:${this.id}`, '1');
        } catch {
          /* storage may be unavailable */
        }
      }
    }
  }

  /** Arms or clears the auto-close timer to match whether the alert is running. */
  private syncAutoClose(changed: PropertyValues<WarAlert>, visibleNow: boolean, internals: ReturnType<typeof getAlertInternals>): void {
    const running = getAlertHost(this).open && !getAlertHost(this).waiting && visibleNow;
    if (
      running &&
      (!internals.armed ||
        changed.has('duration') ||
        changed.has('autoClose') ||
        changed.has('durationBySeverity'))
    )
      getAlertHost(this).applyArmTimer();
    else if (!running && internals.armed) {
      clearTimeout(internals.timer);
      internals.timer = undefined;
      internals.armed = false;
    }
  }

  /** Dismisses the message and its indicator. Returns false when closed or canceled. */
  dismiss(): boolean { return closeValue(getAlertHost(this)); }

  protected readonly onDismiss = (): void => handleDismiss(getAlertHost(this));

  protected readonly onSeverityRegistered = (event: Event): void => handleSeverityRegistered(getAlertHost(this), event);

  protected readonly onIconError = (event: Event): void => handleIconError(getAlertHost(this), event);

  protected readonly onIconLoad = (event: Event): void => handleIconLoad(getAlertHost(this), event);

  protected clearIconListeners(): void { applyIconListeners(getAlertHost(this)); }

  protected syncIconListeners(): void { syncIconListeners(getAlertHost(this)); }

  protected readonly onIconSlot = (): void => handleIconSlot(getAlertHost(this));

  protected get target(): Element | null { return getTarget(getAlertHost(this)); }

  protected syncIndicator(): void { syncIndicator(getAlertHost(this)); }

  protected renderIcon(defaultIcon: string) { return renderIcon(getAlertHost(this), defaultIcon); }

  protected severityLabel(name: string, definition: Readonly<WarAlertSeverity>,): string { return getSeverityLabel(getAlertHost(this), name, definition); }

  protected moreLabel(): string { return getMoreLabel(getAlertHost(this)); }

  protected lessLabel(): string { return getLessLabel(getAlertHost(this)); }

  protected clamped(): boolean { return isClamped(getAlertHost(this)); }

  protected renderMessages() { return renderMessages(getAlertHost(this)); }

  protected renderSecondary() { return renderSecondary(getAlertHost(this)); }

  override render() { return render(getAlertHost(this)); }
}
