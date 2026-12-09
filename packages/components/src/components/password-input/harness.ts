import type { WarPasswordInput } from './war-password-input.js';

/** Framework-neutral test driver. It never returns the value. */
export function passwordInputHarness(field: WarPasswordInput) {
  const query = <T extends Element>(selector: string) =>
    field.shadowRoot!.querySelector<T>(selector);
  return {
    async type(value: string): Promise<void> {
      await field.updateComplete;
      const input = query<HTMLInputElement>('[part=input]')!;
      input.value = value;
      input.dispatchEvent(
        new InputEvent('input', { bubbles: true, composed: true }),
      );
      await field.updateComplete;
    },
    async press(testId: string): Promise<void> {
      query<HTMLButtonElement>(`[data-testid="${testId}"]`)?.click();
      await field.updateComplete;
    },
    state: () => field.diagnostics(),
  };
}
