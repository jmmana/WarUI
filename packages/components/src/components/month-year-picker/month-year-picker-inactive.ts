/** Stops every use of a disabled month-year picker by the person at the screen. */
import type { MonthYearPickerHost } from './month-year-picker-host.js';

const USE_EVENTS = [
  'click',
  'pointerdown',
  'pointerup',
  'keydown',
  'keyup',
  'input',
  'change',
  'wheel',
  'touchstart',
  'touchend',
];
const guarded = new WeakSet<Node>();
/** The controls this file disabled, so that only those are enabled again. */
const held = new WeakMap<Node, Element[]>();

/** True for the two keys that leave: Tab moves on and Escape closes. */
function isLeavingKey(event: Event): boolean {
  if (!(event instanceof KeyboardEvent)) return false;
  return event.key === 'Tab' || event.key === 'Escape';
}

/** Adds, once, the listeners that keep events from the picker's own handlers. */
function handleGuardRoot(host: MonthYearPickerHost, root: ShadowRoot): void {
  if (guarded.has(root)) return;
  guarded.add(root);
  const refuse = (event: Event): void => {
    if (host.isInactive && !isLeavingKey(event)) event.stopPropagation();
  };
  // Capture on the root runs before the listeners of everything inside.
  for (const name of USE_EVENTS) root.addEventListener(name, refuse, { capture: true, passive: true });
}

/** Before a render: gives the controls back, so the template decides them again. */
export function handleReleaseInactive(host: MonthYearPickerHost): void {
  const root = host.shadowRoot;
  if (!root) return;
  for (const control of held.get(root) ?? []) control.removeAttribute('disabled');
  held.delete(root);
}

/** After a render: disables the controls while `disabled` or a fieldset disables the picker. */
export function syncInactive(host: MonthYearPickerHost): void {
  const root = host.shadowRoot;
  if (!root) return;
  handleGuardRoot(host, root);
  const isInactive = host.isInactive;
  for (const grid of root.querySelectorAll('[role=grid]')) {
    if (isInactive) grid.setAttribute('aria-disabled', 'true');
    else grid.removeAttribute('aria-disabled');
  }
  if (!isInactive) return;
  const controls = [...root.querySelectorAll('button, input, select')].filter(
    (control) => !control.hasAttribute('disabled'),
  );
  for (const control of controls) control.setAttribute('disabled', '');
  held.set(root, controls);
}
