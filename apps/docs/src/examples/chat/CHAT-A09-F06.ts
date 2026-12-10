import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A09-F06",
  title: "Scroll to a message and highlight",
  description: "Jump to any message by id; it is briefly highlighted (no animation with reduced motion).",
  expectedBehavior: "Pressing the button scrolls to message 1200 and highlights it.",
  tag: "war-chat-history",
  attributes: [] as const,
  render(target, values) {
    void values;
    const msgs = Array.from({ length: 2000 }, (_, i) => ({ id: 'm' + i, role: i % 2 ? 'assistant' : 'user', status: 'complete', parts: [{ type: 'text', text: 'Message number ' + i }] }));
    const h = mount<HTMLElement & { scrollToMessage(id: string, o?: object): boolean }>(target, 'war-chat-history', { messages: msgs });
    button(target, 'Go to message 1200', () => h.scrollToMessage('m1200', { block: 'center' }));
  },
});
