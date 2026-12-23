import type { WarToggleButton } from './war-toggle-button.js';
import type * as History from './features/history.js';
import type { WarToggleSource, WarToggleChangeDetail } from './toggle-button-types.js';
import { getToggleButtonHost } from './toggle-button-host.js';
import { WarToggleButtonBaseApi } from './toggle-button-base-api.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';

/** Value resolution, guarded writes, history and form sync of the toggle button. */
export abstract class WarToggleButtonBaseCommit extends WarToggleButtonBaseApi {
  /** Returns the form value that matches a pressed or unpressed state. @exception default-path */
  private valueFor(pressed: boolean): string {
    return pressed
      ? (this.pressedValue ?? 'true')
      : (this.unpressedValue ?? 'false');
  }
  /** Tells whether the button is disabled by itself or by its form. @exception default-path */
  private get hardDisabled(): boolean {
    const host = getToggleButtonHost(this);
    return this.disabled || host.disabledByForm;
  }
  /**
   * Writes a pressed state unless the button is disabled or read-only.
   * @exception sync-public-contract: called only by the public toggle(), press() and unpress(), which are synchronous.
   */
  private guarded(next: boolean): boolean {
    const host = getToggleButtonHost(this);
    if (!this.hardDisabled && !this.readOnly) this.commit(next, 'programmatic');
    return host.pressedState;
  }
  /** Writes a new pressed state and fires the change events. @exception default-path */
  private write(next: boolean): void {
    const host = getToggleButtonHost(this);
    host.writing = true;
    try {
      this.pressed = next;
    } finally {
      host.writing = false;
    }
    this.setAttribute('data-war-pressed', String(next));
  }
  private record(previous: boolean, source: WarToggleSource): void {
    if (this.trackHistory)
      this.feature<typeof History>('history')?.record(this as unknown as WarToggleButton, previous, source);
  }
  /**
   * Programmatic commit: apply, record, then notify.
   * @exception sync-public-contract: called by the public setPressed(), reset() and the guarded writers, whose callers read the result right after.
   */
  private commit(next: boolean, source: WarToggleSource): void {
    const host = getToggleButtonHost(this);
    const previous = host.pressedState;
    if (next === previous) return;
    this.write(next);
    host.interacted = true;
    this.record(previous, source);
    this.emit<WarToggleChangeDetail>('change', {
      pressed: next,
      previousPressed: previous,
      value: this.valueFor(next),
      source,
    });
  }
  /** Syncs the pressed and disabled data attributes to the host. @exception default-path */
  private syncFlags(): void {
    const host = getToggleButtonHost(this);
    this.setAttribute('data-war-pressed', String(host.pressedState));
    this.toggleAttribute('data-war-disabled', this.hardDisabled);
    this.toggleAttribute('data-war-readonly', this.readOnly);
    this.setAttribute('data-war-variant', this.variant ?? 'outlined');
    this.setAttribute('data-war-size', this.size);
    this.toggleAttribute('data-dirty', host.isDirty);
    this.toggleAttribute('data-touched', host.isTouched);
  }
  /** Sends the current pressed value to the form. @exception default-path */
  private syncForm(): void {
    const host = getToggleButtonHost(this);
    if (!host.internals?.setFormValue) return;
    const submit =
      !this.hardDisabled && (host.pressedState || this.submitWhenUnpressed);
    setInternalsFormValue(host.internals, submit ? this.value : null);
  }
}
