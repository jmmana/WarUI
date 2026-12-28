import { _now, _fiscalConfig, getActiveValue } from './month-year-picker-mode-storage.js';
import { getMonthYearPickerHost } from './month-year-picker-host.js';
import type { WarMonthYearPickerFiscalConfig, WarMonthYearPickerValue } from './month-year-picker-model.js';
import { willUpdate } from './month-year-picker-will-update.js';
import { handleReleaseInactive, syncInactive } from './month-year-picker-inactive.js';
import type { PropertyValues } from 'lit';
import { loadFeature } from '../../base/features.js';
import type * as FormFeature from './features/form.js';
import type * as TypedCommit from './features/editable.js';
import { MonthYearPickerInternalStateBase } from './month-year-picker-base-internal-state.js';

/** Holds the disconnect, persistence, page start and update hooks of the month-year picker. */
export abstract class MonthYearPickerLifecycleBase extends MonthYearPickerInternalStateBase {
  static readonly formAssociated = true;

  // Optional call: DOM test environments without ElementInternals still construct the class.
  protected readonly _internals: ElementInternals | undefined = this.attachInternals?.();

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

  /** True when the picker is disabled by its own property or by its form. */
  get isInactive(): boolean {
    return this.disabled || this._isFormDisabled;
  }

  /** Joins a form the picker is moved into after it was drawn. */
  formAssociatedCallback(): void {
    this.requestUpdate();
  }

  formDisabledCallback(disabled: boolean): void {
    // Not the reflected property: writing it would keep the picker disabled afterwards.
    this._isFormDisabled = disabled;
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    const host = getMonthYearPickerHost(this);
    if (changed.has('loading') && !host.loading) {
      host.feature<typeof TypedCommit>('editable')?.handleHeldText(host);
    }
    host.feature<typeof FormFeature>('form')?.syncFormState(host);
    syncInactive(host);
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
    handleReleaseInactive(getMonthYearPickerHost(this));
    willUpdate(getMonthYearPickerHost(this), changed);
  }
}
