import { type MultiSelectConformanceCheck } from './ms-quality.js';
import { getMultiSelectHost } from './multi-select-host.js';
import { form } from './multi-select-form.js';
import { toSerialized, applySerialized } from './multi-select-form.js';
import { resetToDefault } from './multi-select-form.js';
import { conformance, formStateRestoreCallback, dirty, pristine, markAsTouched, markAsPristine } from './multi-select-form.js';
import { formResetCallback, formDisabledCallback, input, locked } from './multi-select-form.js';
import { syncForm } from './multi-select-form.js';
import { MultiSelectBaseFocus } from './multi-select-base-focus.js';

export class MultiSelectBaseForm extends MultiSelectBaseFocus {
  get form(): HTMLFormElement | null { return form(getMultiSelectHost(this)); }

  /** Current selection as text through the serialize prop (JSON by default). */
  toSerialized(): string { return toSerialized(getMultiSelectHost(this)); }

  /** Applies text through the parse prop (JSON by default). Returns whether it changed. */
  applySerialized(text: string): boolean { return applySerialized(getMultiSelectHost(this), text); }

  /** Restores defaultValue and clears touched and dirty (A16-F24). */
  resetToDefault(): void { resetToDefault(getMultiSelectHost(this)); }

  /** Contract checks of this renderer (A25-F26). */
  conformance(): MultiSelectConformanceCheck[] { return conformance(getMultiSelectHost(this)); }

  formStateRestoreCallback(state: unknown): void { formStateRestoreCallback(getMultiSelectHost(this), state); }

  get dirty(): boolean { return dirty(getMultiSelectHost(this)); }

  get pristine(): boolean { return pristine(getMultiSelectHost(this)); }

  markAsTouched(): void { markAsTouched(getMultiSelectHost(this)); }

  markAsPristine(): void { markAsPristine(getMultiSelectHost(this)); }

  formResetCallback(): void { formResetCallback(getMultiSelectHost(this)); }

  formDisabledCallback(disabled: boolean): void { formDisabledCallback(getMultiSelectHost(this), disabled); }

  private get input(): HTMLInputElement | null { return input(getMultiSelectHost(this)); }

  private get locked(): boolean { return locked(getMultiSelectHost(this)); }

  private syncForm(): void { syncForm(getMultiSelectHost(this)); }
}
