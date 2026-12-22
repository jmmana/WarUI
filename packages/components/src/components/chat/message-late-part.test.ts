import { expect, it } from 'vitest';
import './war-chat-message.js';

it('resolves updateComplete only when a part that loaded late is drawn', async () => {
  const el = document.createElement('war-chat-message');
  el.markdown = 'assistant';
  document.body.append(el);
  await el.updateComplete;
  el.message = {
    id: '1',
    role: 'assistant',
    status: 'complete',
    parts: [{ type: 'text', text: 'a **bold** word' }],
  };
  await el.updateComplete;
  expect(el.shadowRoot!.innerHTML).toMatch(/strong|chat-markdown/);
  el.remove();
});
