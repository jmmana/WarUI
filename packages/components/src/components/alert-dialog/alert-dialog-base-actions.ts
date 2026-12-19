import type { WarAlertDialog } from './war-alert-dialog.js';
import type * as Timers from './features/timers.js';
import type { WarAlertDialogReason } from './alert-dialog-types.js';
import { getAlertDialogHost } from './alert-dialog-host.js';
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

  private isValid(): boolean {
    const host = getAlertDialogHost(this);
    const forms = [
      ...this.querySelectorAll('form'),
      ...(host.form
        ? [this.ownerDocument.getElementById(host.form) as HTMLFormElement]
        : []),
    ];
    return forms.every((form) => !form || form.reportValidity());
  }

  /** Runs the confirm flow, as the Confirm button does. */
  async confirm(): Promise<void> {
    const host = getAlertDialogHost(this);
    if (host.isRunning || host.loading || this.blocked || !this.isValid()) return;
    if (host.step < host.steps.length - 1) {
      host.step++;
      return;
    }
    if (!this.emit('confirm', host.getResult('confirm'), { cancelable: true }))
      return;
    if (!(await this.handleConfirmAction())) return;
    await this.handleConfirm();
  }

  /** Runs `confirmAction` and reports whether it succeeded. */
  private async handleConfirmAction(): Promise<boolean> {
    const host = getAlertDialogHost(this);
    host.isRunning = true;
    host.failure = '';
    try {
      if (host.confirmAction) {
        host.loading = true;
        await host.confirmAction({
          progress: (value, label = '') => {
            host.progressValue = value;
            host.progressLabel = label;
            this.requestUpdate();
          },
          value: host.value,
          selected: host.getResult('confirm').selected,
        });
      }
    } catch (error) {
      host.loading = false;
      host.progressValue = -1;
      host.failure =
        host.errorMessage ||
        (error instanceof Error ? error.message : host.getText().failed);
      this.requestUpdate();
      this.emit('confirm-error', { error });
      return false;
    } finally {
      host.isRunning = false;
    }
    return true;
  }

  /** Stores the remembered choice, closes and runs the after-confirm steps. */
  private async handleConfirm(): Promise<void> {
    const host = getAlertDialogHost(this);
    host.loading = false;
    host.progressValue = -1;
    if (host.isRemember && host.rememberKey)
      host.applyValue()?.setItem(host.rememberKey, '1');
    if (host.sessionSeconds) this.emit('extend', {});
    const result = host.getResult('confirm');
    this.handleValue('confirm');
    if (host.open) return;
    if (host.form)
      (
        this.ownerDocument.getElementById(host.form) as HTMLFormElement | null
      )?.requestSubmit();
    this.emit('after-confirm', result);
    await host.afterConfirmAction?.(result);
    this.feature<typeof Timers>('timers')?.applyUndo(this as unknown as WarAlertDialog, result);
  }

  private async applySecondary(): Promise<void> {
    const host = getAlertDialogHost(this);
    if (host.loading || !this.emit('secondary', null, { cancelable: true }))
      return;
    await host.secondaryAction?.();
    this.handleValue('secondary');
  }
}
