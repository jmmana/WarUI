import type { WarRadioGroup } from './war-radio-group.js';
import type { WarRadioGroupOption } from './types.js';

/** Drives a group like a user would, without knowing its internal selectors. */
export function radioGroupTester(element: WarRadioGroup) {
  const find = (value: string) =>
    [
      ...(element.shadowRoot?.querySelectorAll<HTMLInputElement>(
        'input[type="radio"]',
      ) ?? []),
    ].find((input) => input.value === value);
  return {
    async setData(options: readonly WarRadioGroupOption[]) {
      element.options = options;
      await element.updateComplete;
    },
    async click(value: string) {
      find(value)?.click();
      await element.updateComplete;
    },
    async press(key: string) {
      const input =
        find(element.value) ??
        element.shadowRoot?.querySelector('input[tabindex="0"]');
      input?.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
      );
      await element.updateComplete;
    },
    state: () => element.getState(),
  };
}

/** Named situations worth a visual snapshot. */
export const radioGroupReferenceStates = {
  empty: { options: [] },
  selected: { value: 'a' },
  disabled: { disabled: true },
  readOnly: { readOnly: true, value: 'a' },
  invalid: { invalid: true, error: 'Invalid' },
  loading: { loading: true },
  failed: { errorState: 'Failed' },
} as const;
