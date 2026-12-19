import type { WarToggleHistoryEntry } from './toggle-button-types.js';
import { pickToggleLocale, toggleConfigValue } from './toggle-button-intl.js';
import { getToggleButtonHost } from './toggle-button-host.js';
import { WarToggleButtonBaseState } from './toggle-button-base-state.js';

/** Public accessors, form callbacks and programmatic API of the toggle button. */
export abstract class WarToggleButtonBaseApi extends WarToggleButtonBaseState {
  /** Locale in effect: `locale`, then `<war-ui-config>` / `WarUIConfig`, then `lang`, then `en`. */
  get effectiveLocale(): string {
    const host = getToggleButtonHost(this);
    return pickToggleLocale(
      this.locale,
      toggleConfigValue(this, 'locale'),
      host.localizer.locale,
    );
  }
  /** True after a user toggle until `reset()` or `markAsPristine()`. */
  get dirty(): boolean {
    const host = getToggleButtonHost(this);
    return host.isDirty;
  }
  /** True after the button lost focus or `markAsTouched()` was called. */
  get touched(): boolean {
    const host = getToggleButtonHost(this);
    return host.isTouched;
  }
  get form(): HTMLFormElement | null {
    const host = getToggleButtonHost(this);
    return host.internals?.form ?? this.closest('form');
  }
  formDisabledCallback(disabled: boolean): void {
    const host = getToggleButtonHost(this);
    host.disabledByForm = disabled;
  }
  formResetCallback(): void {
    this.reset();
  }
  override click(): void {
    this.renderRoot.querySelector<HTMLElement>('[part~=base]')?.click();
  }
  override focus(options?: FocusOptions): void {
    this.renderRoot.querySelector<HTMLElement>('[part~=base]')?.focus(options);
  }
  override blur(): void {
    this.renderRoot.querySelector<HTMLElement>('[part~=base]')?.blur();
  }
  isPressed(): boolean {
    const host = getToggleButtonHost(this);
    return host.pressedState;
  }
  /** Sets the state programmatically (not blocked by `readOnly`/`disabled`). Fires `war-change` only when it changes. */
  setPressed(next: boolean): boolean {
    const host = getToggleButtonHost(this);
    host.commit(Boolean(next), 'programmatic');
    return host.pressedState;
  }
  /** Flips the state; no-op while `disabled` or `read-only`. */
  toggle(): boolean {
    const host = getToggleButtonHost(this);
    return host.guarded(!host.pressedState);
  }
  /** Presses the button; no-op while `disabled` or `read-only`. */
  press(): boolean {
    const host = getToggleButtonHost(this);
    return host.guarded(true);
  }
  /** Releases the button; no-op while `disabled` or `read-only`. */
  unpress(): boolean {
    const host = getToggleButtonHost(this);
    return host.guarded(false);
  }
  /** Restores `defaultPressed` (or `targetPressed`) and clears dirty/touched. */
  reset(targetPressed?: boolean): void {
    const host = getToggleButtonHost(this);
    host.commit(targetPressed ?? this.defaultPressed, 'programmatic');
    host.isDirty = false;
    host.isTouched = false;
    host.interacted = false;
    host.syncFlags();
  }
  markAsTouched(): void {
    const host = getToggleButtonHost(this);
    host.isTouched = true;
    host.syncFlags();
  }
  markAsPristine(): void {
    const host = getToggleButtonHost(this);
    host.isDirty = false;
    host.syncFlags();
  }
  getToggleHistory(): WarToggleHistoryEntry[] {
    const host = getToggleButtonHost(this);
    return host.history.map((entry) => ({ ...entry }));
  }
  clearToggleHistory(): void {
    const host = getToggleButtonHost(this);
    host.history = [];
  }
}
