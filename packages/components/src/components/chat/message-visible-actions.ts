/** Which actions a message offers: asked before the action bar and its buttons load. */
import type { ChatMessage } from './chat-core.js';
import type { WarChatMessageHost } from './war-chat-message-internals.js';

/** Returns the built-in and custom actions that apply to a message. */
export function getVisibleActions(element: WarChatMessageHost, m: ChatMessage) {
  const allowed =
    element.actions ??
    (m.role === 'assistant' ? ['copy', 'regenerate'] : ['copy']);
  const list = allowed.filter(
    (a) =>
      a === 'copy' ||
      (a === 'regenerate' &&
        m.role === 'assistant' &&
        element.canRegenerate &&
        !element.readonly),
  );
  const custom = element.customActions.filter(
    (a) => !a.roles || a.roles.includes(m.role),
  );
  const inBar = custom.filter((a) => (a.placement ?? 'bar') === 'bar');
  const inMenu = custom.filter((a) => a.placement === 'menu');
  return { list, custom, inBar, inMenu };
}

/** Returns whether the action bar of a message has anything to draw. */
export function hasVisibleActions(element: WarChatMessageHost, m: ChatMessage): boolean {
  const { list, custom } = getVisibleActions(element, m);
  return list.length > 0 || custom.length > 0;
}
