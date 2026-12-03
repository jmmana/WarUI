import { check, choice, defineElementExample } from './element-example.js';

const { source, example, create } = defineElementExample({
  tag: 'war-divider',
  names: {
    html: 'war-divider',
    react: 'WarDivider',
    angular: 'war-divider-angular',
    vue: 'WarDivider',
    blazor: 'WarDivider',
  },
});

export { check, choice };
export const dividerSource = source;
export const dividerExample = example;
export const divider = create;

/** Wraps a divider in a flex row or a column so that both orientations show. */
export function stage(
  doc: Document,
  direction: 'row' | 'column',
  ...children: HTMLElement[]
): HTMLElement {
  const box = doc.createElement('div');
  box.style.display = 'flex';
  box.style.flexDirection = direction;
  box.style.alignItems = direction === 'row' ? 'center' : 'stretch';
  box.style.gap = 'var(--war-space-sm)';
  box.style.minBlockSize = direction === 'row' ? '3rem' : '';
  box.append(...children);
  return box;
}

/** Plain semantic host element (`ul`, `div`, `fieldset`, …) with optional attributes. */
export function host(
  doc: Document,
  tag: string,
  attributes: Record<string, string>,
  ...children: Node[]
): HTMLElement {
  const element = doc.createElement(tag);
  for (const [name, value] of Object.entries(attributes))
    element.setAttribute(name, value);
  element.append(...children);
  return element;
}

/** Waits until a divider has rendered, so readouts see its final attributes. */
export async function settled(element: HTMLElement): Promise<void> {
  await (element as HTMLElement & { updateComplete?: Promise<unknown> })
    .updateComplete;
}

/** Plain readout box for computed values; never sends anything anywhere. */
export function readout(
  doc: Document,
  title: string,
  lines: readonly string[],
): HTMLElement {
  const box = doc.createElement('pre');
  box.setAttribute('aria-label', title);
  box.style.margin = '0';
  box.style.whiteSpace = 'pre-wrap';
  box.style.fontSize = 'var(--war-font-size-sm)';
  box.textContent = [`${title}:`, ...lines].join('\n');
  return box;
}

export function text(doc: Document, content: string): HTMLElement {
  const span = doc.createElement('span');
  span.textContent = content;
  return span;
}
