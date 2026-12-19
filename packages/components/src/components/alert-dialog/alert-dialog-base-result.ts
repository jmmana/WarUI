import type { WarAlertDialogReason, WarAlertDialogResult, WarAlertDialogStore } from './alert-dialog-types.js';
import { type WarAlertDialogLabels, warAlertDialogLabels } from './alert-dialog-i18n.js';
import { getAlertDialogHost } from './alert-dialog-host.js';
import { AlertDialogBaseState } from './alert-dialog-base-state.js';

/** Result building, settling, storage, language and timers of the alert dialog. */
export abstract class AlertDialogBaseResult extends AlertDialogBaseState {
  private getResult(reason: WarAlertDialogReason): WarAlertDialogResult {
    const host = getAlertDialogHost(this);
    return {
      confirmed: reason === 'confirm',
      reason,
      value: host.value,
      selected: host.checklist.filter((entry) => !host.excluded.has(entry)),
      isRemember: host.isRemember,
    };
  }

  private applySettle(result: WarAlertDialogResult): void {
    const host = getAlertDialogHost(this);
    for (const resolve of host.waiting.splice(0)) resolve(result);
  }

  private applyValue(): WarAlertDialogStore | undefined {
    const host = getAlertDialogHost(this);
    try {
      return host.storage ?? this.ownerDocument.defaultView?.localStorage;
    } catch {
      return undefined;
    }
  }

  private get language(): string {
    const host = getAlertDialogHost(this);
    return (
      host.locale ||
      this.closest('[lang]')?.getAttribute('lang') ||
      this.ownerDocument.documentElement.lang ||
      'en'
    );
  }

  private getText(): WarAlertDialogLabels {
    const host = getAlertDialogHost(this);
    return { ...warAlertDialogLabels(this.language), ...host.messages };
  }

  private applyLater(name: string, run: () => void, ms: number): void {
    const host = getAlertDialogHost(this);
    clearTimeout(host.timers.get(name));
    host.timers.set(name, setTimeout(run, ms));
  }

  private applyRelease(): void {
    const host = getAlertDialogHost(this);
    for (const [name, timer] of host.timers)
      if (name !== 'cooldown' && name !== 'undo') clearTimeout(timer);
    this.ownerDocument.defaultView?.removeEventListener(
      'beforeunload',
      host.handleUnload,
    );
    host.channel?.close();
    host.channel = undefined;
  }
}
