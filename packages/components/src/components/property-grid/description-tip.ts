/**
 * The tooltips of a row, description and old value: after 500 ms over a row or with the focus on
 * it, until the pointer and the focus leave or Escape is pressed.
 */
const DELAY = 500;

const timers = new WeakMap<EventTarget, ReturnType<typeof setTimeout>>();

const getTips = (row: Element): HTMLElement[] => [
  ...row.querySelectorAll<HTMLElement>('.tip'),
];

/** Below the row; a popover is not clipped by the scrolling rows. */
function setTipPosition(row: Element, tips: readonly HTMLElement[]): void {
  const box = row.getBoundingClientRect();
  let top = box.bottom;
  for (const tip of tips) {
    const room = tip.ownerDocument.documentElement.clientWidth;
    const left = Math.min(box.left, room - tip.offsetWidth);
    tip.style.left = `${Math.max(0, left)}px`;
    tip.style.top = `${top}px`;
    top += tip.offsetHeight;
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
