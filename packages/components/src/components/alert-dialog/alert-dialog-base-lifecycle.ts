import type { WarAlertDialog } from './war-alert-dialog.js';
import type * as Coordination from './features/coordination.js';
import type * as Timers from './features/timers.js';
import { devWarn } from '../../base/dev-warn.js';
import { getAlertDialogHost } from './alert-dialog-host.js';
import { AlertDialogBaseMotion } from './alert-dialog-base-motion.js';

/** Opening, closing and focus handling of the alert dialog. */
export abstract class AlertDialogBaseLifecycle extends AlertDialogBaseMotion {
  /** Development warnings; silent unless `setDevMode(true)` was called. */
  private applyDiagnose(): void {
    const host = getAlertDialogHost(this);
    const warn = (message: string) => devWarn('war-alert-dialog', message);
    const named = host.heading || this.querySelector('[slot="title"]');
    if (!named) warn('set heading so the dialog has an accessible name.');
    if (/^(ok|yes)$/i.test(host.confirmLabel?.trim() ?? ''))
      warn('name the action in confirm-label, for example "Delete project".');
    if (host.intent === 'danger' && host.closeOnBackdrop)
      warn('a danger dialog should not close on a backdrop click.');
  }

  private async applyEntered(): Promise<void> {
    const host = getAlertDialogHost(this);
    this.applyDiagnose();
    const timers = this.feature<typeof Timers>('timers');
    timers?.applyDelay(this as unknown as WarAlertDialog);
    timers?.applySession(this as unknown as WarAlertDialog);
    this.feature<typeof Coordination>('coordination')?.applyAttach(this as unknown as WarAlertDialog);
    await host.modal?.updateComplete;
    if (!host.open) return;
    void host.applyAnimateDialog(true);
    this.requestUpdate();
    await this.updateComplete;
    this.getInitialTarget()?.focus();
    this.emit('after-open', {});
  }

  private applyLeft(): void {
    const host = getAlertDialogHost(this);
    const result = host.getResult(host.reason);
    host.applyRelease();
    host.loading = false;
    this.feature<typeof Timers>('timers')?.applyCooldown(this as unknown as WarAlertDialog);
    const waiting = host.waiting.splice(0);
    const closed = () => {
      this.emit('after-close', {});
      for (const resolve of waiting) resolve(result);
      if (host.unmountOnClose) this.requestUpdate();
    };
    if (!host.isLeaving) {
      void host.modal?.updateComplete.then(closed);
      return;
    }
    void host.applyAnimateDialog(false).then(async () => {
      if (!host.open) {
        host.isLeaving = false;
        this.requestUpdate();
        await this.updateComplete;
        await host.modal?.updateComplete;
        host.animation?.cancel();
      }
      closed();
    });
  }

  /** Selector, among the nodes given to war-modal, of the preferred target. */
  private getInitialSelector(): string {
    const host = getAlertDialogHost(this);
    const target = host.initialFocus;
    if (
      (target === 'input' || target === 'auto') &&
      (host.confirmText || host.promptLabel)
    )
      return '.field';
    if (target === 'confirm' || target === 'cancel') return `[part=${target}]`;
    return host.intent === 'danger' || host.intent === 'warning'
      ? '[part=cancel]'
      : '[part=confirm]';
  }

  private getInitialTarget(): HTMLElement | null | undefined {
    const host = getAlertDialogHost(this);
    if (host.initialFocus === 'close')
      return host.modal?.shadowRoot?.querySelector<HTMLElement>('[part=close]');
    const content =
      host.initialFocus === 'content'
        ? this.querySelector<HTMLElement>(
            'a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])',
          )
        : null;
    return (
      content ??
      this.renderRoot.querySelector<HTMLElement>(this.getInitialSelector())
    );
  }
}
