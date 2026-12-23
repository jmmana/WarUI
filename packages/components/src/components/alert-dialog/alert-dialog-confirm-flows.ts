/** The confirm and secondary flows of the alert dialog, and its development warnings. */
import { devWarn } from '../../base/dev-warn.js';
import type { AlertDialogHost } from './alert-dialog-host.js';
import type { WarAlertDialog } from './war-alert-dialog.js';
import type * as Timers from './features/timers.js';

/** True when every related form accepts its values. */
function isValid(host: AlertDialogHost): boolean {
  const forms = [
    ...host.querySelectorAll('form'),
    ...(host.form
      ? [host.ownerDocument.getElementById(host.form) as HTMLFormElement]
      : []),
  ];
  return forms.every((form) => !form || form.reportValidity());
}

/** Runs `confirmAction` and reports whether it succeeded. */
async function applyConfirmAction(host: AlertDialogHost): Promise<boolean> {
  host.isRunning = true;
  host.failure = '';
  try {
    if (host.confirmAction) {
      host.loading = true;
      await host.confirmAction({
        progress: (value, label = '') => {
          host.progressValue = value;
          host.progressLabel = label;
          host.requestUpdate();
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
    host.requestUpdate();
    host.emit('confirm-error', { error });
    return false;
  } finally {
    host.isRunning = false;
  }
  return true;
}

/** Stores the remembered choice, closes and runs the after-confirm steps. */
async function applyConfirmed(host: AlertDialogHost): Promise<void> {
  host.loading = false;
  host.progressValue = -1;
  if (host.isRemember && host.rememberKey)
    host.applyValue()?.setItem(host.rememberKey, '1');
  if (host.sessionSeconds) host.emit('extend', {});
  const result = host.getResult('confirm');
  host.handleValue('confirm');
  if (host.open) return;
  if (host.form)
    (
      host.ownerDocument.getElementById(host.form) as HTMLFormElement | null
    )?.requestSubmit();
  host.emit('after-confirm', result);
  await host.afterConfirmAction?.(result);
  const element = host as unknown as WarAlertDialog;
  (host as unknown as { feature<T>(name: string): T | undefined })
    .feature<typeof Timers>('timers')
    ?.applyUndo(element, result);
}

/** The whole confirm flow of `confirm()`. */
export async function applyConfirm(host: AlertDialogHost): Promise<void> {
  if (host.isRunning || host.loading || host.blocked || !isValid(host)) return;
  if (host.step < host.steps.length - 1) {
    host.step++;
    return;
  }
  if (!host.emit('confirm', host.getResult('confirm'), { cancelable: true }))
    return;
  if (!(await applyConfirmAction(host))) return;
  await applyConfirmed(host);
}

/** The third button: its action, then the close. */
export async function applySecondary(host: AlertDialogHost): Promise<void> {
  if (host.loading || !host.emit('secondary', null, { cancelable: true }))
    return;
  await host.secondaryAction?.();
  host.handleValue('secondary');
}

/** Development warnings; silent unless `setDevMode(true)` was called. */
export function applyDiagnose(host: AlertDialogHost): void {
  const warn = (message: string) => devWarn('war-alert-dialog', message);
  const named = host.heading || host.querySelector('[slot="title"]');
  if (!named) warn('set heading so the dialog has an accessible name.');
  if (/^(ok|yes)$/i.test(host.confirmLabel?.trim() ?? ''))
    warn('name the action in confirm-label, for example "Delete project".');
  if (host.intent === 'danger' && host.closeOnBackdrop)
    warn('a danger dialog should not close on a backdrop click.');
}
