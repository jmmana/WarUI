/**
 * Chat message avatar rendering (loads war-avatar only when showAvatar is enabled).
 * Roadmap IDs: CHAT-A03-F03.
 */
import { html, nothing } from 'lit';
import '../../avatar/war-avatar.js';
import type { WarChatMessage } from '../war-chat-message.js';

export function render(host: WarChatMessage) {
  const m = host.message;
  if (!m) return nothing;
  const showAvatar =
    host.showAvatar === 'all' ||
    (host.showAvatar === 'assistant' && m.role === 'assistant');
  if (!showAvatar) return nothing;
  const who = m.author?.name ?? m.role;
  return html`<slot name="avatar"
    ><war-avatar
      part="avatar"
      size="sm"
      .name=${m.author?.name ?? who}
      .src=${m.author?.avatar ?? ''}
    ></war-avatar
  ></slot>`;
}
