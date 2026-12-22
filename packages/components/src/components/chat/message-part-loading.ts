import { loadClassFeature, type WarFeatures } from '../../base/features.js';
import type { WarChatMessageHost } from './war-chat-message-internals.js';

/** Renders an on-demand part of a message, loading it on first use; `updateComplete` waits for it. */
export function renderMessagePart(
  element: WarChatMessageHost,
  name: string,
  ...args: unknown[]
): unknown {
  void loadClassFeature(element.constructor as { features?: WarFeatures }, name);
  return element.renderFeature(name, ...args);
}
