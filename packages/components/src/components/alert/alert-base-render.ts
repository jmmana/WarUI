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
  /** Attaches the loaded controllers and prepares the state for the next render. */
  protected override willUpdate(changed: PropertyValues<WarAlert>): void { willUpdate(getAlertHost(this), changed); }

  /** Syncs tokens, auto-close expiry and monitoring after each render. */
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

  /** Dismisses the alert from a dismiss control. */
  protected readonly onDismiss = (): void => handleDismiss(getAlertHost(this));

  protected readonly onSeverityRegistered = (event: Event): void => handleSeverityRegistered(getAlertHost(this), event);

  protected readonly onIconError = (event: Event): void => handleIconError(getAlertHost(this), event);

  protected readonly onIconLoad = (event: Event): void => handleIconLoad(getAlertHost(this), event);

  /** Removes the load and error listeners from the slotted icon images. */
  protected clearIconListeners(): void { applyIconListeners(getAlertHost(this)); }

  /** Listens for load and error on the images slotted as the icon. */
  protected syncIconListeners(): void { syncIconListeners(getAlertHost(this)); }

  protected readonly onIconSlot = (): void => handleIconSlot(getAlertHost(this));

  protected get target(): Element | null { return getTarget(getAlertHost(this)); }

  /** Renders the icon slot with the item image, icon or rail initial. */
  protected renderIcon(defaultIcon: string) { return renderIcon(getAlertHost(this), defaultIcon); }

  /** Spoken name of a severity: the catalogue text for built-in ones, the registered label otherwise. */
  protected severityLabel(name: string, definition: Readonly<WarAlertSeverity>,): string { return getSeverityLabel(getAlertHost(this), name, definition); }

  protected moreLabel(): string { return getMoreLabel(getAlertHost(this)); }

  protected lessLabel(): string { return getLessLabel(getAlertHost(this)); }

  /** Channels that were outside their range and have been clamped. */
  protected clamped(): boolean { return isClamped(getAlertHost(this)); }

  /** Renders the help, reason, group, error and confirmation prompt. */
  protected renderMessages() { return renderMessages(getAlertHost(this)); }

  /** Renders the secondary content slot, hidden while the priority folds it away. */
  protected renderSecondary() { return renderSecondary(getAlertHost(this)); }

  override render() { return render(getAlertHost(this)); }
}
