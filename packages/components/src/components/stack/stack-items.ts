/** Item detection helpers of WarStack. */

const REPLACED = new Set([
  'img',
  'svg',
  'canvas',
  'video',
  'audio',
  'iframe',
  'input',
  'select',
  'textarea',
  'button',
  'hr',
  'progress',
  'meter',
  'object',
  'embed',
  'slot',
]);
const SIZED = [
  'width',
  'height',
  'minWidth',
  'minHeight',
  'inlineSize',
  'blockSize',
] as const;

/**
 * True for a conditional placeholder that renders nothing: no element
 * children, only whitespace text, and nothing that gives it a size or a
 * meaning (replaced elements, custom elements, explicit size, `aria-label`,
 * `data-war-keep`).
 * @exception default-path
 */
export function isEmptyItem(element: Element): boolean {
  const tag = element.localName;
  if (REPLACED.has(tag) || tag.includes('-')) return false;
  if (element.children.length > 0 || (element.textContent ?? '').trim() !== '')
    return false;
  if (
    element.hasAttribute('data-war-keep') ||
    element.hasAttribute('aria-label') ||
    element.hasAttribute('aria-labelledby') ||
    element.hasAttribute('role') ||
    element.hasAttribute('tabindex')
  )
    return false;
  const style = (element as HTMLElement).style;
  return !style || SIZED.every((name) => !style[name]);
}
