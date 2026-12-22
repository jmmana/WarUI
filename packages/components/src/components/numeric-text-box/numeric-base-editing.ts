import type { MessageValues } from '@warlockcode/warui-core';
import { NumericBaseLifecycle } from './numeric-base-lifecycle.js';
import { type NumericHooks } from './numeric-format.js';
import type { NumericStats } from './numeric-types.js';
import { getNumericTextBoxHost } from './numeric-host.js';
import './numeric-lifecycle.js';
import { getPerf, pushUpdate, pause, resume, destroy, isDestroyed, featuresLoaded, retry, eventLog, clearEventLog, getState, changes, diagnostics, getText, activeLocale, model, setModel, valueAsNumber, setValueAsNumber, sortValues, getDiagnostics } from './numeric-state.js';
import { setCustomValidity, checkValidity, reportValidity, validity, customMessage, getValidationMessage as validationMessage, getWarningMessage as warningMessage, validate, validationText, formValue, count, getStats, resetStats, save, restore, forget, syncForm, formResetCallback, formDisabledCallback } from './numeric-validation.js';
import { guard, convertedValue, handleSeparators, limit, hooks, parse, handleEditText, display } from './numeric-formula.js';
import type * as Assist from './features/assist.js';
import { change, handleCommit as commit, setValue, clear, reset, undo, redo, stepBy, liveInput, handlePaste, handleKey } from './numeric-editing.js';

/** Validación, fórmulas, conversión, edición, historial y API de estado de `WarNumericTextBox`. */
export class NumericBaseEditing extends NumericBaseLifecycle {
  /** Renders measured so far: count, last duration and how many went over the budget. */
  getPerf(): Readonly<{ renders: number; last: number; over: number }> { return getPerf(getNumericTextBoxHost(this)); }

  /** Applies a value from a data stream (named pushUpdate because update is a Lit method) without history or change events; queued while paused. */
  pushUpdate(value: number | null): void { pushUpdate(getNumericTextBoxHost(this), value); }

  /** Holds incoming update() values until resume(). */
  pause(): void { pause(getNumericTextBoxHost(this)); }

  /** Applies the latest value queued while paused. */
  resume(): void { resume(getNumericTextBoxHost(this)); }

  /** Releases timers, frames, observers and listeners; the element can be connected again. */
  destroy(): void { destroy(getNumericTextBoxHost(this)); }

  /** True once destroy() ran and the element has not been connected again. */
  get isDestroyed(): boolean { return isDestroyed(getNumericTextBoxHost(this)); }

  /** True once a lazily loaded part (expressions) has been loaded. */
  get featuresLoaded(): boolean { return featuresLoaded(getNumericTextBoxHost(this)); }

  private guard<T>(run: () => T, fallback: T): T { return guard<T>(getNumericTextBoxHost(this), run, fallback); }

  /** Clears a custom-function error and renders again. */
  retry(): void { retry(getNumericTextBoxHost(this)); }

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    if (getNumericTextBoxHost(this).testing) getNumericTextBoxHost(this).events.push({ name: `war-${name}`, detail });
    return super.emit(name, detail, options);
  }

  /** Events fired while testing is on, oldest first. */
  get eventLog(): readonly { name: string; detail: unknown }[] { return eventLog(getNumericTextBoxHost(this)); }

  /** Forgets the recorded events. */
  clearEventLog(): void { clearEventLog(getNumericTextBoxHost(this)); }

  /** Small stable summary of what the user sees, for assertions. */
  getState() { return getState(getNumericTextBoxHost(this)); }

  /** Timestamped changes, using the clock option when given. */
  get changes(): readonly { from: number | null; to: number | null; at: number; }[] { return changes(getNumericTextBoxHost(this)); }

  /** Configuration problems of this field, in plain language; empty when healthy. */
  diagnostics(): string[] { return diagnostics(getNumericTextBoxHost(this)); }

  private getText(key: string, values?: MessageValues, id?: string): string { return getText(getNumericTextBoxHost(this), key, values, id); }

  /** Locale used for formatting; a fixed locale keeps output the same on every machine. */
  get activeLocale(): string | undefined { return activeLocale(getNumericTextBoxHost(this)); }

  /** The value as an application model, through the adapter (the number itself without one). */
  get model(): unknown { return model(getNumericTextBoxHost(this)); }

  set model(model: unknown) { setModel(getNumericTextBoxHost(this), model); }

  /** The value as a number, NaN when empty, like a native number input. */
  get valueAsNumber(): number { return valueAsNumber(getNumericTextBoxHost(this)); }

  set valueAsNumber(value: number) { setValueAsNumber(getNumericTextBoxHost(this), value); }

  /** Sets a custom error message; an empty text clears it. */
  setCustomValidity(message: string): void { setCustomValidity(getNumericTextBoxHost(this), message); }

  /** Whether the value is valid; fires a cancelable invalid event when it is not. */
  checkValidity(): boolean { return checkValidity(getNumericTextBoxHost(this)); }

  /** Like checkValidity, and moves focus to the field when it is invalid. */
  reportValidity(): boolean { return reportValidity(getNumericTextBoxHost(this)); }

  /** Sorts numbers by value, so abbreviated or localized labels stay in order. */
  sortValues(values: readonly number[]): number[] { return sortValues(getNumericTextBoxHost(this), values); }

  /** Validity flags of the current value, in the shape of ValidityState. */
  get validity() { return validity(getNumericTextBoxHost(this)); }

  protected customMessage(): string { return customMessage(getNumericTextBoxHost(this)); }

  private validationMessage(): string { return validationMessage(getNumericTextBoxHost(this)); }

  private warningMessage(): string { return warningMessage(getNumericTextBoxHost(this)); }

  /** Runs validation and returns whether the value is valid. */
  validate(): boolean { return validate(getNumericTextBoxHost(this)); }

  /** Message of the first failing check, or an empty string. */
  get validationText(): string { return validationText(getNumericTextBoxHost(this)); }

  /** Text sent when the surrounding form is submitted, per submitFormat. */
  get formValue(): string { return formValue(getNumericTextBoxHost(this)); }

  private count(key: keyof NumericStats): void { count(getNumericTextBoxHost(this), key); }

  /** Local usage counters, kept only in memory and never sent anywhere. */
  getStats(): Readonly<NumericStats> { return getStats(getNumericTextBoxHost(this)); }

  /** Zeroes the usage counters. */
  resetStats(): void { resetStats(getNumericTextBoxHost(this)); }

  private save(draft?: string | null): void { save(getNumericTextBoxHost(this), draft); }

  private restore(): void { restore(getNumericTextBoxHost(this)); }

  /** Forgets the saved value and draft. */
  forget(): void { forget(getNumericTextBoxHost(this)); }

  private applyPairValue(): void {
    this.feature<typeof Assist>('assist')?.applyPairValue(getNumericTextBoxHost(this));
  }

  /** The value in another currency or unit, using the given rates; null when it cannot be converted. */
  get convertedValue(): number | null { return convertedValue(getNumericTextBoxHost(this)); }

  private formatConverted(): string {
    return this.feature<typeof Assist>('assist')?.formatConverted(getNumericTextBoxHost(this)) ?? '';
  }

  /** Snapshot of the field for tests and bug reports. */
  getDiagnostics() { return getDiagnostics(getNumericTextBoxHost(this)); }

  private syncForm(): void { syncForm(getNumericTextBoxHost(this)); }

  formResetCallback(): void { formResetCallback(getNumericTextBoxHost(this)); }

  formDisabledCallback(disabled: boolean): void { formDisabledCallback(getNumericTextBoxHost(this), disabled); }

  protected separators(): { decimal: string; group: string } { return handleSeparators(getNumericTextBoxHost(this)); }

  protected limit(value: number): number { return limit(getNumericTextBoxHost(this), value); }

  private hooks(): NumericHooks { return hooks(getNumericTextBoxHost(this)); }

  /** Reads typed text into a number using the locale; null when it is not a number. */
  parse(input: string): number | null { return parse(getNumericTextBoxHost(this), input); }

  protected editText(value: number | null): string { return handleEditText(getNumericTextBoxHost(this), value); }

  /** Formats a number the way the field shows it when it is not focused. */
  display(value: number | null): string { return display(getNumericTextBoxHost(this), value); }

  private change(value: number | null, history = true): void { change(getNumericTextBoxHost(this), value, history); }

  private commit(): void { commit(getNumericTextBoxHost(this)); }

  /** Sets the value through the same correction rules as typing. */
  setValue(value: number | null): void { setValue(getNumericTextBoxHost(this), value); }

  /** Empties the field. */
  clear(): void { clear(getNumericTextBoxHost(this)); }

  /** Restores the initial value. */
  reset(): void { reset(getNumericTextBoxHost(this)); }

  /** Reverts the last committed change. */
  undo(): void { undo(getNumericTextBoxHost(this)); }

  /** Re-applies the last reverted change. */
  redo(): void { redo(getNumericTextBoxHost(this)); }

  /** Moves the value by a number of steps; an empty field starts at zero. */
  stepBy(count: number): void { stepBy(getNumericTextBoxHost(this), count); }

  private liveInput(text: string): void { liveInput(getNumericTextBoxHost(this), text); }

  private readonly handlePaste = (event: ClipboardEvent): void => handlePaste(getNumericTextBoxHost(this), event);

  private readonly handleKey = (event: KeyboardEvent): void => handleKey(getNumericTextBoxHost(this), event);
}
