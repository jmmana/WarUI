import {
  check,
  choice,
  defineElementExample,
  type Attribute,
} from './element-example.js';
import type { WarSkeleton } from '@warlockcode/warui';
import type { Control } from './examples.js';

const { source, example, create } = defineElementExample({
  tag: 'war-skeleton',
  names: {
    html: 'war-skeleton',
    react: 'WarSkeleton',
    angular: 'war-skeleton-angular',
    vue: 'WarSkeleton',
    blazor: 'WarSkeleton',
  },
});

export { check, choice };
export const skeletonSource = source;
export const skeletonExample = example;

/** Number control. */
export function num(
  name: string,
  label: string,
  defaultValue: number,
  min: number,
  max: number,
): Control {
  return { name, label, type: 'number', default: defaultValue, min, max };
}

/** Creates a skeleton, optionally wrapping a profile card. */
export function skeleton(
  doc: Document,
  attributes: readonly Attribute[] = [],
  content?: Node,
): WarSkeleton {
  const element = create(doc, '', attributes) as WarSkeleton;
  if (content) element.append(content);
  return element;
}

/** Plain button for demo actions. */
export function action(
  doc: Document,
  label: string,
  onClick: () => void,
): HTMLButtonElement {
  const button = doc.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.addEventListener('click', onClick);
  return button;
}

/** Sample profile card used as wrapped content. */
export function profile(doc: Document, name = 'Ada Lovelace'): HTMLElement {
  const box = doc.createElement('div');
  box.style.padding = 'var(--war-space-md)';
  box.style.border =
    'var(--war-border-width) solid var(--war-color-border-subtle)';
  box.style.borderRadius = 'var(--war-radius-md)';
  const title = doc.createElement('strong');
  title.textContent = name;
  const text = doc.createElement('p');
  text.style.margin = '0';
  text.textContent = 'Mathematician and first programmer.';
  box.append(title, text);
  return box;
}

/** Text readout. */
export function readout(doc: Document, text = ''): HTMLElement {
  const element = doc.createElement('output');
  element.style.fontFamily = 'monospace';
  element.style.fontSize = 'var(--war-font-size-xs)';
  element.textContent = text;
  return element;
}

/** Vertical stack for demo pieces. */
export function stack(doc: Document, ...children: Node[]): HTMLElement {
  const box = doc.createElement('div');
  box.style.display = 'grid';
  box.style.gap = 'var(--war-space-md)';
  box.style.maxInlineSize = '24rem';
  box.append(...children);
  return box;
}

/** Bordered box of a given inline size that clips nothing, used to show container adaptation. */
export function frame(doc: Document, width: string): HTMLElement {
  const box = doc.createElement('div');
  box.style.cssText = `inline-size:${width};max-inline-size:100%;box-sizing:border-box;padding:var(--war-space-sm);border:var(--war-border-width) dashed var(--war-color-border-subtle)`;
  return box;
}

/** Log list; `add` prepends a line. */
export function eventLog(doc: Document): {
  element: HTMLElement;
  add(line: string): void;
} {
  const element = doc.createElement('ol');
  element.style.cssText =
    'margin:0;font-family:monospace;font-size:var(--war-font-size-xs);max-block-size:8rem;overflow:auto';
  return {
    element,
    add(line) {
      const item = doc.createElement('li');
      item.textContent = line;
      element.prepend(item);
    },
  };
}

/** Pauses for the given milliseconds. */
export function wait(milliseconds: number): Promise<void> {
  return new Promise((done) => setTimeout(done, milliseconds));
}
