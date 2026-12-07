/** Test driver for `<war-toggle-button>` that hides the Shadow DOM structure. */
import type { WarToggleButton } from './war-toggle-button.js';

export interface ToggleButtonDriver {
  toggle(): Promise<void>;
  pressSpace(): Promise<void>;
  pressEnter(): Promise<void>;
  isPressed(): boolean;
  isDisabled(): boolean;
  isReadOnly(): boolean;
}

/** Wraps a toggle button; uses the accessible button role, never internal class names. */
export function createToggleButtonDriver(
  el: WarToggleButton,
): ToggleButtonDriver {
  const button = (): HTMLElement => {
    const b = el.shadowRoot?.querySelector<HTMLElement>('button[aria-pressed]');
    if (!b) throw new Error('war-toggle-button has not rendered a button yet');
    return b;
  };
  const key = async (name: string): Promise<void> => {
    const b = button();
    b.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: name,
        bubbles: true,
        cancelable: true,
      }),
    );
    b.click(); // browsers turn Enter/Space on a button into a click
    b.dispatchEvent(
      new KeyboardEvent('keyup', {
        key: name,
        bubbles: true,
        cancelable: true,
      }),
    );
    await el.updateComplete;
  };
  return {
    async toggle() {
      button().click();
      await el.updateComplete;
    },
    pressSpace: () => key(' '),
    pressEnter: () => key('Enter'),
    isPressed: () => button().getAttribute('aria-pressed') === 'true',
    isDisabled: () => button().hasAttribute('disabled') || el.disabled,
    isReadOnly: () => el.readOnly,
  };
}
