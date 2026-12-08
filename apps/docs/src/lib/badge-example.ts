import { check, choice, defineElementExample } from './element-example.js';
import type { Control } from './examples.js';

const { source, example, create } = defineElementExample({
  tag: 'war-badge',
  names: {
    html: 'war-badge',
    react: 'WarBadge',
    angular: 'war-badge-angular',
    vue: 'WarBadge',
    blazor: 'WarBadge',
  },
});

export { check, choice };
export const badgeSource = source;
export const badgeExample = example;
export const badge = create;

/** Wraps badges in a wrapping row. */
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

/** A token-styled region; with `theme` it becomes a `data-war-theme` scope. */
export function region(
  doc: Document,
  theme: string | undefined,
  ...children: HTMLElement[]
): HTMLElement {
  const box = doc.createElement('div');
  if (theme && theme !== 'auto') box.setAttribute('data-war-theme', theme);
  box.style.display = 'flex';
  box.style.flexWrap = 'wrap';
  box.style.alignItems = 'center';
  box.style.gap = 'var(--war-space-sm)';
  box.style.padding = 'var(--war-space-md)';
  box.style.background = 'var(--war-color-surface)';
  box.style.color = 'var(--war-color-on-surface)';
  box.style.border =
    'var(--war-border-width) solid var(--war-color-border-subtle)';
  box.style.borderRadius = 'var(--war-radius-md)';
  box.append(...children);
  return box;
}

/** A preformatted, wrapping text block (results, exported tokens). */
export function preformatted(doc: Document, content: string): HTMLElement {
  const pre = doc.createElement('pre');
  pre.textContent = content;
  pre.style.whiteSpace = 'pre-wrap';
  pre.style.maxInlineSize = '36rem';
  pre.style.fontSize = 'var(--war-font-size-xs)';
  pre.style.margin = '0';
  return pre;
}

/** A token-styled status line that shows what a demo's events reported. */
export function output(
  doc: Document,
  text = 'No event yet',
): HTMLOutputElement {
  const line = doc.createElement('output');
  line.style.display = 'block';
  line.style.marginBlockStart = 'var(--war-space-sm)';
  line.style.fontSize = 'var(--war-font-size-sm)';
  line.style.color = 'var(--war-color-on-surface)';
  line.textContent = text;
  return line;
}

/** A themed button that runs a demo action. */
export function action(
  doc: Document,
  text: string,
  run: () => void,
): HTMLElement {
  const control = doc.createElement('war-button');
  control.setAttribute('size', 'sm');
  control.setAttribute('variant', 'secondary');
  control.textContent = text;
  control.addEventListener('click', run);
  return control;
}

/** A polite, labelled readout line (computed name, key log, tracker ...). */
export function readout(doc: Document, text = ''): HTMLElement {
  const output = doc.createElement('output');
  output.style.display = 'block';
  output.style.marginBlockStart = 'var(--war-space-sm)';
  output.style.fontSize = 'var(--war-font-size-sm)';
  output.style.fontFamily = 'var(--war-font-family-mono, monospace)';
  output.style.whiteSpace = 'pre-wrap';
  output.textContent = text;
  return output;
}

/** Number control (rendered as an input with min and max). */
export function number(
  name: string,
  label: string,
  defaultValue: number,
  min: number,
  max: number,
): Control {
  return { name, label, type: 'number', default: defaultValue, min, max };
}

/** A positioned square or circular host (token-styled) that a badge can be anchored to. */
export function anchor(
  doc: Document,
  shape: 'square' | 'circle',
  ...children: HTMLElement[]
): HTMLElement {
  const box = doc.createElement('div');
  box.style.position = 'relative';
  box.style.display = 'inline-block';
  box.style.inlineSize = '3rem';
  box.style.blockSize = '3rem';
  box.style.margin = 'var(--war-space-md)';
  box.style.background =
    'var(--war-color-surface-variant, var(--war-color-border))';
  box.style.border = 'var(--war-border-width) solid var(--war-color-border)';
  box.style.borderRadius =
    shape === 'circle' ? 'var(--war-radius-full)' : 'var(--war-radius-md)';
  box.append(...children);
  return box;
}

/** A positioned card the badge can be pinned to. */
export function card(doc: Document, ...children: HTMLElement[]): HTMLElement {
  const box = doc.createElement('div');
  box.style.position = 'relative';
  box.style.minInlineSize = '12rem';
  box.style.minBlockSize = '6rem';
  box.style.padding = 'var(--war-space-lg)';
  box.style.border = 'var(--war-border-width) solid var(--war-color-border)';
  box.style.borderRadius = 'var(--war-radius-md)';
  box.textContent = 'Card';
  box.append(...children);
  return box;
}

/** Number or slider control. */
export function range(
  name: string,
  label: string,
  defaultValue: number,
  min: number,
  max: number,
): Control {
  return { name, label, type: 'number', default: defaultValue, min, max };
}

/** Text control. */
export function field(
  name: string,
  label: string,
  defaultValue: string,
): Control {
  return { name, label, type: 'text', default: defaultValue };
}

/** Wraps a badge on a host (a plain box standing in for an icon button). */
export function host(doc: Document, ...children: HTMLElement[]): HTMLElement {
  const box = doc.createElement('div');
  box.style.display = 'inline-flex';
  box.style.alignItems = 'center';
  box.style.gap = 'var(--war-space-sm)';
  const label = doc.createElement('span');
  label.textContent = 'Inbox';
  box.append(label, ...children);
  return box;
}
