import '../war-anchor.js';
import type { WarAnchor } from '../war-anchor.js';

export const sections = [
  { id: 'one', label: 'One' },
  { id: 'two', label: 'Two', children: [{ id: 'three', label: 'Three' }] },
];

/** Waits a short time for observers and loaders. */
export const pause = (ms = 20): Promise<void> =>
  new Promise((done) => setTimeout(done, ms));

/** Creates the target headings and a connected anchor. */
export async function makeAnchor(
  props: Partial<WarAnchor> = {},
): Promise<WarAnchor> {
  for (const id of ['one', 'two', 'three']) {
    const heading = document.createElement('h2');
    heading.id = id;
    heading.textContent = id;
    document.body.append(heading);
  }
  const el = document.createElement('war-anchor') as WarAnchor;
  Object.assign(el, { items: sections, behavior: 'instant', ...props });
  document.body.append(el);
  await el.updateComplete;
  await pause();
  return el;
}

/** Returns the rendered link elements. */
export const linksOf = (el: WarAnchor): HTMLElement[] => [
  ...el.shadowRoot!.querySelectorAll<HTMLElement>('[part~="link"]'),
];
