import { afterEach, describe, expect, it } from 'vitest';
import './war-chat.js';
import { WarChatMessage } from './war-chat-message.js';
import type { WarChat } from './war-chat.js';

const original = WarChatMessage.features;
const reply = {
  id: 'a1',
  role: 'assistant' as const,
  status: 'complete' as const,
  parts: [{ type: 'text' as const, text: 'Hello there' }],
};

async function createChat(props: Partial<WarChat>): Promise<WarChat> {
  const chat = Object.assign(document.createElement('war-chat'), props);
  document.body.append(chat);
  await chat.updateComplete;
  return chat;
}

async function getMessage(chat: WarChat): Promise<WarChatMessage> {
  const message = chat.shadowRoot!.querySelector('war-chat-message')!;
  await message.updateComplete;
  return message;
}

/** The text a reader sees, across the shadow roots of the message. */
function getDeepText(node: Node): string {
  const own = node instanceof Element && node.shadowRoot ? getDeepText(node.shadowRoot) : '';
  const rest = node.nodeType === Node.TEXT_NODE ? node.textContent : '';
  return own + rest + [...node.childNodes].map(getDeepText).join('');
}

afterEach(() => {
  document.body.replaceChildren();
  WarChatMessage.features = original;
});

describe('war-chat action buttons load only when drawn', () => {
  it('does not register war-icon-button for an empty chat or messages without actions', async () => {
    await createChat({ messages: [] });
    const chat = await createChat({ messages: [reply], actions: [] });
    await getMessage(chat);
    expect(customElements.get('war-icon-button')).toBeUndefined();
  });

  it('keeps the message readable when the action code cannot load', async () => {
    WarChatMessage.features = {
      ...original,
      actions: { props: [], load: () => Promise.reject(new Error('offline')) },
    };
    const message = await getMessage(await createChat({ messages: [reply] }));
    await expect.poll(() => getDeepText(message.shadowRoot!)).toContain('Hello there');
    expect(message.shadowRoot!.querySelector('[part="actions"]')).toBeNull();
  });

  it('draws upgraded, named and focusable buttons for a message with actions', async () => {
    const message = await getMessage(await createChat({ messages: [reply] }));
    const button = message.shadowRoot!.querySelector<HTMLElement & { label: string; updateComplete: Promise<boolean> }>(
      'war-icon-button[part="action-copy"]',
    )!;
    expect(customElements.get('war-icon-button')).toBeDefined();
    await button.updateComplete;
    const inner = button.shadowRoot!.querySelector('button')!;
    expect(inner.getAttribute('aria-label') ?? inner.textContent).toContain('Copy');
    button.focus();
    expect(message.shadowRoot!.activeElement).toBe(button);
    expect(button.shadowRoot!.activeElement).toBe(inner);
  });
});
