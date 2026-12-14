import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A09-F07",
  title: "Unread divider",
  description: "A divider marks where unread messages begin, based on the last message the reader saw.",
  expectedBehavior: "A \"New messages\" divider appears before the first unread answer.",
  tag: "war-chat-history",
  attributes: [["last-read-id","m3"]] as const,
  render(target, values) {
    void values;
    const msgs = Array.from({ length: 12 }, (_, i) => ({ id: 'm' + i, role: i % 2 ? 'assistant' : 'user', status: 'complete', parts: [{ type: 'text', text: 'Message ' + i }] }));
    mount(target, 'war-chat-history', { messages: msgs, lastReadId: 'm3' });
  },
});
