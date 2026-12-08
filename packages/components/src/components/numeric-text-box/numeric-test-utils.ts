import { WarNumericTextBox } from './war-numeric-text-box.js';

type Fields = Partial<WarNumericTextBox>;

/** Test helpers for WarNumericTextBox that work with any test runner. */
export const warTestUtils = {
  /** Creates, mounts and waits for a field. */
  async mount(properties: Fields = {}, parent: Element = document.body) {
    const field = new WarNumericTextBox();
    Object.assign(field, properties);
    parent.append(field);
    await field.updateComplete;
    return field;
  },
  /** The native input inside the field. */
  input(field: WarNumericTextBox): HTMLInputElement {
    const input = field.shadowRoot?.querySelector('input');
    if (!input) throw new Error('war-numeric-text-box is not rendered');
    return input;
  },
  /** Types text like a user would (input event, no commit). */
  type(field: WarNumericTextBox, text: string): void {
    const input = warTestUtils.input(field);
    input.value = text;
    input.dispatchEvent(new InputEvent('input'));
  },
  /** Presses one key on the field. */
  press(field: WarNumericTextBox, key: string, init: KeyboardEventInit = {}) {
    const event = new KeyboardEvent('keydown', {
      key,
      cancelable: true,
      ...init,
    });
    warTestUtils.input(field).dispatchEvent(event);
    return event;
  },
  /** Sets the value from data, as a model binding would, and waits for render. */
  async setData(field: WarNumericTextBox, value: number | null) {
    field.value = value;
    await field.updateComplete;
  },
  /** Plays a list of typed texts and keys, committing on blur. */
  async interact(
    field: WarNumericTextBox,
    steps: readonly (string | { key: string })[],
  ) {
    for (const step of steps) {
      if (typeof step === 'string') warTestUtils.type(field, step);
      else warTestUtils.press(field, step.key);
    }
    warTestUtils.input(field).dispatchEvent(new FocusEvent('blur'));
    await field.updateComplete;
  },
};
