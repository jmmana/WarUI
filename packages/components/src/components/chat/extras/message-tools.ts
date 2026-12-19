import { defineWarElement } from '../../../base/registration.js';
import { WarChatEdit } from './war-chat-edit.js';
import { WarChatFeedback } from './war-chat-feedback.js';
import { WarChatBranchPicker } from './war-chat-branch-picker.js';
import { WarChatReadAloud } from './war-chat-read-aloud.js';
import { WarChatQuote } from './war-chat-quote.js';
import { WarChatExport } from './war-chat-export.js';

defineWarElement('chat-edit', WarChatEdit);

defineWarElement('chat-feedback', WarChatFeedback);

defineWarElement('chat-branch-picker', WarChatBranchPicker);

defineWarElement('chat-read-aloud', WarChatReadAloud);

defineWarElement('chat-quote', WarChatQuote);

defineWarElement('chat-export', WarChatExport);


declare global {
  interface HTMLElementTagNameMap {
    'war-chat-edit': WarChatEdit;
    'war-chat-feedback': WarChatFeedback;
    'war-chat-branch-picker': WarChatBranchPicker;
    'war-chat-read-aloud': WarChatReadAloud;
    'war-chat-quote': WarChatQuote;
    'war-chat-export': WarChatExport;
  }
}
export { WarChatEdit } from './war-chat-edit.js';
export { WarChatFeedback } from './war-chat-feedback.js';
export { WarChatBranchPicker } from './war-chat-branch-picker.js';
export { WarChatReadAloud } from './war-chat-read-aloud.js';
export { WarChatQuote } from './war-chat-quote.js';
export { WarChatExport } from './war-chat-export.js';
