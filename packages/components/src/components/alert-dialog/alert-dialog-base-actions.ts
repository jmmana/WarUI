import type { WarAlertDialogReason } from './alert-dialog-types.js';
import { getAlertDialogHost } from './alert-dialog-host.js';
import { decisions, loadDecisions } from './alert-dialog-decisions.js';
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
  async confirm(): Promise<void> {
    const host = getAlertDialogHost(this);
    const loaded = decisions.module;
    if (loaded) return loaded.applyConfirm(host);
    const late = await loadDecisions();
    // Closed while the code was on its way: there is nothing to confirm.
    if (!host.open) return;
    if (late) return late.applyConfirm(host);
    this.applyLoadError();
  }

  /** Shows the error banner: an action that cannot run must not look done. */
  private applyLoadError(): void {
    const host = getAlertDialogHost(this);
    host.failure = host.errorMessage || host.getText().failed;
    this.requestUpdate();
    this.emit('confirm-error', { error: new Error(host.failure) });
  }

  private async applySecondary(): Promise<void> {
    const loaded = decisions.module ?? (await loadDecisions());
    if (!loaded) return this.applyLoadError();
    return loaded.applySecondary(getAlertDialogHost(this));
  }
}
