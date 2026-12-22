import type * as Display from './features/display.js';
import { type PropertyValues } from 'lit';
import { willUpdate } from './alert-observers.js';
import { getAlertHost } from './alert-host.js';
import { getAlertInternals } from './alert-internals.js';
import type * as Monitoring from './features/monitoring.js';
import type * as Actions from './features/actions.js';
import type * as Timing from './features/timing.js';
import { alertHistory, dismissedHistory } from './alert-shared-state.js';
import { closeValue, handleDismiss, getTarget } from './alert-visibility.js';
import { handleSeverityRegistered, handleIconError, handleIconLoad, applyIconListeners, syncIconListeners, handleIconSlot, renderIcon } from './alert-icons.js';
import { type WarAlertSeverity } from './severity.js';
import { getSeverityLabel, getMoreLabel, getLessLabel, isClamped } from './alert-theming.js';
import { renderMessages, renderSecondary } from './alert-render.js';
import { render } from './alert-render-shell.js';
import { AlertQueueBase } from './alert-base-queue.js';
import type { WarAlert } from './war-alert.js';

/** Holds the update, dismissal, icon and render members of the alert. */
export class AlertRenderBase extends AlertQueueBase {
  /** Lit pre-update callback. @exception default-path */
  protected override willUpdate(changed: PropertyValues<WarAlert>): void { willUpdate(getAlertHost(this), changed); }

  /** Lit post-update callback. @exception default-path */
  protected override updated(changed: PropertyValues<WarAlert>): void {
    const internals = getAlertInternals(this);
    getAlertHost(this).syncTokens();
    this.feature<typeof Actions>('actions')?.syncExpiry(this as unknown as WarAlert);
    this.feature<typeof Monitoring>('monitoring')?.sync(this as unknown as WarAlert);
    const visibleNow = getAlertHost(this).open && !getAlertHost(this).rules?.blocked && !getAlertHost(this).rateLimited;
    if (visibleNow !== getAlertHost(this).wasVisible) {
      getAlertHost(this).wasVisible = visibleNow;
      if (visibleNow) getAlertHost(this).focusOnOpen();
    }
    // A slot is held only while the enter sequence runs.
    this.feature<typeof Timing>('timing')?.applyHoldSlot(this as unknown as WarAlert, changed, visibleNow);
    if (
      changed.has('politeness') &&
      changed.get('politeness') !== undefined &&
      getAlertHost(this).politeness === 'assertive'
    )
      getAlertHost(this).reannounce();
    this.feature<typeof Display>('display')?.sync(this as unknown as WarAlert);
    this.syncIconListeners();
    alertHistory.limit = Math.max(0, getAlertHost(this).historySize);
    if (
      changed.has('queue') ||
      changed.has('queuePriority') ||
      changed.has('open')
    )
      this.feature<typeof Timing>('timing')?.syncQueue(this as unknown as WarAlert);
    if (changed.has('open')) this.emit('open-change', { open: getAlertHost(this).open });
    if (changed.has('open') && internals.ready) this.applyOpenChange(internals);
    this.feature<typeof Timing>('timing')?.syncAutoClose(this as unknown as WarAlert, changed, visibleNow);
    if (!internals.ready) {
      internals.ready = true;
      getAlertHost(this).lifecycle = getAlertHost(this).open ? 'open' : 'closed';
    }
  }

  /** Runs the enter or exit sequence when `open` changes. */
  private applyOpenChange(internals: ReturnType<typeof getAlertInternals>): void {
    if (getAlertHost(this).open) {
      if (getAlertHost(this).syncAcrossTabs && getAlertHost(this).effectiveSeverity === 'error')
        getAlertHost(this).rules?.broadcast('show');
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

  /** Dismisses the message and its indicator. Returns false when closed or canceled. */
  dismiss(): boolean { return closeValue(getAlertHost(this)); }

  /** Runs the step. @exception default-path */
  protected readonly onDismiss = (): void => handleDismiss(getAlertHost(this));

  protected readonly onSeverityRegistered = (event: Event): void => handleSeverityRegistered(getAlertHost(this), event);

  protected readonly onIconError = (event: Event): void => handleIconError(getAlertHost(this), event);

  protected readonly onIconLoad = (event: Event): void => handleIconLoad(getAlertHost(this), event);

  /** Clear icon listeners. @exception default-path */
  protected clearIconListeners(): void { applyIconListeners(getAlertHost(this)); }

  /** Sync icon listeners. @exception default-path */
  protected syncIconListeners(): void { syncIconListeners(getAlertHost(this)); }

  protected readonly onIconSlot = (): void => handleIconSlot(getAlertHost(this));

  protected get target(): Element | null { return getTarget(getAlertHost(this)); }

  /** Render icon. @exception default-path */
  protected renderIcon(defaultIcon: string) { return renderIcon(getAlertHost(this), defaultIcon); }

  /** Severity label. @exception default-path */
  protected severityLabel(name: string, definition: Readonly<WarAlertSeverity>,): string { return getSeverityLabel(getAlertHost(this), name, definition); }

  protected moreLabel(): string { return getMoreLabel(getAlertHost(this)); }

  protected lessLabel(): string { return getLessLabel(getAlertHost(this)); }

  /** Clamped. @exception default-path */
  protected clamped(): boolean { return isClamped(getAlertHost(this)); }

  /** Render messages. @exception default-path */
  protected renderMessages() { return renderMessages(getAlertHost(this)); }

  /** Render secondary. @exception default-path */
  protected renderSecondary() { return renderSecondary(getAlertHost(this)); }

  override render() { return render(getAlertHost(this)); }
}
