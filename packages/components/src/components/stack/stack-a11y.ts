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
const managedRoving = new WeakMap<Element, Set<HTMLElement>>();

/** True when `element` or any ancestor up to `root` is hidden via inline style. */
function isInlineHidden(element: Element, root?: Element): boolean {
  let current: Element | null = element;
  while (current && current !== root) {
    const style = (current as HTMLElement).style;
    if (style?.display === 'none' || style?.visibility === 'hidden') {
      return true;
    }
    current = current.parentElement;
  }
  return false;
}

/** True when the element is a keyboard focus stop, ignoring the `tabindex` set by roving focus. */
export function isTabbable(element: Element, root?: Element): boolean {
  if (!element.matches(STACK_FOCUSABLE)) return false;
  if (
    element.hasAttribute('disabled') ||
    (element as { disabled?: boolean }).disabled === true
  )
    return false;
  if (element.closest('[hidden], [inert], [data-war-empty]')) return false;
  if (isInlineHidden(element, root)) return false;
  const tabindex = originalTabindex.has(element)
    ? originalTabindex.get(element)
    : element.getAttribute('tabindex');
  return tabindex === null || tabindex === undefined || !(Number(tabindex) < 0);
}

/** The focusable items inside the stack, in DOM order. */
export function focusableItems(host: Element): HTMLElement[] {
  return Array.from(host.querySelectorAll<HTMLElement>(STACK_FOCUSABLE)).filter(
    (element) => isTabbable(element, host),
  );
}

function restoreTabindex(element: Element): void {
  if (!originalTabindex.has(element)) return;
  const prior = originalTabindex.get(element);
  originalTabindex.delete(element);
  if (prior === null || prior === undefined) element.removeAttribute('tabindex');
  else element.setAttribute('tabindex', prior);
}

/**
 * Synchronizes roving `tabindex` (`"0"` on the active item, `"-1"` on others)
 * when enabled, and restores original `tabindex` values when disabled.
 */
export function syncRovingTabindex(
  host: Element,
  enabled: boolean,
  active?: Element | null,
): void {
  const prev = managedRoving.get(host);
  if (!enabled) {
    if (prev) {
      for (const el of prev) restoreTabindex(el);
      managedRoving.delete(host);
    }
    return;
  }

  const items = focusableItems(host).filter(
    (item) => item.closest('war-stack') === host,
  );
  const itemSet = new Set<HTMLElement>(items);
  if (prev) {
    for (const el of prev) {
      if (!itemSet.has(el)) restoreTabindex(el);
    }
  }
  if (items.length === 0) {
    managedRoving.delete(host);
    return;
  }

  const activeEl = host.ownerDocument.activeElement;
  let chosen: HTMLElement | undefined =
    active && itemSet.has(active as HTMLElement)
      ? (active as HTMLElement)
      : undefined;
  if (!chosen && activeEl && itemSet.has(activeEl as HTMLElement)) {
    chosen = activeEl as HTMLElement;
  }
  if (!chosen) {
    chosen =
      items.find((item) => item.getAttribute('tabindex') === '0') ?? items[0];
  }

  const nextManaged = new Set<HTMLElement>();
  for (const item of items) {
    if (!originalTabindex.has(item)) {
      originalTabindex.set(item, item.getAttribute('tabindex'));
    }
    item.setAttribute('tabindex', item === chosen ? '0' : '-1');
    nextManaged.add(item);
  }
  managedRoving.set(host, nextManaged);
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
