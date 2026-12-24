/** Stops pointer and keyboard use of a disabled month-year picker and says so on its grids. */
import type { MonthYearPickerHost } from './month-year-picker-host.js';

const USE_EVENTS = ['click', 'pointerdown', 'pointerup', 'keydown'];
const guarded = new WeakSet<Node>();

/** True for a key that still has to work: leaving, closing and browser shortcuts. */
function isPassingKey(event: Event): boolean {
  if (!(event instanceof KeyboardEvent)) return false;
  return (
    event.key === 'Tab' ||
    event.key === 'Escape' ||
    event.ctrlKey ||
    event.metaKey
  );
}

/** Refuses use of the picker's own controls while `disabled` or a fieldset disables it. */
export function syncInactive(host: MonthYearPickerHost): void {
  const root = host.shadowRoot;
  if (!root) return;
  if (!guarded.has(root)) {
    guarded.add(root);
    const refuse = (event: Event): void => {
      if (host.isInactive && !isPassingKey(event)) event.stopPropagation();
    };
    // Capture on the root runs before the listeners of the cells and buttons inside.
    for (const name of USE_EVENTS) root.addEventListener(name, refuse, true);
  }
  for (const grid of root.querySelectorAll('[role=grid]')) {
    if (host.isInactive) grid.setAttribute('aria-disabled', 'true');
    else grid.removeAttribute('aria-disabled');
  }
}
