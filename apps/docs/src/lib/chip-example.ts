import { check, choice, defineElementExample } from './element-example.js';

const { source, example, create } = defineElementExample({
  tag: 'war-chip',
  names: {
    html: 'war-chip',
    react: 'WarChip',
    angular: 'war-chip-angular',
    vue: 'WarChip',
    blazor: 'WarChip',
  },
});

export { check, choice };
export const chipSource = source;
export const chipExample = example;
export const chip = create;

/** Wraps chips in a wrapping row. */
export function row(doc: Document, ...children: HTMLElement[]): HTMLElement {
  const box = doc.createElement('div');
  box.style.display = 'flex';
  box.style.flexWrap = 'wrap';
  box.style.alignItems = 'center';
  box.style.gap = 'var(--war-space-sm)';
  box.style.maxInlineSize = '20rem';
  box.append(...children);
  return box;
}

/** Element with a slot name and text, appended to a chip as slotted content. */
export function slotted(
  doc: Document,
  slot: string,
  content: string,
): HTMLElement {
  const span = doc.createElement('span');
  if (slot) span.slot = slot;
  span.textContent = content;
  return span;
}
