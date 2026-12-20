import type { WarModalReason } from './modal-types.js';

export const coreMessages: Record<string, string> = {
  close: 'Close',
  loading: 'Loading…',
  retry: 'Retry',
  failed: 'Something went wrong.',
  empty: 'Nothing to show.',
  invalid: 'The data is not valid.',
  opened: '{name} opened',
  closed: '{name} closed',
  attention: 'This dialog needs your answer.',
  back: 'Back',
  next: 'Next',
  finish: 'Finish',
  previous: 'Previous',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  extend: 'More time',
  dontShow: 'Do not show this again',
  typeToConfirm: 'Type {text} to confirm',
  minimize: 'Minimise',
  maximize: 'Maximise',
  restore: 'Restore',
  move: 'Move with arrow keys',
  resize: 'Resize with arrow keys',
  step: 'Step {step} of {total}',
  keys: 'Escape closes. Tab and Shift+Tab move between controls.',
  discard: 'Discard unsaved changes?',
  keep: 'Keep editing',
  discardConfirm: 'Discard',
};

/** Rejection of `result()` when the dialog is dismissed. */
export class WarModalDismissed extends Error {
  constructor(readonly reason: WarModalReason) {
    super(`Modal dismissed by ${reason}`);
    this.name = 'WarModalDismissed';
  }
}

export const focusable =
  'button, a[href], input:not([type="hidden"]), select, textarea, [tabindex], [contenteditable="true"]';
