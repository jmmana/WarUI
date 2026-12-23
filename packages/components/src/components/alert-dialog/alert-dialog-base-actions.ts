import type { WarAlertDialogReason } from './alert-dialog-types.js';
import { getAlertDialogHost } from './alert-dialog-host.js';
import {
  type Decisions,
  decisions,
  loadDecisions,
} from './alert-dialog-decisions.js';
import { AlertDialogBaseLifecycle } from './alert-dialog-base-lifecycle.js';

/** Confirm, cancel and secondary actions of the alert dialog. */
export abstract class AlertDialogBaseActions extends AlertDialogBaseLifecycle {
  private handleValue(reason: WarAlertDialogReason): void {
    const host = getAlertDialogHost(this);
    if (!host.open) return;
    if (
      !this.emit('open-change', { open: false, reason }, { cancelable: true })
    )
      return;
    host.reason = reason;
    if (host.channel && reason !== 'remote') host.channel.postMessage(reason);
    host.open = false;
    if (['cancel', 'escape', 'backdrop', 'close-button'].includes(reason))
      this.emit('cancel', { reason });
  }

  private handleCancel(reason: WarAlertDialogReason): void {
    const host = getAlertDialogHost(this);
    if (host.loading || (reason === 'cancel' && host.cancelDisabled)) return;
    this.handleValue(reason);
  }

  private get blocked(): boolean {
    const host = getAlertDialogHost(this);
    return (
      host.confirmDisabled ||
      host.waitingDelay > 0 ||
      (!!host.confirmText && host.typed !== host.confirmText) ||
      (!!host.requireCheckbox && !host.isTicked) ||
      (host.checklist.length > 0 &&
        host.excluded.size === host.checklist.length)
    );
  }

  /** Runs the confirm flow, as the Confirm button does. */
  confirm(): Promise<void> {
    const host = getAlertDialogHost(this);
    return this.applyDecision((flows) => flows.applyConfirm(host));
  }

  /**
   * Runs a decision, after its code arrived when needed. Only one press waits
   * for each opening, and closing or reopening the dialog drops it.
   */
  private applyDecision(
    run: (flows: Decisions) => Promise<void>,
  ): Promise<void> {
    const host = getAlertDialogHost(this);
    if (decisions.module) return run(decisions.module);
    if (host.pendingDecision) return host.pendingDecision;
    const pending: Promise<void> = loadDecisions().then((flows) => {
      if (host.pendingDecision !== pending) return;
      host.pendingDecision = undefined;
      if (!flows) return this.applyLoadError();
      host.failure = '';
      return run(flows);
    });
    host.pendingDecision = pending;
    return pending;
  }

  /** Shows the error banner: an action that cannot run must not look done. */
  private applyLoadError(): void {
    const host = getAlertDialogHost(this);
    host.failure = host.errorMessage || host.getText().failed;
    this.requestUpdate();
    this.emit('confirm-error', { error: new Error(host.failure) });
  }

  private applySecondary(): Promise<void> {
    const host = getAlertDialogHost(this);
    return this.applyDecision((flows) => flows.applySecondary(host));
  }
}
