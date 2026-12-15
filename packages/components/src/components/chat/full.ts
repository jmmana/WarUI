/**
 * WarChat and WarChatMessage with every feature loaded synchronously.
 */
import { provideFeatures } from '../../base/features.js';
import * as avatar from './features/avatar.js';
import { WarChatMessage } from './war-chat-message.js';

provideFeatures(WarChatMessage, {
  avatar,
});

export * from './war-chat.js';
export * from './war-chat-message.js';
