/** Test helpers that drive WarPinInput like a user, without internal selectors. */
import type { WarPinInput } from './war-pin-input.js';

function boxes(element: WarPinInput): HTMLInputElement[] {
  return Array.from(
    element.shadowRoot?.querySelectorAll<HTMLInputElement>('input') ?? [],
  );
}

/** Pastes a code the way the user would. */
export async function pastePinInputCode(
  element: WarPinInput,
  code: string,
): Promise<void> {
  const event = new Event('paste', { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'clipboardData', {
    value: { getData: () => code },
  });
  boxes(element)[0]?.dispatchEvent(event);
  await element.updateComplete;
}

/** Types a code character by character. */
export async function enterPinInputCode(
  element: WarPinInput,
  code: string,
): Promise<void> {
  for (const char of code) {
    const all = boxes(element);
    const input = all.length === 1 ? all[0] : all[element.value.length];
    if (!input) return;
    input.value = all.length === 1 ? element.value + char : char;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await element.updateComplete;
  }
}
