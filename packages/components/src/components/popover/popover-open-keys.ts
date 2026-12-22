/** Keys, outside presses and focus moves while a popover is open. */
import { stackFor } from '../../controllers/overlay/stack.js';
import type { PopoverHost } from './popover-host.js';

function isTop(host: PopoverHost): boolean {
  return stackFor(host.ownerDocument).top === host.layer;
}

/** Keeps Tab inside a modal panel, or hands focus back to the anchor. */
function handleTab(host: PopoverHost, event: KeyboardEvent): void {
  const items = host.focusables();
  const index = items.indexOf(host.deepActive() as HTMLElement);
  const leaving = event.shiftKey ? index <= 0 : index === items.length - 1;
  if (!leaving) return;
  if (host.modal || host.trapFocus) {
    event.preventDefault();
    items[event.shiftKey ? items.length - 1 : 0]?.focus();
  } else if (host.tabInto && host.anchorElement) {
    (host.anchorElement as HTMLElement).focus();
    if (event.shiftKey) event.preventDefault();
    void host.hide('blur');
  }
}

/** Handles Escape and the keys that move focus while open. */
export function handlePanelKey(host: PopoverHost, event: KeyboardEvent): void {
  if (event.defaultPrevented) return;
  if (event.key === 'Escape') {
    if (!host.closeOnEscape || !isTop(host)) return;
    event.preventDefault();
    void host.hide('escape');
    return;
  }
  const custom = host.keymap?.[event.key];
  if (custom && isTop(host)) {
    event.preventDefault();
    custom();
    return;
  }
  const inside = event.composedPath().includes(host.panel!);
  if (event.key === 'Tab' && inside && isTop(host)) handleTab(host, event);
}

/** Closes on a press outside the panel and its anchor. */
export function handleOutsidePress(host: PopoverHost, event: PointerEvent): void {
  if (!host.closeOnOutside || host.modal) return;
  const path = event.composedPath();
  if (path.includes(host.panel!)) return;
  if (host.anchorElement && path.includes(host.anchorElement)) return;
  const self = host as unknown as EventTarget;
  if (path.includes(self) && !path.includes(host.anchorElement!)) {
    const backdrop = host.renderRoot.querySelector('[part="backdrop"]');
    if (!backdrop || !path.includes(backdrop)) return;
  }
  void host.hide('outside');
}

/** Brings focus back into a modal or focus-trapping panel. */
export function handleFocusIn(host: PopoverHost, event: FocusEvent): void {
  if (!(host.modal || host.trapFocus) || !isTop(host)) return;
  const path = event.composedPath();
  if (
    !path.includes(host.panel!) &&
    !path.includes(host as unknown as EventTarget)
  )
    host.focusPanel();
}
