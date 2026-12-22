/**
 * WarChat and WarChatMessage with every feature loaded synchronously.
 */
import { provideFeatures } from '../../base/features.js';
import * as actions from './features/actions.js';
import * as avatar from './features/avatar.js';
import * as markdown from './features/markdown.js';
import * as replies from './features/replies.js';
import * as sources from './features/sources.js';
import * as steps from './features/steps.js';
import * as toolCall from './features/tool-call.js';
import * as waiting from './features/waiting.js';
import { WarChatMessage } from './war-chat-message.js';

provideFeatures(WarChatMessage, {
  actions,
  avatar,
  markdown,
  replies,
  sources,
  steps,
  'tool-call': toolCall,
  waiting,
});

export * from './war-chat.js';
export * from './war-chat-message.js';
