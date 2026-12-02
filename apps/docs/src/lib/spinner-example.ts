import {
  check,
  choice,
  defineElementExample,
  type Attribute,
} from './element-example.js';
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

/** Neutral card that frames the spinner and optional neighbours. */
export function card(doc: Document, ...children: Node[]): HTMLElement {
  const box = doc.createElement('div');
  box.style.display = 'inline-flex';
  box.style.alignItems = 'center';
  box.style.gap = 'var(--war-space-md)';
  box.style.padding = 'var(--war-space-lg)';
  box.style.border = 'var(--war-border-width) solid var(--war-color-border-subtle)';
  box.style.borderRadius = 'var(--war-radius-md)';
  box.style.background = 'var(--war-color-surface)';
  box.append(...children);
  return box;
}
