import {
  check,
  choice,
  defineElementExample,
  type Attribute,
} from './element-example.js';
import type { WarStack } from '@warlockcode/warui';
import type { Control } from './examples.js';

const { source, example, create } = defineElementExample({
  tag: 'war-stack',
  names: {
    html: 'war-stack',
    react: 'WarStack',
    angular: 'war-stack-angular',
    vue: 'WarStack',
    blazor: 'WarStack',
  },
});

export { check, choice };
export const stackSource = source;
export const stackExample = example;

/** Text input control. */
export function text(name: string, label: string, value: string): Control {
  return { name, label, type: 'text', default: value };
}

/** Number control. */
export function num(
  name: string,
  label: string,
  value: number,
  min: number,
  max: number,
): Control {
  return { name, label, type: 'number', default: value, min, max };
}

/** Labelled block used as a stack item. */
export function block(doc: Document, label: string): HTMLElement {
  const item = doc.createElement('div');
  item.textContent = label;
  item.style.cssText =
    'padding:var(--war-space-sm,0.5rem) var(--war-space-md,0.75rem);border:1px solid var(--war-color-border-subtle,#8888);border-radius:var(--war-radius-sm,0.25rem);background:var(--war-color-surface-subtle,transparent)';
  return item;
}

/** Creates a stack with `count` labelled blocks and the given attributes. */
export function stack(
  doc: Document,
  attributes: readonly Attribute[] = [],
  count = 4,
  labels: readonly string[] = [],
): WarStack {
  const element = create(doc, '', attributes) as WarStack;
  for (let i = 0; i < count; i++)
    element.append(block(doc, labels[i] ?? `Item ${i + 1}`));
  return element;
}

/** Applies the control values to the stack; empty strings clear an attribute. */
export function apply(
  element: HTMLElement,
  values: Record<string, unknown>,
  names: readonly string[],
): void {
  for (const name of names) {
    const value = values[name];
    if (value === true) element.setAttribute(name, '');
    else if (value === false || value === '' || value === undefined)
      element.removeAttribute(name);
    else element.setAttribute(name, String(value));
  }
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

/** Fixed-size frame around a demo. */
export function frame(
  doc: Document,
  style: string,
  ...children: Node[]
): HTMLElement {
  const box = doc.createElement('div');
  box.style.cssText = `border:1px dashed var(--war-color-border-subtle,#8888);${style}`;
  box.append(...children);
  return box;
}

/** Text readout. */
export function readout(doc: Document, content = ''): HTMLElement {
  const element = doc.createElement('output');
  element.style.cssText =
    'display:block;font-family:monospace;font-size:var(--war-font-size-xs)';
  element.textContent = content;
  return element;
}
