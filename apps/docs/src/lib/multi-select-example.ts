import type { WarMultiSelect } from '@warlockcode/warui';
import { defineListboxExample, innerInput } from './listbox-example.js';

export { countries } from './listbox-example.js';

/** Live example of one WarMultiSelect feature, with an event log and a theme switch. */
export const warMultiSelectExample = defineListboxExample<WarMultiSelect>({
  tag: 'war-multi-select',
  react: 'WarMultiSelect',
});

/** Sends a keydown to the inner input and resolves with the visible keyboard state once rendered. */
export async function pressKey(
  field: WarMultiSelect,
  key: string,
  init: KeyboardEventInit = {},
  target?: Element | null,
): Promise<ReturnType<typeof keyState>> {
  const input = innerInput(field);
  const node = target ?? field.shadowRoot?.activeElement ?? input;
  if (!target && !field.shadowRoot?.activeElement) input?.focus();
  node?.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
      composed: true,
      ...init,
    }),
  );
  await field.updateComplete;
  return keyState(field);
}

/** Open state, active option, selection size and live-region text of a field. */
export function keyState(field: WarMultiSelect) {
  const root = field.shadowRoot;
  const input = root?.querySelector('[part=input]');
  const id = input?.getAttribute('aria-activedescendant');
  return {
    open: input?.getAttribute('aria-expanded') === 'true',
    active: id ? (root?.getElementById(id)?.textContent?.trim() ?? null) : null,
    selected: field.value,
    focus: root?.activeElement?.getAttribute('part')?.split(' ')[0] ?? null,
    focusLabel: root?.activeElement?.getAttribute('part')?.includes('chip')
      ? (root.activeElement.textContent?.replace(/\s+/g, ' ').trim() ?? null)
      : null,
    help: root?.querySelectorAll('[part=key-help] dt').length ?? 0,
    said: root?.querySelector('[part=status]')?.textContent?.trim() ?? '',
  };
}

/** Modifier init for the platform's Mod key: Cmd on Apple, Ctrl elsewhere. */
export function modInit(extra: KeyboardEventInit = {}): KeyboardEventInit {
  const apple = /mac|iphone|ipad/i.test(
    typeof navigator === 'undefined' ? '' : navigator.platform,
  );
  return apple ? { metaKey: true, ...extra } : { ctrlKey: true, ...extra };
}

/** Types text into the inner input the way a user does, firing input events. */
export async function typeText(
  field: WarMultiSelect,
  text: string,
): Promise<ReturnType<typeof keyState>> {
  const input = innerInput(field);
  if (input) {
    input.focus();
    input.value = text;
    input.dispatchEvent(
      new InputEvent('input', { bubbles: true, composed: true }),
    );
  }
  await field.updateComplete;
  return keyState(field);
}

/** Dispatches a pointer-style event on the option with this label and resolves the field state. */
export async function pointerOption(
  field: WarMultiSelect,
  label: string,
  type: string,
  init: MouseEventInit & { pointerType?: string } = {},
): Promise<ReturnType<typeof keyState>> {
  const { pointerType = 'mouse', ...rest } = init;
  const option = [
    ...(field.shadowRoot?.querySelectorAll('[role=option]') ?? []),
  ].find((o) => o.textContent?.trim() === label);
  const event = new MouseEvent(type, {
    bubbles: true,
    cancelable: true,
    composed: true,
    ...rest,
  });
  Object.defineProperty(event, 'pointerType', { value: pointerType });
  if (
    type.startsWith('pointer') &&
    type !== 'pointerdown' &&
    type !== 'pointermove'
  )
    document.dispatchEvent(event);
  else option?.dispatchEvent(event);
  await field.updateComplete;
  return keyState(field);
}

/** Dispatches a pointer event on the document, as the browser does for cancels and releases. */
export async function pointerDocument(
  field: WarMultiSelect,
  type: string,
  init: MouseEventInit = {},
): Promise<ReturnType<typeof keyState>> {
  document.dispatchEvent(
    new MouseEvent(type, { bubbles: true, composed: true, ...init }),
  );
  await field.updateComplete;
  return keyState(field);
}

/** Clicks the option with this label. */
export function clickOption(
  field: WarMultiSelect,
  label: string,
  init: MouseEventInit = {},
) {
  return pointerOption(field, label, 'click', init);
}

/** Presses the first element matching the selector, as a pointer would, then resolves the state. */
export async function press(
  field: WarMultiSelect,
  selector: string,
): Promise<ReturnType<typeof keyState>> {
  const target = field.ownerDocument.querySelector(selector);
  target?.dispatchEvent(
    new MouseEvent('pointerdown', { bubbles: true, composed: true }),
  );
  await field.updateComplete;
  return keyState(field);
}
