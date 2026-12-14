import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A01-F07",
  title: "Grouping of consecutive messages",
  description: "Consecutive messages from the same role within a time window share one group; only the last bubble has a tail.",
  expectedBehavior: "The first two user messages group; the third, ten minutes later, starts a new group.",
  tag: "war-chat-transcript",
  attributes: [["group-window","5"]] as const,
  render(target, values) {
    void values;
    const now = Date.now();
    const mk = (id: string, role: string, ago: number) => ({ id, role, status: 'complete', createdAt: now - ago * 60000, parts: [{ type: 'text', text: 'Message ' + id }] });
    mount(target, 'war-chat-transcript', { messages: [mk('1', 'user', 20), mk('2', 'user', 19), mk('3', 'assistant', 18), mk('4', 'user', 5)] });
  },
});
