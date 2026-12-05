import { check, choice, defineElementExample } from './element-example.js';

const { source, example, create } = defineElementExample({
  tag: 'war-text-area',
  names: {
    html: 'war-text-area',
    react: 'WarTextArea',
    angular: 'war-text-area-angular',
    vue: 'WarTextArea',
    blazor: 'WarTextArea',
  },
});

export { check, choice };
export const textAreaSource = source;
export const textAreaExample = example;
export const textArea = create;

/** Vertical stack wrapper for text area demos. */
export function stack(doc: Document, ...children: HTMLElement[]): HTMLElement {
  const box = doc.createElement('div');
  box.style.display = 'flex';
  box.style.flexDirection = 'column';
  box.style.gap = 'var(--war-space-sm)';
  box.style.inlineSize = '100%';
  box.style.maxInlineSize = '28rem';
  box.append(...children);
  return box;
}

/** Small live readout paragraph under a demo. */
export function readout(doc: Document, text = ''): HTMLElement {
  const line = doc.createElement('p');
  line.style.margin = 'var(--war-space-xs) 0 0';
  line.style.fontSize = 'var(--war-font-size-sm)';
  line.style.overflowWrap = 'anywhere';
  line.textContent = text;
  return line;
}

/** Row of demo action buttons. */
export function actions(
  doc: Document,
  buttons: readonly { label: string; onClick: () => void }[],
): HTMLElement {
  const bar = doc.createElement('div');
  bar.style.display = 'flex';
  bar.style.flexWrap = 'wrap';
  bar.style.gap = 'var(--war-space-xs)';
  for (const item of buttons) {
    const btn = doc.createElement('button');
    btn.type = 'button';
    btn.textContent = item.label;
    btn.style.padding = 'var(--war-space-xs) var(--war-space-sm)';
    btn.style.fontSize = 'var(--war-font-size-sm)';
    btn.addEventListener('click', item.onClick);
    bar.append(btn);
  }
  return bar;
}
