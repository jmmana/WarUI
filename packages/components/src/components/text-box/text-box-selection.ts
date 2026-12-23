import { warn } from './text-box-warnings.js';
import type * as Counter from './features/counter.js';
import type * as Mask from './features/mask.js';
import 'lit';
import type { WarTextBoxValueDetail } from './text-box-types.js';
import { graphemes } from './text-box-constants.js';
import type { TextBoxHost } from './text-box-host.js';
import type { WarTextBox } from './war-text-box.js';

/** Executes focus for WarTextBox. */
export function focus(host: TextBoxHost, options?: FocusOptions): void {
  if (!host.blocked) host.inputElement?.focus(options);
}

/** Executes blur for WarTextBox. */
export function blur(host: TextBoxHost): void {
  host.inputElement?.blur();
}

/** Executes select for WarTextBox. */
export function select(host: TextBoxHost): void {
  if (host.blocked) return;
  host.focus();
  host.inputElement?.select();
}

/** Executes setSelectionRange for WarTextBox. */
export function setSelectionRange(host: TextBoxHost, start: number, end: number, direction?: 'forward' | 'backward' | 'none',): void {
  if (host.selectable())
    host.inputElement?.setSelectionRange(start, end, direction);
}

/** Executes getSelection for WarTextBox. */
export function getSelection(host: TextBoxHost): { start: number; end: number } {
  const input = host.inputElement;
  return {
    start: input?.selectionStart ?? 0,
    end: input?.selectionEnd ?? 0,
  };
}

/** Executes setRangeText for WarTextBox. */
export function setRangeText(host: TextBoxHost, replacement: string, start?: number, end?: number, selectMode: 'select' | 'start' | 'end' | 'preserve' = 'preserve',): void {
  const input = host.inputElement;
  if (host.readonly || host.blocked) {
    warn('setRangeText does nothing on a readonly or disabled field.');
    return;
  }
  if (!input || !host.selectable()) return;
  const selection = host.getSelection();
  input.setRangeText(
    replacement,
    start ?? selection.start,
    end ?? selection.end,
    selectMode,
  );
  host.edit(input);
}

/** Executes getValue for WarTextBox. */
export function getValue(host: TextBoxHost): string {
  return host.text;
}

/** Executes setValue for WarTextBox. */
export function setValue(host: TextBoxHost, next: string, options: { emit?: boolean } = {}): void {
  if (host.controlled && !options.emit) {
    warn('setValue is ignored on a controlled field; update value instead.');
    return;
  }
  host.write(next);
  if (options.emit) {
    const listen = host.revertUnlessAccepted(next);
    host.emit<WarTextBoxValueDetail>('input', { value: next });
    host.emit<WarTextBoxValueDetail>('value-change', { value: next });
    listen();
  } else host.committed = next;
}

/** Executes clear for WarTextBox. */
export function clear(host: TextBoxHost): void {
  if (!host.readonly && !host.blocked) host.setValue('', { emit: true });
}

/** Executes formResetCallback for WarTextBox. */
export function formResetCallback(host: TextBoxHost): void {
  host.showErrors = false;
  host.dirty = false;
  host.touched = false;
  const next = host.defaultValue ?? '';
  if (host.controlled) {
    host.emit<WarTextBoxValueDetail>('value-change', { value: next });
    return;
  }
  host.committed = next;
  host.write(next);
}

/** Executes formDisabledCallback for WarTextBox. */
export function formDisabledCallback(host: TextBoxHost, disabled: boolean): void {
  host.formDisabled = disabled;
}

/** Returns the form value for the current state, or null when disabled. */
export function formValue(host: TextBoxHost): string {
  if (host.multiline && host.wrapColumn) return host.getWrappedValue();
  return host.unmask ? host.rawValue : host.text;
}

/** Computes rawValue for WarTextBox. */
export function rawValue(host: TextBoxHost): string {
  return (
    host.feature<typeof Mask>('mask')?.raw(host as unknown as WarTextBox, host.localize.locale) ??
    host.text
  );
}

/** Computes length for WarTextBox. */
export function length(host: TextBoxHost): number {
  return (
    host.feature<typeof Counter>('counter')?.length(host as unknown as WarTextBox) ??
    graphemes(host.text).length
  );
}

/** Computes remaining for WarTextBox. */
export function remaining(host: TextBoxHost): number | undefined {
  const max = host.countMode === 'word' ? host.maxWords : host.maxLength;
  return max === undefined ? undefined : max - host.length;
}

/** Computes maskComplete for WarTextBox. */
export function maskComplete(host: TextBoxHost): boolean {
  return (
    host.feature<typeof Mask>('mask')?.complete(host as unknown as WarTextBox, host.localize.locale) ??
    true
  );
}
