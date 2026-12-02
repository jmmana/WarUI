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
