/** Semantic role of a stack; `none` keeps the stack a plain layout container. */
export type WarStackRole = 'none' | 'group' | 'list' | 'region';

export const STACK_ROLES: readonly WarStackRole[] = [
  'none',
  'group',
  'list',
  'region',
];

/** Normalizes `ariaRole`; anything unknown means `none`. */
export function normalizeRole(value: unknown): WarStackRole {
  const text = typeof value === 'string' ? value.trim().toLowerCase() : '';
  return (STACK_ROLES as readonly string[]).includes(text)
    ? (text as WarStackRole)
    : 'none';
}

/** Elements that can take keyboard focus. */
export const STACK_FOCUSABLE =
  'a[href], area[href], button, input:not([type="hidden" i]), select, textarea, summary, [contenteditable]:not([contenteditable="false"]), [tabindex]';

/** `tabindex` values that roving focus replaced, so they can be restored. */
export const originalTabindex = new WeakMap<Element, string | null>();

/** True when the element is a keyboard focus stop, ignoring the `tabindex` set by roving focus. */
export function isTabbable(element: Element): boolean {
  if (!element.matches(STACK_FOCUSABLE)) return false;
  if (
    element.hasAttribute('disabled') ||
    (element as { disabled?: boolean }).disabled === true
  )
    return false;
  if (element.closest('[hidden], [inert], [data-war-empty]')) return false;
  const tabindex = originalTabindex.has(element)
    ? originalTabindex.get(element)
    : element.getAttribute('tabindex');
  return tabindex === null || tabindex === undefined || !(Number(tabindex) < 0);
}

/** The focusable items inside the stack, in DOM order. */
export function focusableItems(host: Element): HTMLElement[] {
  return Array.from(host.querySelectorAll<HTMLElement>(STACK_FOCUSABLE)).filter(
    isTabbable,
  );
}

/** True for controls that use the arrow keys themselves. */
export function usesArrowKeys(element: Element): boolean {
  const tag = element.localName;
  if (tag === 'textarea' || tag === 'select') return true;
  if (element.hasAttribute('contenteditable')) return true;
  if (tag !== 'input') return false;
  const type = ((element as HTMLInputElement).type || 'text').toLowerCase();
  return !['button', 'checkbox', 'radio', 'reset', 'submit', 'image'].includes(
    type,
  );
}

const FORWARD = new Set(['ArrowDown', 'ArrowRight']);
const BACKWARD = new Set(['ArrowUp', 'ArrowLeft']);

/**
 * Index to focus after `key`, or `null` when the key is not a roving key.
 * `ArrowRight` and `ArrowLeft` swap in RTL; reversed axes swap every arrow key
 * because the visual order is the opposite of the DOM order. Focus wraps.
 */
export function rovingTarget(
  key: string,
  current: number,
  count: number,
  options: { rtl: boolean; reversed: boolean },
): number | null {
  if (count === 0) return null;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  let step = 0;
  if (FORWARD.has(key)) step = 1;
  else if (BACKWARD.has(key)) step = -1;
  else return null;
  if (options.rtl && (key === 'ArrowRight' || key === 'ArrowLeft')) step = -step;
  if (options.reversed) step = -step;
  const from = current < 0 ? (step > 0 ? -1 : 0) : current;
  return (from + step + count) % count;
}
