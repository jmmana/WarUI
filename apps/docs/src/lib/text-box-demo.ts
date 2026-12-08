import type { WarTextBox } from '@warlockcode/warui';

/** Buttons that call something on the live field, shown under it. */
export function addActions(
  field: HTMLElement,
  actions: readonly (readonly [string, (box: WarTextBox) => void])[],
): void {
  const row = field.ownerDocument.createElement('div');
  row.style.display = 'flex';
  row.style.flexWrap = 'wrap';
  row.style.gap = '8px';
  for (const [label, run] of actions) {
    const button = field.ownerDocument.createElement('war-button');
    button.textContent = label;
    button.addEventListener('click', () => run(field as WarTextBox));
    row.append(button);
  }
  field.after(row);
}

/** Types into the field the way a keyboard would, through the native input. */
export function typeInto(field: WarTextBox, text: string): void {
  const input = field.inputElement;
  if (!input) return;
  input.value = text;
  input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
}
