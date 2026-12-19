import { defineWarElement } from '../../../base/registration.js';
import { WarChatHistory } from './war-chat-history.js';
import { WarChatSearch } from './war-chat-search.js';

defineWarElement('chat-history', WarChatHistory);

defineWarElement('chat-search', WarChatSearch);


declare global {
  interface HTMLElementTagNameMap {
    'war-chat-history': WarChatHistory;
    'war-chat-search': WarChatSearch;
  }
}
export type { WarChatHistoryTemplateResult } from './history-types.js';
export { WarChatHistory } from './war-chat-history.js';
export { WarChatSearch } from './war-chat-search.js';
