/** Drives a WarMaskedInput the way a person would, for tests. */
import type { WarMaskedInput } from './war-masked-input.js';

function insert(field: WarMaskedInput, text: string): void {
  const input = field.inputElement!;
  input.setRangeText(
    text,
    input.selectionStart ?? input.value.length,
    input.selectionEnd ?? input.value.length,
    'end',
  );
  input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
}

export const warMaskedInputTestUtils = {
  /** Types character by character, honouring overwrite mode. */
  type(field: WarMaskedInput, text: string): void {
    for (const char of text) if (this.press(field, char)) insert(field, char);
  },
  paste(field: WarMaskedInput, text: string): void {
    insert(field, text);
  },
  /** Sends a key; returns false when the field consumed it. */
  press(
    field: WarMaskedInput,
    key: string,
    options: KeyboardEventInit = {},
  ): boolean {
    return field.inputElement!.dispatchEvent(
      new KeyboardEvent('keydown', {
        key,
        bubbles: true,
        composed: true,
        cancelable: true,
        ...options,
      }),
    );
  },
  backspace(field: WarMaskedInput): void {
    if (!this.press(field, 'Backspace')) return;
    const input = field.inputElement!;
    const end = input.selectionEnd ?? input.value.length;
    const start = input.selectionStart ?? end;
    input.setRangeText('', start === end ? Math.max(0, end - 1) : start, end);
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  },
};
