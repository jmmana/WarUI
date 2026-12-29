/**
 * The tooltips of a row, description and old value: after 500 ms over it or
 * with the focus on it, until both leave or Escape is pressed.
 */
import { applyPlacement, getPlacement } from './popup-place.js';

const DELAY = 500;

const timers = new WeakMap<EventTarget, ReturnType<typeof setTimeout>>();

const getTips = (row: Element): HTMLElement[] => [
  ...row.querySelectorAll<HTMLElement>('.tip'),
];

/** Below the row; a popover is not clipped by the scrolling rows. */
export function setTipPosition(
  row: Element,
  tips: readonly HTMLElement[],
): void {
  let anchor: Element | { getBoundingClientRect(): DOMRect } = row;
  const isPopup = tips[0]?.matches('.bubble');
  const placement = getPlacement(
    row,
    isPopup ? 'popupPlacement' : 'tooltipPlacement',
  );
  for (const tip of tips) {
    applyPlacement(anchor as Element, tip, placement);
    anchor = tip;
  }
}

/** Closes the tooltips of a row; true when one was open. */
export function handleTipClose(row: Element): boolean {
  clearTimeout(timers.get(row));
  const open = getTips(row).filter((tip) => tip.matches('[data-open]'));
  for (const tip of open) {
    tip.removeAttribute('data-open');
    tip.hidePopover?.();
  }
  return open.length > 0;
}

/** Opens the tooltips of one row, and closes those of the others. */
function openTips(row: Element): void {
  const tips = getTips(row).filter((tip) => tip.isConnected);
  if (!tips.length) return;
  const grid = row.parentElement?.closest('[part="grid"]');
  for (const other of grid?.querySelectorAll('[data-row]') ?? [])
    if (other !== row) handleTipClose(other);
  for (const tip of tips) {
    tip.setAttribute('data-open', '');
    tip.showPopover?.();
  }
  setTipPosition(row, tips);
}

function setTipTimer(row: Element): void {
  const tips = getTips(row);
  if (!tips.some((tip) => !tip.matches('[data-open]'))) return;
  clearTimeout(timers.get(row));
  timers.set(
    row,
    setTimeout(() => openTips(row), DELAY),
  );
}
/** Pointer and focus events of the rows. */
export function handleTip(event: Event): void {
  const row = (event.target as Element).closest('[data-row]');
  if (!row) return;
  if (event.type === 'pointerover' || event.type === 'focusin')
    return setTipTimer(row);
  const to = (event as FocusEvent).relatedTarget as Node | null;
  if (!to || !row.contains(to)) handleTipClose(row);
}
