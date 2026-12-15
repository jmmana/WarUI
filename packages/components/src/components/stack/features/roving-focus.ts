import type { WarStack } from '../war-stack.js';

const FOCUSABLE =
  'a[href],button,input,select,textarea,summary,[tabindex],[contenteditable="true"]';
const TEXT_ENTRY = 'input,textarea,select,[contenteditable="true"]';

/** Arrow, Home and End keys move focus between the focusable items. */
export function handleKeydown(host: WarStack, event: KeyboardEvent): void {
  if (!host.rovingFocus || event.defaultPrevented) return;
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const target = event.target as Element | null;
  if (!target?.closest || target.closest('war-stack') !== host) return;
  if (target.closest(TEXT_ENTRY)) return;
  const items = Array.from(
    host.querySelectorAll<HTMLElement>(FOCUSABLE),
  ).filter(
    (item) =>
      !item.matches(':disabled') &&
      !item.closest('[hidden],[data-war-empty],[inert]') &&
      item.closest('war-stack') === host,
  );
  const current = items.findIndex(
    (item) => item === target || item.contains(target),
  );
  if (current < 0) return;
  const axis = host.getAxis();
  const reversed = axis.endsWith('reverse');
  let forward: string;
  let back: string;
  if (axis.startsWith('row')) {
    // Arrows follow the visual direction: the flow flips in rtl and on reverse axes.
    const leftward = (host.resolvedDirection === 'rtl') !== reversed;
    forward = leftward ? 'ArrowLeft' : 'ArrowRight';
    back = leftward ? 'ArrowRight' : 'ArrowLeft';
  } else {
    forward = reversed ? 'ArrowUp' : 'ArrowDown';
    back = reversed ? 'ArrowDown' : 'ArrowUp';
  }
  let next: number;
  if (event.key === forward) next = (current + 1) % items.length;
  else if (event.key === back)
    next = (current - 1 + items.length) % items.length;
  else if (event.key === 'Home') next = 0;
  else if (event.key === 'End') next = items.length - 1;
  else return;
  event.preventDefault();
  items[next]?.focus();
}
