/**
 * The tooltip of a description: after 500 ms over a row or with the focus on
 * it, until the pointer and the focus leave or Escape is pressed.
 */
const DELAY = 500;

const timers = new WeakMap<EventTarget, ReturnType<typeof setTimeout>>();

const getTip = (row: Element): HTMLElement | null =>
  row.querySelector<HTMLElement>('.tip');

/** Below the name; a popover is not clipped by the scrolling rows. */
function setTipPosition(row: Element, tip: HTMLElement): void {
  const box = row.getBoundingClientRect();
  const room = tip.ownerDocument.documentElement.clientWidth;
  const left = Math.min(box.left, room - tip.offsetWidth);
  tip.style.left = `${Math.max(0, left)}px`;
  tip.style.top = `${box.bottom}px`;
}

/** Closes the tooltip of a row; true when one was open. */
export function handleTipClose(row: Element): boolean {
  clearTimeout(timers.get(row));
  const tip = getTip(row);
  if (!tip?.matches('[data-open]')) return false;
  tip.removeAttribute('data-open');
  tip.hidePopover?.();
  return true;
}

function setTipTimer(row: Element): void {
  const tip = getTip(row);
  if (!tip || tip.matches('[data-open]')) return;
  clearTimeout(timers.get(row));
  timers.set(
    row,
    setTimeout(() => {
      if (!tip.isConnected) return;
      tip.setAttribute('data-open', '');
      tip.showPopover?.();
      setTipPosition(row, tip);
    }, DELAY),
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
