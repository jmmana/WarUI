import type { WarNumericTextBox } from './war-numeric-text-box.js';

/** Errors of every numeric field under a root, in document order. */
export function collectNumericErrors(
  root: ParentNode,
): { name: string; message: string }[] {
  return [
    ...root.querySelectorAll<WarNumericTextBox>('war-numeric-text-box'),
  ].flatMap((field) => field.errors);
}

/** Focuses the first invalid numeric field under a root; returns whether one was found. */
export function focusFirstNumericError(root: ParentNode): boolean {
  return [
    ...root.querySelectorAll<WarNumericTextBox>('war-numeric-text-box'),
  ].some((field) => field.focusFirstError());
}
