import {
  check,
  choice,
  defineElementExample,
  type Attribute,
} from './element-example.js';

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
export const dividerSource = (
  frame: Parameters<typeof source>[0],
  attributes: readonly Attribute[] = [],
): string => source(frame, '', attributes);

export const dividerExample = example;

/** Builds a divider between two labelled blocks, in a row when vertical. */
export function divider(
  doc: Document,
  attributes: readonly Attribute[] = [],
): HTMLElement {
  return create(doc, '', attributes);
}

/**
 * Lays a divider out between two text blocks. Vertical dividers sit in a flex
 * row (as in a toolbar); horizontal ones in a column.
 */
export function stage(
  doc: Document,
  line: HTMLElement,
  vertical = false,
): HTMLElement {
  const wrapper = doc.createElement('div');
  wrapper.style.cssText = vertical
    ? 'display:flex;align-items:stretch;gap:var(--war-space-sm);min-block-size:4rem'
    : 'display:block';
  const before = doc.createElement('span');
  before.textContent = vertical ? 'Start' : 'Above the divider';
  const after = doc.createElement('span');
  after.textContent = vertical ? 'End' : 'Below the divider';
  if (!vertical) {
    before.style.display = 'block';
    after.style.display = 'block';
  }
  wrapper.append(before, line, after);
  return wrapper;
}
