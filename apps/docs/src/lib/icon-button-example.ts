import { check, choice, defineElementExample } from './element-example.js';
import type { Attribute } from './element-example.js';
import type { Control } from './examples.js';

const { source, example, create } = defineElementExample({
  tag: 'war-icon-button',
  names: {
    html: 'war-icon-button',
    react: 'WarIconButton',
    angular: 'war-icon-button-angular',
    vue: 'WarIconButton',
    blazor: 'WarIconButton',
  },
});

export { check, choice };
export type { Attribute };
export const iconButtonSource = source;
export const iconButtonExample = example;
/** Creates a `war-icon-button`; `label` is required (it is the accessible name). */
export function iconButton(
  doc: Document,
  label: string,
  attributes: readonly Attribute[] = [],
  content = '',
): HTMLElement {
  return create(doc, content, [['label', label], ...attributes]);
}

/** Number control. */
export function number(
  name: string,
  label: string,
  defaultValue: number,
  min: number,
  max: number,
): Control {
  return { name, label, type: 'number', default: defaultValue, min, max };
}

/** Wraps buttons in a wrapping row. */
export function row(doc: Document, ...children: HTMLElement[]): HTMLElement {
  const box = doc.createElement('div');
  box.style.display = 'flex';
  box.style.flexWrap = 'wrap';
  box.style.alignItems = 'center';
  box.style.gap = 'var(--war-space-sm)';
  box.append(...children);
  return box;
}

/** A polite readout line. */
export function readout(doc: Document, text = ''): HTMLElement {
  const output = doc.createElement('output');
  output.style.display = 'block';
  output.style.marginBlockStart = 'var(--war-space-sm)';
  output.style.fontSize = 'var(--war-font-size-sm)';
  output.textContent = text;
  return output;
}

const group = defineElementExample({
  tag: 'war-icon-button-group',
  names: {
    html: 'war-icon-button-group',
    react: 'WarIconButtonGroup',
    angular: 'war-icon-button-group-angular',
    vue: 'WarIconButtonGroup',
    blazor: 'WarIconButtonGroup',
  },
});
const buttonTag = {
  html: 'war-icon-button',
  react: 'WarIconButton',
  angular: 'war-icon-button-angular',
  vue: 'WarIconButton',
  blazor: 'WarIconButton',
} as const;
const GROUP_ICONS = ['bold', 'italic', 'underline', 'link'] as const;

export const iconButtonGroupExample = group.example;

/** Framework source of a group holding one button per icon. */
export function iconButtonGroupSource(
  frame: keyof typeof buttonTag,
  attributes: readonly Attribute[] = [],
  icons: readonly string[] = GROUP_ICONS,
): string {
  const tag = buttonTag[frame];
  return group.source(
    frame,
    icons.map((i) => `<${tag} icon="${i}" label="${i}"></${tag}>`).join(''),
    attributes,
  );
}

/** A live `war-icon-button-group` with one `war-icon-button` per icon. */
export function iconButtonGroup(
  doc: Document,
  attributes: readonly Attribute[] = [],
  icons: readonly string[] = GROUP_ICONS,
): HTMLElement {
  const el = group.create(doc, '', attributes);
  for (const icon of icons) el.append(iconButton(doc, icon, [['icon', icon]]));
  return el;
}
