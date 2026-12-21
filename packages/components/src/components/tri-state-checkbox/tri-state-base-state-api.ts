import { isState, defaultOrder } from './tri-state-values.js';
import type { WarTriState } from './tri-state-types.js';
import { getTriStateHost } from './tri-state-host.js';
import { TriStateBaseValidity } from './tri-state-base-validity.js';

/** State accessors, stepping and reset of the tri-state checkbox. */
export abstract class TriStateBaseStateApi extends TriStateBaseValidity {
  get checked(): boolean {
    return this.isChecked();
  }

  /** Returns the form value of the current state. @exception default-path */
  get value(): string {
    const host = getTriStateHost(this);
    return host.valueFor(this.getState());
  }

  set value(next: string) {
    const host = getTriStateHost(this);
    if (typeof next !== 'string' || next === this.value) return;
    const mapped = defaultOrder.find((state) => host.valueFor(state) === next);
    if (mapped) this.setState(mapped);
  }

  get dirty(): boolean {
    const host = getTriStateHost(this);
    return host.changedByUser;
  }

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

  isChecked(): boolean {
    return this.getState() === 'checked';
  }

  /** Tells whether the current state is indeterminate. @exception default-path */
  isIndeterminate(): boolean {
    return this.getState() === 'indeterminate';
  }

  isUnchecked(): boolean {
    return this.getState() === 'unchecked';
  }


  setState(next: WarTriState): void {
    const host = getTriStateHost(this);
    if (!isState(next)) return;
    if (host.controlled !== undefined) host.state = next;
    else host.commit(next, 'programmatic');
  }


  markAsTouched(): void {
    const host = getTriStateHost(this);
    host.contactRecorded = true;
  }

  markAsPristine(): void {
    const host = getTriStateHost(this);
    host.changedByUser = false;
  }

  toggle(): void {
    this.stepNext();
  }

  stepNext(): void {
    const host = getTriStateHost(this);
    host.step(1, 'programmatic');
  }

  stepPrev(): void {
    const host = getTriStateHost(this);
    host.step(-1, 'programmatic');
  }


  reset(targetState = getTriStateHost(this).initialState()): void {
    const host = getTriStateHost(this);
    if (!isState(targetState)) return;
    host.invalid = false;
    host.contactRecorded = false;
    host.interacting = false;
    this.markAsPristine();
    host.commit(targetState, 'reset');
  }


  formResetCallback(): void {
    this.reset();
  }

  formDisabledCallback(disabled: boolean): void {
    const host = getTriStateHost(this);
    host.formDisabled = disabled;
    this.requestUpdate();
  }
}
