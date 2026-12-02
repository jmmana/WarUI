import { check, choice, defineElementExample } from './element-example.js';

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
