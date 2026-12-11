import { extraExample, mount, button, status } from '../../lib/chat-extras-example.js';

export default extraExample({
  featureId: 'CHAT-A13-F10',
  title: 'Persistence and serialization hooks',
  description: 'A versioned JSON snapshot of a conversation with serialize and restore; the host decides where to store it (here sessionStorage).',
  expectedBehavior: 'The restored conversation equals the saved one, including branches and feedback.',
  tag: 'war-chat',
  async render(target) {
    const { serializeChat, restoreChat } = await import('@warlockcode/warui');
    const key = 'war-chat-demo-snapshot';
    const chat = mount<HTMLElement & { messages: unknown[]; addMessage(m: unknown): string }>(target, 'war-chat', {
      messages: [{ id: 'u1', role: 'user', status: 'complete', parts: [{ type: 'text', text: 'Save me' }] }],
    });
    const out = status(target);
    button(target, 'Save', () => {
      sessionStorage.setItem(key, JSON.stringify(serializeChat(chat.messages as never)));
      out.textContent = 'Saved';
    });
    button(target, 'Clear', () => {
      chat.messages = [];
      out.textContent = 'Cleared';
    });
    button(target, 'Restore', () => {
      const raw = sessionStorage.getItem(key);
      if (!raw) return void (out.textContent = 'Nothing saved');
      chat.messages = restoreChat(raw).messages;
      out.textContent = `Restored ${chat.messages.length} message(s)`;
    });
  },
});
