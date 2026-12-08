import {
  check,
  choice,
  defineElementExample,
  type Attribute,
} from './element-example.js';
import type { WarSpinner } from '@warlockcode/warui';
import type { Control } from './examples.js';

const { source, example, create } = defineElementExample({
  tag: 'war-spinner',
  names: {
    html: 'war-spinner',
    react: 'WarSpinner',
    angular: 'war-spinner-angular',
    vue: 'WarSpinner',
    blazor: 'WarSpinner',
  },
});

export { check, choice };
export const spinnerSource = source;
export const spinnerExample = example;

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

/** Builds the live attribute list from control values; `false` and empty values are omitted. */
export function attrs(
  values: Readonly<Record<string, string | boolean | number>>,
  names: Readonly<Record<string, string>>,
): Attribute[] {
  const list: Attribute[] = [];
  for (const [control, attribute] of Object.entries(names)) {
    const value = values[control];
    if (value === undefined || value === false || value === '') continue;
    list.push([attribute, value === true ? true : String(value)]);
  }
  return list;
}

/** Creates a spinner inside a neutral card. */
export function spinner(
  doc: Document,
  attributes: readonly Attribute[] = [],
): HTMLElement {
  return create(doc, '', attributes);
}

/** Creates a spinner typed with its imperative API. */
export function liveSpinner(
  doc: Document,
  attributes: readonly Attribute[] = [],
): WarSpinner {
  return create(doc, '', attributes) as WarSpinner;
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

/** Small monospace log list; `add` prepends a line. */
export function eventLog(doc: Document): {
  element: HTMLElement;
  add(line: string): void;
} {
  const element = doc.createElement('ol');
  element.style.margin = '0';
  element.style.paddingInlineStart = 'var(--war-space-lg)';
  element.style.fontFamily = 'monospace';
  element.style.fontSize = 'var(--war-font-size-xs)';
  element.style.maxBlockSize = '8rem';
  element.style.overflow = 'auto';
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

/** Bordered, rounded block of sample content that an overlay can cover; its size follows its content. */
export function panel(doc: Document, ...children: Node[]): HTMLElement {
  const box = doc.createElement('div');
  box.style.display = 'flex';
  box.style.flexDirection = 'column';
  box.style.gap = 'var(--war-space-sm)';
  box.style.maxInlineSize = '24rem';
  box.style.padding = 'var(--war-space-lg)';
  box.style.border =
    'var(--war-border-width) solid var(--war-color-border-subtle)';
  box.style.borderRadius = 'var(--war-radius-lg)';
  box.style.background = 'var(--war-color-surface)';
  box.style.color = 'var(--war-color-on-surface)';
  box.append(...children);
  return box;
}

/** Paragraph of sample text. */
export function paragraph(doc: Document, text: string): HTMLParagraphElement {
  const element = doc.createElement('p');
  element.style.margin = '0';
  element.textContent = text;
  return element;
}

/** Neutral card that frames the spinner and optional neighbours. */
export function card(doc: Document, ...children: Node[]): HTMLElement {
  const box = doc.createElement('div');
  box.style.display = 'inline-flex';
  box.style.alignItems = 'center';
  box.style.gap = 'var(--war-space-md)';
  box.style.padding = 'var(--war-space-lg)';
  box.style.border =
    'var(--war-border-width) solid var(--war-color-border-subtle)';
  box.style.borderRadius = 'var(--war-radius-md)';
  box.style.background = 'var(--war-color-surface)';
  box.append(...children);
  return box;
}
