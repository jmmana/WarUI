import { defineWarElement } from '../../../base/registration.js';
import { WarChatPlan } from './war-chat-plan.js';
import { WarChatProgress } from './war-chat-progress.js';
import { WarChatMath } from './war-chat-math.js';
import { WarChatCode } from './war-chat-code.js';
import { WarChatShortcuts } from './war-chat-shortcuts.js';
import { WarChatBubble } from './war-chat-bubble.js';
import { WarChatFormat } from './war-chat-format.js';
import { WarChatTranscript } from './war-chat-transcript.js';
import { WarChatQueue } from './war-chat-queue.js';
import { WarChatMetrics } from './war-chat-metrics.js';

defineWarElement('chat-plan', WarChatPlan);

defineWarElement('chat-progress', WarChatProgress);

defineWarElement('chat-math', WarChatMath);

defineWarElement('chat-code', WarChatCode);

defineWarElement('chat-shortcuts', WarChatShortcuts);

defineWarElement('chat-bubble', WarChatBubble);

defineWarElement('chat-format', WarChatFormat);

defineWarElement('chat-transcript', WarChatTranscript);

defineWarElement('chat-queue', WarChatQueue);

defineWarElement('chat-metrics', WarChatMetrics);


declare global {
  interface HTMLElementTagNameMap {
    'war-chat-plan': WarChatPlan;
    'war-chat-progress': WarChatProgress;
    'war-chat-math': WarChatMath;
    'war-chat-code': WarChatCode;
    'war-chat-shortcuts': WarChatShortcuts;
    'war-chat-bubble': WarChatBubble;
    'war-chat-format': WarChatFormat;
    'war-chat-transcript': WarChatTranscript;
    'war-chat-queue': WarChatQueue;
    'war-chat-metrics': WarChatMetrics;
  }
}
export { WarChatPlan } from './war-chat-plan.js';
export { WarChatProgress } from './war-chat-progress.js';
export { WarChatMath } from './war-chat-math.js';
export { WarChatCode } from './war-chat-code.js';
export type { WarChatShortcut } from './war-chat-shortcuts.js';
export { WarChatShortcuts } from './war-chat-shortcuts.js';
export { WarChatBubble } from './war-chat-bubble.js';
export { WarChatFormat } from './war-chat-format.js';
export { WarChatTranscript } from './war-chat-transcript.js';
export { WarChatQueue } from './war-chat-queue.js';
export { WarChatMetrics } from './war-chat-metrics.js';
