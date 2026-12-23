import type { MessageValues } from '@warlockcode/warui-core';
import { closestAttribute } from '../../base/locale-watch.js';
import { lookupMessage } from '../../base/messages.js';
import type * as PseudoLocale from './features/pseudo-locale.js';
import { diagnose } from './numeric-diagnostics.js';
import type { NumericTextBoxHost } from './numeric-host.js';

/** Executes getPerf for WarNumericTextBox. */
export function getPerf(host: NumericTextBoxHost): Readonly<{ renders: number; last: number; over: number }> {
  return { ...host.perfStats };
}

/** Executes pushUpdate for WarNumericTextBox. */
export function pushUpdate(host: NumericTextBoxHost, value: number | null): void {
  if (host.paused) {
    host.queued = { value };
    return;
  }
  host.draft = null;
  host.value = value === null ? null : host.limit(value);
  host.emit('update', { value: host.value });
}

/** Executes pause for WarNumericTextBox. */
export function pause(host: NumericTextBoxHost): void {
  host.paused = true;
}

/** Executes resume for WarNumericTextBox. */
export function resume(host: NumericTextBoxHost): void {
  host.paused = false;
  if (host.queued) {
    const { value } = host.queued;
    host.queued = undefined;
    host.pushUpdate(value);
  }
}

/** Executes destroy for WarNumericTextBox. */
export function destroy(host: NumericTextBoxHost): void {
  host.destroyed = true;
  clearTimeout(host.timer);
  clearTimeout(host.asyncTimer);
  cancelAnimationFrame(host.frame);
  host.repeater.stop();
  host.stopMedia.forEach((stop) => stop());
  host.stopMedia = [];
  host.stopSize?.();
  host.stopSize = undefined;
  host.unlink?.();
  host.unformula?.();
  host.unpair?.();
  host.linked = null;
  host.paired = null;
  host.formulaKey = '';
}

/** Computes isDestroyed for WarNumericTextBox. */
export function isDestroyed(host: NumericTextBoxHost): boolean {
  return host.destroyed;
}

/** Computes featuresLoaded for WarNumericTextBox. */
export function featuresLoaded(host: NumericTextBoxHost): boolean {
  return host.expression !== undefined;
}

/** Executes retry for WarNumericTextBox. */
export function retry(host: NumericTextBoxHost): void {
  host.errorState = '';
  host.errorQueued = '';
  host.requestUpdate();
}

/** Computes eventLog for WarNumericTextBox. */
export function eventLog(host: NumericTextBoxHost): readonly { name: string; detail: unknown }[] {
  return [...host.events];
}

/** Executes clearEventLog for WarNumericTextBox. */
export function clearEventLog(host: NumericTextBoxHost): void {
  host.events = [];
}

/** Executes getState for WarNumericTextBox. */
export function getState(host: NumericTextBoxHost) {
  return {
    value: host.value,
    text: host.draft ?? host.display(host.value),
    state: host.stateName,
    focused: host.focused,
    message: host.validationMessage(),
  };
}

/** Computes changes for WarNumericTextBox. */
export function changes(host: NumericTextBoxHost): readonly { from: number | null; to: number | null; at: number; }[] {
  return [...host.log];
}

/** Executes diagnostics for WarNumericTextBox. */
export function diagnostics(host: NumericTextBoxHost): string[] {
  return diagnose(host);
}

/** The `messages` override of `key`, else the built-in text `id` in the field's language. */
export function getText(host: NumericTextBoxHost, key: string, values?: MessageValues, id = key): string {
  const message =
    host.messages?.[key] ??
    lookupMessage(
      `numeric${id[0]!.toUpperCase()}${id.slice(1)}`,
      host.locale || (closestAttribute(host, 'lang') ?? ''),
      values,
    );
  const pseudo = host.pseudoLocale && host.feature<typeof PseudoLocale>('pseudo');
  return pseudo ? pseudo.formatPseudoText(message) : message;
}

/** Computes activeLocale for WarNumericTextBox. */
export function activeLocale(host: NumericTextBoxHost): string | undefined {
  return host.locale || (host.fixedLocale ? 'en-US' : undefined);
}

/** Computes model for WarNumericTextBox. */
export function model(host: NumericTextBoxHost): unknown {
  return host.adapter ? host.adapter.toModel(host.value) : host.value;
}

/** Updates model on WarNumericTextBox. */
export function setModel(host: NumericTextBoxHost, model: unknown): void {
  host.setValue(
    host.adapter
      ? host.adapter.fromModel(model)
      : typeof model === 'number'
        ? model
        : null,
  );
}

/** Computes valueAsNumber for WarNumericTextBox. */
export function valueAsNumber(host: NumericTextBoxHost): number {
  return host.value ?? Number.NaN;
}

/** Updates valueAsNumber on WarNumericTextBox. */
export function setValueAsNumber(host: NumericTextBoxHost, value: number): void {
  host.setValue(Number.isNaN(value) ? null : value);
}

/** Executes sortValues for WarNumericTextBox. */
export function sortValues(host: NumericTextBoxHost, values: readonly number[]): number[] {
  return [...values].sort((a, b) => a - b);
}

/** Executes getDiagnostics for WarNumericTextBox. */
export function getDiagnostics(host: NumericTextBoxHost) {
  return {
    value: host.value,
    exact: host.exact,
    draft: host.draft,
    text: host.draft ?? host.display(host.value),
    message: host.validationMessage(),
    invalid: host.invalid,
    warning: host.warning,
    dirty: host.dirty,
    touched: host.touched,
    focused: host.focused,
    definition: host.toDefinition(),
    stats: host.getStats(),
  };
}

// Former names, kept for deep imports.
export { getText as text };
