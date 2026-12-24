import { _now, _fiscalConfig, getActiveValue } from './month-year-picker-mode-storage.js';
import { getMonthYearPickerHost } from './month-year-picker-host.js';
import type { WarMonthYearPickerFiscalConfig, WarMonthYearPickerValue } from './month-year-picker-model.js';
import { willUpdate } from './month-year-picker-will-update.js';
import type { PropertyValues } from 'lit';
import { loadFeature } from '../../base/features.js';
import type * as FormFeature from './features/form.js';
import { MonthYearPickerInternalStateBase } from './month-year-picker-base-internal-state.js';

/** Holds the disconnect, persistence, page start and update hooks of the month-year picker. */
export abstract class MonthYearPickerLifecycleBase extends MonthYearPickerInternalStateBase {
  static readonly formAssociated = true;

  // Optional call: DOM test environments without ElementInternals still construct the class.
  protected readonly _internals: ElementInternals | undefined = this.attachInternals?.();

  /** True while this picker was disabled by its form or fieldset rather than by itself. */
  #isFormDisabled = false;

  constructor() {
    super();
    this.addEventListener?.('invalid', () => {
      const host = getMonthYearPickerHost(this);
      host.feature<typeof FormFeature>('form')?.handleFormInvalid(host);
    });
  }

  /** The form that owns the picker. */
  get form(): HTMLFormElement | null {
    return this._internals?.form ?? null;
  }

  formResetCallback(): void {
    const host = getMonthYearPickerHost(this);
    const form = host.feature<typeof FormFeature>('form');
    if (form) return form.handleFormReset(host);
    // A picker with no `name` and not `required` still resets with its form.
    void loadFeature<typeof FormFeature>(host, 'form').then((loaded) => loaded?.handleFormReset(host));
  }

  formDisabledCallback(disabled: boolean): void {
    if (disabled && !this.disabled) {
      this.#isFormDisabled = true;
      this.disabled = true;
    } else if (!disabled && this.#isFormDisabled) {
      this.#isFormDisabled = false;
      this.disabled = false;
    }
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    const host = getMonthYearPickerHost(this);
    host.feature<typeof FormFeature>('form')?.syncFormState(host);
  }

  override disconnectedCallback(): void {
    this._destroyed = true;
    if (this._transitionTimer) {
      clearTimeout(this._transitionTimer);
      this._transitionTimer = null;
    }
    if (this._transitionResolve) {
      this._transitionResolve(false);
      this._transitionResolve = null;
    }
    for (const item of this._transitionQueue) {
      item.resolve(false);
    }
    if (this._navAnnounceTimer) {
      clearTimeout(this._navAnnounceTimer);
      this._navAnnounceTimer = null;
    }
    if (this._availabilityTimer) {
      clearTimeout(this._availabilityTimer);
      this._availabilityTimer = null;
    }
    if (this._availabilityAbort) {
      this._availabilityAbort.abort();
      this._availabilityAbort = null;
    }
    this._transitionQueue = [];
    super.disconnectedCallback();
  }

  protected _now(): Date {
    return _now(getMonthYearPickerHost(this));
  }

  protected _fiscalConfig(): WarMonthYearPickerFiscalConfig {
    return _fiscalConfig(getMonthYearPickerHost(this));
  }

  protected _activeValue(): WarMonthYearPickerValue | null {
    return getActiveValue(getMonthYearPickerHost(this));
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    willUpdate(getMonthYearPickerHost(this), changed);
  }
}
