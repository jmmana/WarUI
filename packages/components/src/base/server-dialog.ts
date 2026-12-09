/**
 * A server rendered dialog is `open` so that it paints before scripts run.
 * `showModal()` refuses an open dialog, so the attribute is released first.
 */
export function releaseServerDialog(dialog: HTMLDialogElement): void {
  if (!dialog.hasAttribute('data-ssr')) return;
  dialog.removeAttribute('data-ssr');
  dialog.removeAttribute('open');
}

/** True only without a DOM, unlike `isServer`, which Node test DOMs also set. */
export const onServer = (): boolean => typeof window === 'undefined';
