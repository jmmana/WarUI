import { isState, defaultOrder } from './tri-state-values.js';
import type { WarTriState } from './tri-state-types.js';
import { getTriStateHost } from './tri-state-host.js';
import { TriStateBaseValidity } from './tri-state-base-validity.js';

/** State accessors, stepping and reset of the tri-state checkbox. */
export abstract class TriStateBaseStateApi extends TriStateBaseValidity {
  /** Stays in the core because the public API reads checked synchronously. @exception sync-public-contract */
  get checked(): boolean {
    return this.isChecked();
  }

  /** Returns the form value of the current state. @exception default-path */
  get value(): string {
    const host = getTriStateHost(this);
    return host.getValueFor(this.getState());
  }

  /** Stays in the core because the public API reads value synchronously. @exception sync-public-contract */
  set value(next: string) {
    const host = getTriStateHost(this);
    if (typeof next !== 'string' || next === this.value) return;
    const mapped = defaultOrder.find((state) => host.getValueFor(state) === next);
    if (mapped) this.setState(mapped);
  }

  /** Stays in the core because the public API reads dirty synchronously. @exception sync-public-contract */
  get dirty(): boolean {
    const host = getTriStateHost(this);
    return host.changedByUser;
  }

  /** Stays in the core because the public API reads touched synchronously. @exception sync-public-contract */
  get touched(): boolean {
    const host = getTriStateHost(this);
    return host.contactRecorded;
  }

  /** Returns the current state: controlled, active or initial. @exception default-path */
  getState(): WarTriState {
    const host = getTriStateHost(this);
    return (
      host.controlled ?? (host.initialized ? host.active : host.initialState())
    );
  }

  /** Stays in the core because the public API reads isChecked synchronously. @exception sync-public-contract */
  isChecked(): boolean {
    return this.getState() === 'checked';
  }

  /** Tells whether the current state is indeterminate. @exception default-path */
  isIndeterminate(): boolean {
    return this.getState() === 'indeterminate';
  }

  /** Stays in the core because the public API reads isUnchecked synchronously. @exception sync-public-contract */
  isUnchecked(): boolean {
    return this.getState() === 'unchecked';
  }


  /** Stays in the core because the public API reads setState synchronously. @exception sync-public-contract */
  setState(next: WarTriState): void {
    const host = getTriStateHost(this);
    if (!isState(next)) return;
    if (host.controlled !== undefined) host.state = next;
    else host.applyState(next, 'programmatic');
  }


  /** Stays in the core because the public API reads markAsTouched synchronously. @exception sync-public-contract */
  markAsTouched(): void {
    const host = getTriStateHost(this);
    host.contactRecorded = true;
  }

  /** Stays in the core because the public API reads markAsPristine synchronously. @exception sync-public-contract */
  markAsPristine(): void {
    const host = getTriStateHost(this);
    host.changedByUser = false;
  }

  /** Stays in the core because the public API reads toggle synchronously. @exception sync-public-contract */
  toggle(): void {
    this.stepNext();
  }

  /** Stays in the core because the public API reads stepNext synchronously. @exception sync-public-contract */
  stepNext(): void {
    const host = getTriStateHost(this);
    host.applyStep(1, 'programmatic');
  }

  /** Stays in the core because the public API reads stepPrev synchronously. @exception sync-public-contract */
  stepPrev(): void {
    const host = getTriStateHost(this);
    host.applyStep(-1, 'programmatic');
  }


  /** Stays in the core because the public API reads reset synchronously. @exception sync-public-contract */
  reset(targetState = getTriStateHost(this).initialState()): void {
    const host = getTriStateHost(this);
    if (!isState(targetState)) return;
    host.invalid = false;
    host.contactRecorded = false;
    host.interacting = false;
    this.markAsPristine();
    host.applyState(targetState, 'reset');
  }


  /** Stays in the core because the public API reads formResetCallback synchronously. @exception sync-public-contract */
  formResetCallback(): void {
    this.reset();
  }

  /** Stays in the core because the public API reads formDisabledCallback synchronously. @exception sync-public-contract */
  formDisabledCallback(disabled: boolean): void {
    const host = getTriStateHost(this);
    host.formDisabled = disabled;
    this.requestUpdate();
  }
}
