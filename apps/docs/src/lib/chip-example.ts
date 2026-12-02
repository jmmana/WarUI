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

const groupDefinition = defineElementExample({
  tag: 'war-chip-group',
  names: {
    html: 'war-chip-group',
    react: 'WarChipGroup',
    angular: 'war-chip-group-angular',
    vue: 'WarChipGroup',
    blazor: 'WarChipGroup',
  },
});

export const groupSource = groupDefinition.source;
export const groupExample = groupDefinition.example;
export const chipGroup = groupDefinition.create;

/** Chips with the given labels, created for the group demos. */
export function chipsOf(
  doc: Document,
  labels: readonly string[],
  attributes: readonly [string, string | true][] = [],
): HTMLElement[] {
  return labels.map((label) =>
    chip(doc, '', [['label', label], ...attributes]),
  );
}

/** Source of a group with one chip per label, for every framework. */
export function groupWithChipsSource(
  frame: Parameters<typeof chipSource>[0],
  labels: readonly string[],
  groupAttributes: readonly [string, string | true][] = [],
  chipAttributes: readonly [string, string | true][] = [],
): string {
  const children = labels
    .map(
      (label) =>
        `  ${chipSource(frame, '', [['label', label], ...chipAttributes])}`,
    )
    .join('\n');
  return groupSource(frame, `\n${children}\n`, groupAttributes);
}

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
