import { RadioGroupBaseLifecycle } from './radio-group-base-lifecycle.js';
import 'lit';
import { formatMessage } from './logic.js';
import type { WarRadioGroupCause, WarRadioGroupOption, WarRadioGroupState } from './types.js';
import { getRadioGroupHost } from './radio-group-host.js';
import { effectiveLocale, text, childOptions, items, visible, isOff, selected, labelOf, peer, followLinks, dirty, touched, booleanValue, valueAsNumber, errors, warnings, runAsyncValidator, focusFirstError } from './radio-group-items.js';
import { log, interact, say, commit, choose, apply, save, select, clear, reset, forget, history, undo, applyPreset, focusOption, focus, getStats, resetStats, getEventLog, getState, describe, describeChanges, diagnostics, getTokenValues, retry, pause, destroy } from './radio-group-state.js';
import { inputs, moveTo, gridColumns } from './radio-group-interaction.js';
import './radio-group-render.js';
import type { WarRadioGroup } from './war-radio-group.js';

/** API pública de selección, presets, historial, validación y diagnóstico de `WarRadioGroup`. */
export class RadioGroupBaseApi extends RadioGroupBaseLifecycle {
  private get effectiveLocale(): string | undefined { return effectiveLocale(getRadioGroupHost(this)); }

  private text(key: Parameters<typeof formatMessage>[0], values: Record<string, string | number> = {},): string { return text(getRadioGroupHost(this), key, values); }

  private childOptions(): WarRadioGroupOption[] { return childOptions(getRadioGroupHost(this)); }

  /** All options before searching, with built-in ones added. @exception default-path */
  private get items(): readonly WarRadioGroupOption[] { return items(getRadioGroupHost(this)); }

  /** Options after search and the render cap. @exception default-path */
  private get visible(): readonly WarRadioGroupOption[] { return visible(getRadioGroupHost(this)); }

  private isOff(item: WarRadioGroupOption): boolean { return isOff(getRadioGroupHost(this), item); }

  private get selected(): WarRadioGroupOption | undefined { return selected(getRadioGroupHost(this)); }

  private labelOf(item: WarRadioGroupOption | undefined): string { return labelOf(getRadioGroupHost(this), item); }

  private peer(id: string): WarRadioGroup | undefined { return peer(getRadioGroupHost(this), id); }

  private followLinks(): void { followLinks(getRadioGroupHost(this)); }

  /** True when the value differs from the default. @exception default-path */
  get dirty(): boolean { return dirty(getRadioGroupHost(this)); }

  /** True after the group lost focus or a choice was made. @exception default-path */
  get touched(): boolean { return touched(getRadioGroupHost(this)); }

  /** Boolean preset value; undefined when nothing or "unknown" is chosen. */
  get booleanValue(): boolean | undefined { return booleanValue(getRadioGroupHost(this)); }

  /** Numeric value, for scales; undefined when the value is not a number. */
  get valueAsNumber(): number | undefined { return valueAsNumber(getRadioGroupHost(this)); }

  /** Every current error message. @exception default-path */
  get errors(): readonly string[] { return errors(getRadioGroupHost(this)); }

  /** Soft warnings; they never block submission. @exception default-path */
  get warnings(): readonly string[] { return warnings(getRadioGroupHost(this)); }

  private async runAsyncValidator(): Promise<void> { return runAsyncValidator(getRadioGroupHost(this)); }

  /** Marks the group as submitted so errors show, and focuses it if invalid. */
  focusFirstError(): boolean { return focusFirstError(getRadioGroupHost(this)); }

  private log(type: string): void { log(getRadioGroupHost(this), type); }

  private interact(kind: 'focus' | 'select' | 'search'): void { interact(getRadioGroupHost(this), kind); }

  private say(message: string): void { say(getRadioGroupHost(this), message); }

  /** Runs the change pipeline; returns false when blocked or cancelled. */
  private commit(value: string, cause: WarRadioGroupCause): boolean { return commit(getRadioGroupHost(this), value, cause); }

  private choose(value: string): void { choose(getRadioGroupHost(this), value); }

  private apply(value: string): void { apply(getRadioGroupHost(this), value); }

  private async save(value: string, previous: string): Promise<void> { return save(getRadioGroupHost(this), value, previous); }

  /** Chooses a value from code. Unknown or disabled values are ignored. */
  select(value: string): boolean { return select(getRadioGroupHost(this), value); }

  clear(): boolean { return clear(getRadioGroupHost(this)); }

  /** Restores the default value and the pristine state. */
  reset(): void { reset(getRadioGroupHost(this)); }

  private forget(): void { forget(getRadioGroupHost(this)); }

  override formResetCallback(): void {
    super.formResetCallback();
    getRadioGroupHost(this).otherText = '';
    this.forget();
  }

  /** Previous values, oldest first. */
  get history(): readonly string[] { return history(getRadioGroupHost(this)); }

  undo(): boolean { return undo(getRadioGroupHost(this)); }

  applyPreset(name: string): boolean { return applyPreset(getRadioGroupHost(this), name); }

  focusOption(value: string): boolean { return focusOption(getRadioGroupHost(this), value); }

  /** Focuses the selected option, or the first enabled one. */
  override focus(options?: FocusOptions): void { focus(getRadioGroupHost(this), options); }

  getStats(): Readonly<{ focus: number; select: number; search: number }> { return getStats(getRadioGroupHost(this)); }

  resetStats(): void { resetStats(getRadioGroupHost(this)); }

  getEventLog(): readonly { type: string; value: string; at: number }[] { return getEventLog(getRadioGroupHost(this)); }

  getState(): WarRadioGroupState { return getState(getRadioGroupHost(this)); }

  /** The options and the choice as plain text. */
  describe(): string { return describe(getRadioGroupHost(this)); }

  /** What changed since the default, in one line. */
  describeChanges(): string { return describeChanges(getRadioGroupHost(this)); }

  /** Local health report; nothing leaves the page. */
  diagnostics() { return diagnostics(getRadioGroupHost(this)); }

  /** Names of the CSS tokens the group reads. */
  async exportTokens(): Promise<Record<string, string>> { return getTokenValues(getRadioGroupHost(this)); }

  /** Loads options with `loadItems`, cancelling any older request. */
  async retry(): Promise<void> { return retry(getRadioGroupHost(this)); }

  /** Stops or resumes rendering, for bulk updates. */
  pause(paused = true): void { pause(getRadioGroupHost(this), paused); }

  /** Releases observers and requests; connecting again restores them. */
  destroy(): void { destroy(getRadioGroupHost(this)); }

  private inputs(): HTMLInputElement[] { return inputs(getRadioGroupHost(this)); }

  private moveTo(item: WarRadioGroupOption): void { moveTo(getRadioGroupHost(this), item); }

  private gridColumns(): number { return gridColumns(getRadioGroupHost(this)); }
}
