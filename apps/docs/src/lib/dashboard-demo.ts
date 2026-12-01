// Single import point of the dashboard engine for the docs examples.
export * from '../../../../packages/core/src/dashboard/index.js';

/** Creates an absolutely or statically styled box with text. */
export function box(
  doc: Document,
  text: string,
  style: Partial<CSSStyleDeclaration>,
): HTMLElement {
  const element = doc.createElement('div');
  element.textContent = text;
  Object.assign(element.style, style);
  return element;
}