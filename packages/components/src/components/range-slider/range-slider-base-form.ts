import { parseRangeValue } from './range-slider-model.js';
import { getRangeSliderHost } from './range-slider-host.js';
import { WarRangeSliderBaseActions } from './range-slider-base-actions.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';
import { setInternalsValidity } from '../../functions/form/set-internals-validity.js';

/** Form-associated callbacks of the range slider. */
export abstract class WarRangeSliderBaseForm extends WarRangeSliderBaseActions {
  // ---- form ----------------------------------------------------------------

  formResetCallback(): void {
    const host = getRangeSliderHost(this);
    this.reset();
    host.touchedFlag = false;
  }
  formDisabledCallback(disabled: boolean): void {
    const host = getRangeSliderHost(this);
    host.disabledByForm = disabled;
    this.requestUpdate();
  }
  formStateRestoreCallback(state: string): void {
    this.value = parseRangeValue(state);
  }
  get form(): HTMLFormElement | null {
    const host = getRangeSliderHost(this);
    return host.internals?.form ?? null;
  }
  private syncForm(): void {
    const host = getRangeSliderHost(this);
    const value = host.externalOf(host.points).map((v) => String(v ?? ''));
    let data: FormData | string | null = null;
    if (!this.disabled && (this.nameMin || this.nameMax)) {
      data = new FormData();
      if (this.nameMin) data.append(this.nameMin, value[0] ?? '');
      if (this.nameMax) data.append(this.nameMax, value.at(-1) ?? '');
    } else if (!this.disabled) data = value.join(',');
    setInternalsFormValue(host.internals, data, value.join(','));
    const errors = this.errors;
    setInternalsValidity(
      host.internals,
      errors.length ? { customError: true } : {},
      errors[0] ?? '',
    );
  }
}
