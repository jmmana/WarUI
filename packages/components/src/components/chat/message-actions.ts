import type { WarChatMessageHost } from './war-chat-message-internals.js';

// The action bar and the copy code load with the first finished message.
export {
  getCopyText,
  copyMessage,
  render as renderActionBar,
} from './features/actions.js';

/** Handles a tap on the message body. */
export function handleTap(element: WarChatMessageHost, event: PointerEvent) {
  if (event.pointerType === 'touch') element.toggleAttribute('data-tapped');
}

/** Requests a retry of the message. */
export function handleRetry(element: WarChatMessageHost) {
  if (element.message) element.emit('chat-retry', { id: element.message.id });
}
