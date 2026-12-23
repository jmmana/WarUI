import type { WarToggleHistoryEntry } from './toggle-button-types.js';
import { resolveToggleLocale, toggleConfigValue } from './toggle-button-config.js';
import { getToggleButtonHost } from './toggle-button-host.js';
import { WarToggleButtonBaseState } from './toggle-button-base-state.js';

/** Public accessors, form callbacks and programmatic API of the toggle button. */
export abstract class WarToggleButtonBaseApi extends WarToggleButtonBaseState {
  /**
   * Locale in effect: `locale`, then `<war-ui-config>` / `WarUIConfig`, then `lang`, then `en`.
   * @exception sync-public-contract: public getter WarToggleButton.effectiveLocale is read synchronously by callers.
   */
  get effectiveLocale(): string {
    const host = getToggleButtonHost(this);
    return resolveToggleLocale(
      this.locale,
      toggleConfigValue(this, 'locale'),
      host.localizer.locale,
    );
  }
  /**
   * True after a user toggle until `reset()` or `markAsPristine()`.
   * @exception sync-public-contract: public getter WarToggleButton.dirty is read synchronously by callers.
   */
  get dirty(): boolean {
    const host = getToggleButtonHost(this);
    return host.isDirty;
  }
  /**
   * True after the button lost focus or `markAsTouched()` was called.
   * @exception sync-public-contract: public getter WarToggleButton.touched is read synchronously by callers.
   */
  get touched(): boolean {
    const host = getToggleButtonHost(this);
    return host.isTouched;
  }
  /**
   * The form that owns the button.
   * @exception sync-public-contract: public getter WarToggleButton.form is read synchronously by callers.
   */
  get form(): HTMLFormElement | null {
    const host = getToggleButtonHost(this);
    return host.internals?.form ?? this.closest('form');
  }
  /**
   * Applies the disabled state from the form.
   * @exception sync-public-contract: browser form callback runs before any lazy module can download.
   */
  formDisabledCallback(disabled: boolean): void {
    const host = getToggleButtonHost(this);
    host.disabledByForm = disabled;
  }
  /**
   * Restores the initial state on form reset.
   * @exception sync-public-contract: browser form callback runs before any lazy module can download.
   */
  formResetCallback(): void {
    this.reset();
  }
  /**
   * Clicks the native button.
   * @exception sync-public-contract: public method WarToggleButton.click(): the click happens when the call returns.
   */
  override click(): void {
    this.renderRoot.querySelector<HTMLElement>('[part~=base]')?.click();
  }
  /**
   * Focuses the native button.
   * @exception sync-public-contract: public method WarToggleButton.focus(): focus must move when the call returns.
   */
  override focus(options?: FocusOptions): void {
    this.renderRoot.querySelector<HTMLElement>('[part~=base]')?.focus(options);
  }
  /**
   * Blurs the native button.
   * @exception sync-public-contract: public method WarToggleButton.blur(): focus must leave when the call returns.
   */
  override blur(): void {
    this.renderRoot.querySelector<HTMLElement>('[part~=base]')?.blur();
  }
  /**
   * Tells whether the button is pressed.
   * @exception sync-public-contract: public method WarToggleButton.isPressed() returns its result at once.
   */
  isPressed(): boolean {
    const host = getToggleButtonHost(this);
    return host.pressedState;
  }
  /**
   * Sets the state programmatically (not blocked by `readOnly`/`disabled`). Fires `war-change` only when it changes.
   * @exception sync-public-contract: public method WarToggleButton.setPressed(): callers read state and events right after the call.
   */
  setPressed(next: boolean): boolean {
    const host = getToggleButtonHost(this);
    host.commit(Boolean(next), 'programmatic');
    return host.pressedState;
  }
  /**
   * Flips the state; no-op while `disabled` or `read-only`.
   * @exception sync-public-contract: public method WarToggleButton.toggle(): callers read the result right after the call.
   */
  toggle(): boolean {
    const host = getToggleButtonHost(this);
    return host.guarded(!host.pressedState);
  }
  /**
   * Presses the button; no-op while `disabled` or `read-only`.
   * @exception sync-public-contract: public method WarToggleButton.press(): callers read the result right after the call.
   */
  press(): boolean {
    const host = getToggleButtonHost(this);
    return host.guarded(true);
  }
  /**
   * Releases the button; no-op while `disabled` or `read-only`.
   * @exception sync-public-contract: public method WarToggleButton.unpress(): callers read the result right after the call.
   */
  unpress(): boolean {
    const host = getToggleButtonHost(this);
    return host.guarded(false);
  }
  /**
   * Restores `defaultPressed` (or `targetPressed`) and clears dirty/touched.
   * @exception sync-public-contract: public method WarToggleButton.reset(): callers read state right after the call, and formResetCallback calls it.
   */
  reset(targetPressed?: boolean): void {
    const host = getToggleButtonHost(this);
    host.commit(targetPressed ?? this.defaultPressed, 'programmatic');
    host.isDirty = false;
    host.isTouched = false;
    host.interacted = false;
    host.syncFlags();
  }
  /**
   * Marks the button as touched.
   * @exception sync-public-contract: public method WarToggleButton.markAsTouched(): callers read touched right after the call.
   */
  markAsTouched(): void {
    const host = getToggleButtonHost(this);
    host.isTouched = true;
    host.syncFlags();
  }
  /**
   * Marks the button as pristine.
   * @exception sync-public-contract: public method WarToggleButton.markAsPristine(): callers read dirty right after the call.
   */
  markAsPristine(): void {
    const host = getToggleButtonHost(this);
    host.isDirty = false;
    host.syncFlags();
  }
  /**
   * Returns the toggle history.
   * @exception sync-public-contract: public method WarToggleButton.getToggleHistory() returns its result at once.
   */
  getToggleHistory(): WarToggleHistoryEntry[] {
    const host = getToggleButtonHost(this);
    return host.history.map((entry) => ({ ...entry }));
  }
  /**
   * Empties the toggle history.
   * @exception sync-public-contract: public method WarToggleButton.clearToggleHistory(): callers read the history right after the call.
   */
  clearToggleHistory(): void {
    const host = getToggleButtonHost(this);
    host.history = [];
  }
}
