import { resolveValue, resolveMax } from './rating-normalize.js';
import { getRatingHost } from './rating-host.js';
import { RatingBaseIcon } from './rating-base-icon.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';

/** Value API and form callbacks of the rating. */
export abstract class RatingBaseApi extends RatingBaseIcon {
  /** The current rating, clamped into `0..max` and snapped to the step. @exception default-path */
  getValue(): number {
    const host = getRatingHost(this);
    return resolveValue(host.value, this.scale, host.allowHalf);
  }


  /**
   * Sets the rating (clamped and snapped) and emits `war-change` when it changed.
   * @exception sync-public-contract: public method WarRating.setValue(): callers read value and events right after the call.
   */
  setValue(value: number | null | undefined): void {
    const host = getRatingHost(this);
    host.applyCommittedValue(value);
    host.setHover(null);
  }


  /**
   * Clears the rating back to `0`, emitting `war-change` when it changed.
   * @exception sync-public-contract: public method WarRating.clear(): callers read value and events right after the call.
   */
  clear(): void {
    const host = getRatingHost(this);
    host.applyCommittedValue(0);
    host.setHover(null);
  }


  /**
   * Focuses the rating.
   * @exception sync-public-contract: public method WarRating.focus(): focus must move when the call returns.
   */
  override focus(options?: FocusOptions): void {
    this.renderRoot.querySelector<HTMLElement>('.base')?.focus(options);
  }


  /**
   * Restores the default value on form reset.
   * @exception sync-public-contract: browser form callback runs before any lazy module can download.
   */
  formResetCallback(): void {
    const host = getRatingHost(this);
    const previousValue = this.getValue();
    host.value = null;
    const value = resolveValue(host.defaultValue, this.scale, host.allowHalf);
    host.invalid = false;
    host.setHover(null);
    if (value !== previousValue) this.emit('change', { value, previousValue });
  }


  /**
   * Applies the disabled state from the form.
   * @exception sync-public-contract: browser form callback runs before any lazy module can download.
   */
  formDisabledCallback(disabled: boolean): void {
    const host = getRatingHost(this);
    setInternalsFormValue(host.internals, disabled ? null : String(this.getValue()));
  }


  /**
   * Restores the value the browser saved.
   * @exception sync-public-contract: browser form callback runs before any lazy module can download.
   */
  formStateRestoreCallback(state: string | File | FormData | null): void {
    const host = getRatingHost(this);
    if (typeof state === 'string') host.value = Number(state);
  }


  /** Returns the normalized maximum of the scale. @exception default-path */
  private get scale(): number {
    const host = getRatingHost(this);
    return resolveMax(host.max);
  }


  /** Tells whether the rating accepts user input. @exception default-path */
  private get interactive(): boolean {
    const host = getRatingHost(this);
    return !host.disabled && !host.readonly;
  }
}
