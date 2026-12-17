import type { WarChatHost } from './war-chat-internals.js';
import { getLogElement } from './chat-scroll.js';

/** Returns the message elements of the log. */
export function getMessageElements(element: WarChatHost): HTMLElement[] {
  return [
    ...(element.shadowRoot?.querySelectorAll<HTMLElement>('war-chat-message') ??
      []),
  ];
}

/** Handles keyboard navigation inside the log. */
export function handleKeydown(element: WarChatHost, event: KeyboardEvent) {
  const els = getMessageElements(element);
  const active = element.shadowRoot?.activeElement;
  const at = els.findIndex((el) => el === active);
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    if (at < 0 && active !== getLogElement(element)) return;
    if (event.target !== getLogElement(element) && at < 0) return;
    const next =
      at < 0
        ? event.key === 'ArrowUp'
          ? els.length - 1
          : 0
        : at + (event.key === 'ArrowDown' ? 1 : -1);
    if (next >= 0 && next < els.length) {
      event.preventDefault();
      element.focusMessage(next);
    } else if (next >= els.length) {
      event.preventDefault();
      element.focusComposer();
    }
  } else if (at >= 0 && event.key === 'Home') {
    event.preventDefault();
    element.focusMessage(0);
  } else if (at >= 0 && event.key === 'End') {
    event.preventDefault();
    element.focusMessage(-1);
  } else if (at >= 0 && event.key === 'Escape') {
    element.focusComposer();
  }
}
