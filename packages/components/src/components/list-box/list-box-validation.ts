import { listConverter } from './list-box-constants.js';
import type { ListBoxHost } from './list-box-host.js';
import type { WarListBox } from './war-list-box.js';

/** Computes dirty for WarListBox. */
export function dirty(host: ListBoxHost): boolean {
  return !!host.initial && host.initial.join() !== host.value.join();
}

/** Executes markPristine for WarListBox. */
export function markPristine(host: ListBoxHost): void {
  host.initial = [...host.value];
  host.touched = false;
  host.requestUpdate();
}

/** Computes errors for WarListBox. */
export function errors(host: ListBoxHost): string[] {
  const errors: string[] = [];
  if (host.error) errors.push(host.error);
  if (host.required && !host.value.length)
    errors.push(host.text('listBoxRequired'));
  if (host.value.length && host.value.length < host.minSelected)
    errors.push(host.text('listBoxMin', { count: host.minSelected }));
  const custom = host.validate?.(host.value);
  if (custom) errors.push(custom);
  return errors;
}

/** Executes checkValidity for WarListBox. */
export function checkValidity(host: ListBoxHost): boolean {
  const errors = host.errors;
  if (!errors.length) return true;
  host.touched = true;
  host.send('invalid', { errors });
  host.requestUpdate();
  return false;
}

/** Executes formResetCallback for WarListBox. */
export function formResetCallback(host: ListBoxHost): void {
  host.value = [...(host.initial ?? [])];
  host.touched = false;
}

/** Executes formDisabledCallback for WarListBox. */
export function formDisabledCallback(host: ListBoxHost, disabled: boolean): void {
  host.disabledByForm = disabled;
  host.requestUpdate();
}

/** Executes formStateRestoreCallback for WarListBox. */
export function formStateRestoreCallback(host: ListBoxHost, state: string): void {
  host.value = listConverter.fromAttribute(state);
}

/** Computes form for WarListBox. */
export function form(host: ListBoxHost): HTMLFormElement | null {
  return host.internals?.form ?? null;
}

/** Computes showInvalid for WarListBox. */
export function showInvalid(host: ListBoxHost): boolean {
  return (
    host.invalid || !!host.error || (host.touched && host.errors.length > 0)
  );
}
