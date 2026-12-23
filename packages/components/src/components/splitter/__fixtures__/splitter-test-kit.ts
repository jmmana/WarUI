import '../war-splitter.js';
import type { WarSplitter } from '../war-splitter.js';

/** Creates a connected splitter with panes titled One, Two and Three. */
export async function makeSplitter(
  props: Partial<WarSplitter> = {},
  attributes: Record<string, string> = {},
  sizes: string[] = ['', '', ''],
): Promise<WarSplitter> {
  const element = document.createElement('war-splitter');
  Object.assign(element, props);
  for (const [name, value] of Object.entries(attributes))
    element.setAttribute(name, value);
  ['One', 'Two', 'Three'].forEach((title, index) => {
    const pane = document.createElement('div');
    pane.dataset['title'] = title;
    pane.dataset['collapsible'] = '';
    if (sizes[index]) pane.dataset['size'] = sizes[index]!;
    pane.textContent = title;
    element.append(pane);
  });
  document.body.append(element);
  await element.updateComplete;
  return element;
}

/** The divider elements in the shadow DOM. */
export const dividersOf = (el: WarSplitter): HTMLElement[] => [
  ...el.shadowRoot!.querySelectorAll<HTMLElement>('[role="separator"]'),
];

/** Builds a pointer event with coordinates. */
export function pointerAt(type: string, x: number, y = 0): PointerEvent {
  return new PointerEvent(type, {
    bubbles: true,
    composed: true,
    clientX: x,
    clientY: y,
    button: 0,
    pointerId: 1,
  });
}

/** Dispatches a key press on an element. */
export function press(
  target: HTMLElement,
  key: string,
  init: KeyboardEventInit = {},
): void {
  target.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, ...init }),
  );
}
