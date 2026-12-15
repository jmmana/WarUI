import { describe, expect, it } from 'vitest';
import type { WarChat } from './war-chat.js';
import type { WarChatMessage } from './war-chat-message.js';
import './war-chat.js';

describe('WarChat core', () => {
  it('renders core chat without loading optional avatar feature', async () => {
    const el: WarChat = document.createElement('war-chat');
    el.messages = [
      {
        id: '1',
        role: 'assistant',
        status: 'complete',
        parts: [{ type: 'text', text: 'Hello' }],
      },
    ];
    document.body.appendChild(el);
    await el.updateComplete;

    const msg = el.shadowRoot?.querySelector(
      'war-chat-message',
    ) as WarChatMessage | null;
    expect(msg).toBeTruthy();
    await msg!.updateComplete;
    const feat = (name: string) =>
      (msg as unknown as { feature(n: string): unknown }).feature(name);
    expect(feat('avatar')).toBeUndefined();

    el.remove();
  });
});
