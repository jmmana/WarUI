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

const inputDefinition = defineElementExample({
  tag: 'war-chip-input',
  names: {
    html: 'war-chip-input',
    react: 'WarChipInput',
    angular: 'war-chip-input-angular',
    vue: 'WarChipInput',
    blazor: 'WarChipInput',
  },
});

export const chipInputSource = inputDefinition.source;
export const chipInputExample = inputDefinition.example;
export const chipInput = inputDefinition.create;

/** Source of a chip input; `property` (html only) shows how to set a non-attribute property. */
export function chipInputSourceWith(
  frame: Parameters<typeof chipSource>[0],
  attributes: readonly [string, string | true][],
  property = '',
): string {
  const base = chipInputSource(frame, '', attributes);
  if (!property) return base;
  return frame === 'html'
    ? `${base}\n<script>\n  document.querySelector('war-chip-input').${property};\n</script>`
    : `${base}\n<!-- set the \`${property.split(' ')[0]}\` property in code -->`;
}

/** Appends a one-line log of the `war-*` events of the element, for the demos. */
export function logEvents(
  target: HTMLElement,
  element: HTMLElement,
  names: readonly string[],
): void {
  const doc = target.ownerDocument;
  const log = doc.createElement('output');
  log.setAttribute('aria-live', 'polite');
  log.style.display = 'block';
  log.style.marginBlockStart = 'var(--war-space-sm)';
  log.style.fontSize = 'var(--war-font-size-sm)';
  log.textContent = 'Events: none yet';
  for (const name of names) {
    element.addEventListener(name, (event) => {
      const detail = JSON.stringify((event as CustomEvent).detail);
      log.textContent = `${name}: ${detail}`;
    });
  }
  target.append(log);
}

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

/** Small text line used as a live readout under a demo. */
export function readout(doc: Document, text = ''): HTMLElement {
  const line = doc.createElement('p');
  line.style.margin = 'var(--war-space-sm) 0 0';
  line.style.fontSize = 'var(--war-font-size-sm)';
  line.style.overflowWrap = 'anywhere';
  line.textContent = text;
  return line;
}

/** Ordered log whose `add` appends one line, newest last, keeping the last `limit`. */
export function logOf(
  doc: Document,
  limit = 6,
): { element: HTMLElement; add(text: string): void } {
  const list = doc.createElement('ol');
  list.style.margin = 'var(--war-space-sm) 0 0';
  list.style.paddingInlineStart = 'var(--war-space-lg)';
  list.style.fontSize = 'var(--war-font-size-sm)';
  return {
    element: list,
    add(text) {
      const item = doc.createElement('li');
      item.textContent = text;
      list.append(item);
      while (list.children.length > limit) list.firstElementChild?.remove();
    },
  };
}

/** Dispatches a keydown on the chip's inner control, as a keyboard user would. */
export function pressKey(chipElement: HTMLElement, key: string): void {
  const inner = chipElement.shadowRoot?.querySelector<HTMLElement>(
    '[part=remove], [part=control]',
  );
  (inner ?? chipElement).dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );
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
