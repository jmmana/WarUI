import '../war-masonry.js';
import type { WarMasonry } from '../war-masonry.js';

/** Waits for renders and scheduled layouts. */
export async function settleMasonry(el: WarMasonry): Promise<void> {
  for (let round = 0; round < 3; round++) {
    await el.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 5));
  }
}

/** Creates a connected masonry with data items titled A, B and C. */
export async function makeMasonry(
  props: Partial<WarMasonry> = {},
): Promise<WarMasonry> {
  const el = document.createElement('war-masonry');
  el.items = [
    { id: 'a', title: 'A' },
    { id: 'b', title: 'B' },
    { id: 'c', title: 'C' },
  ];
  Object.assign(el, props);
  document.body.append(el);
  await settleMasonry(el);
  return el;
}

/** The keys of the rendered items in order. */
export const keysOf = (el: WarMasonry): string[] =>
  el.getAccessibilitySnapshot().map((entry) => entry.key);
