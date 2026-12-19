import { defineWarElement } from '../../../base/registration.js';
import { WarChatAttachments } from './war-chat-attachments.js';
import { WarChatFileCard } from './war-chat-file-card.js';
import { WarChatCounter } from './war-chat-counter.js';
import { WarChatMenu } from './war-chat-menu.js';
import { WarChatVoice } from './war-chat-voice.js';

defineWarElement('chat-attachments', WarChatAttachments);

defineWarElement('chat-file-card', WarChatFileCard);

defineWarElement('chat-counter', WarChatCounter);

defineWarElement('chat-menu', WarChatMenu);

defineWarElement('chat-voice', WarChatVoice);


declare global {
  interface HTMLElementTagNameMap {
    'war-chat-attachments': WarChatAttachments;
    'war-chat-file-card': WarChatFileCard;
    'war-chat-counter': WarChatCounter;
    'war-chat-menu': WarChatMenu;
    'war-chat-voice': WarChatVoice;
  }
}
export { WarChatAttachments } from './war-chat-attachments.js';
export { WarChatFileCard } from './war-chat-file-card.js';
export { WarChatCounter } from './war-chat-counter.js';
export type { WarChatMenuItem } from './war-chat-menu.js';
export { WarChatMenu } from './war-chat-menu.js';
export type { WarChatVoiceRecognitionCtor } from './war-chat-voice.js';
export { WarChatVoice } from './war-chat-voice.js';
