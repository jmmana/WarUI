import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A01-F09",
  title: "System notices and event rows",
  description: "Centered notice rows such as \"Model changed\" that are announced politely and never grouped.",
  expectedBehavior: "The notice row appears between messages with a status role.",
  tag: "war-chat-transcript",
  attributes: [] as const,
  render(target, values) {
    void values;
    const now = Date.now();
    mount(target, 'war-chat-transcript', { messages: [
      { id: '1', role: 'user', status: 'complete', createdAt: now, parts: [{ type: 'text', text: 'Hello' }] },
      { id: 'n', role: 'system', status: 'complete', createdAt: now, parts: [{ type: 'text', text: 'Model changed to Fast' }], meta: { notice: 'info' } },
      { id: '2', role: 'assistant', status: 'complete', createdAt: now, parts: [{ type: 'text', text: 'Hi!' }] },
    ] });
  },
});
