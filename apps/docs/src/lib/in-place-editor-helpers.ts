import type { WarInPlaceEditor } from '@warlockcode/warui';

/** The class of the element, for its static helpers. */
export function Editor(): typeof WarInPlaceEditor {
  return customElements.get('war-in-place-editor') as typeof WarInPlaceEditor;
}

/** The editing field of an editor. */
export function field(s: WarInPlaceEditor): HTMLInputElement {
  return s.shadowRoot?.querySelector('.field') as HTMLInputElement;
}

/** The display button of an editor. */
export function display(s: WarInPlaceEditor): HTMLButtonElement {
  return s.shadowRoot?.querySelector('.display') as HTMLButtonElement;
}

/** Text inside the shadow tree. */
export function shadowText(s: WarInPlaceEditor): string {
  return s.shadowRoot?.textContent ?? '';
}

/** Waits until pending saves and renders are done. */
export async function settle(s: WarInPlaceEditor): Promise<void> {
  await new Promise((done) => setTimeout(done, 0));
  await s.updateComplete;
}

export async function press(
  s: WarInPlaceEditor,
  key: string,
  init: KeyboardEventInit = {},
): Promise<void> {
  field(s).dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      composed: true,
      ...init,
    }),
  );
  await settle(s);
}

export async function typeInto(
  s: WarInPlaceEditor,
  text: string,
): Promise<void> {
  const target = field(s);
  target.value = text;
  target.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  await settle(s);
}

export async function leave(s: WarInPlaceEditor): Promise<void> {
  field(s).dispatchEvent(new FocusEvent('blur', { relatedTarget: null }));
  await settle(s);
}

/** Another editor next to the first one. */
export async function peer(
  s: WarInPlaceEditor,
  props: Record<string, unknown> = {},
): Promise<WarInPlaceEditor> {
  const other = s.ownerDocument.createElement('war-in-place-editor');
  Object.assign(other, props);
  s.parentElement?.append(other);
  await other.updateComplete;
  return other;
}
export { inPlaceEditorInteract, inPlaceEditorSetData } from '@warlockcode/warui';
