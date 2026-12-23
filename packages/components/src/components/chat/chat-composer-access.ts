import type { WarChatHost } from './war-chat-internals.js';

/** Returns the composer element. */
export function getComposer(
  element: WarChatHost,
): (HTMLElement & { busy?: boolean; value?: string }) | null {
  return element.querySelector('war-chat-composer');
}
