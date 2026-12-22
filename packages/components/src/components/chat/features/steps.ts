/** The step tracker of a message; loads with the first step part. */
import { html, nothing, type TemplateResult } from 'lit';
import '../war-chat-steps.js';
import type { ChatMessage, ChatPart } from '../chat-core.js';
import type { WarChatMessageHost } from '../war-chat-message-internals.js';

/** Renders the steps list once, at the first step part. */
export function render(element: WarChatMessageHost, m: ChatMessage): TemplateResult | typeof nothing {
  return html`<war-chat-steps
    part="steps"
    .steps=${m.parts.filter(
      (p): p is Extract<ChatPart, { type: 'step' }> => p.type === 'step',
    )}
    .strings=${element.strings}
    .locale=${element.locale}
    .motion=${element.motion}
  ></war-chat-steps>`;
}
