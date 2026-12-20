import { defineWarElement } from '../../../base/registration.js';
import { WarChatImage } from './war-chat-image.js';
import { WarChatAudio } from './war-chat-audio.js';
import { WarChatCitations } from './war-chat-citations.js';

defineWarElement('chat-image', WarChatImage);

defineWarElement('chat-audio', WarChatAudio);

defineWarElement('chat-citations', WarChatCitations);


declare global {
  interface HTMLElementTagNameMap {
    'war-chat-image': WarChatImage;
    'war-chat-audio': WarChatAudio;
    'war-chat-citations': WarChatCitations;
  }
}
export { WarChatImage } from './war-chat-image.js';
export { WarChatAudio } from './war-chat-audio.js';
export type { WarChatCitationSource } from './war-chat-citations.js';
export { WarChatCitations } from './war-chat-citations.js';
