import type { WarListBox } from '../war-list-box.js';

/** Helper for tests: create list box. */
export async function createListBox(
  props: Partial<WarListBox> = {},
  attrs: Record<string, string> = {},
) {
  const element = document.createElement('war-list-box') as WarListBox;
  for (const [name, value] of Object.entries(attrs))
    element.setAttribute(name, value);
  element.items = ['apple', 'banana', 'cherry', 'date'];
  Object.assign(element, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}

/** Helper for tests: get root. */
export const getRoot = (element: WarListBox) => element.shadowRoot!;
/** Helper for tests: get options. */
export const getOptions = (element: WarListBox) =>
  Array.from(getRoot(element).querySelectorAll('[role="option"]'));
