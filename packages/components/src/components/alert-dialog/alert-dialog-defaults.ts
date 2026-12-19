import type { WarAlertDialog } from './war-alert-dialog.js';

export let defaults: Partial<WarAlertDialog> = {};

/** Defaults applied to every alert dialog created afterwards. */
export function setWarAlertDialogDefaults(
  next: Partial<WarAlertDialog> = {},
): void {
  defaults = next;
}
