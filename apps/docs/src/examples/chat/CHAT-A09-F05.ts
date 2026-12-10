import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A09-F05",
  title: "Virtualized message list",
  description: "Only the rows near the viewport are in the DOM, so a conversation of thousands of messages stays light.",
  expectedBehavior: "The status shows few rows mounted for 2000 messages.",
  tag: "war-chat-history",
  attributes: [["overscan","3"]] as const,
  render(target, values) {
    void values;
    const msgs = Array.from({ length: 2000 }, (_, i) => ({ id: 'm' + i, role: i % 2 ? 'assistant' : 'user', status: 'complete', parts: [{ type: 'text', text: 'Message number ' + i }] }));
    const out = status(target);
    const h = mount(target, 'war-chat-history', { messages: msgs });
    h.addEventListener('war-chat-history-window', (e) => {
      const d = (e as CustomEvent<{ total: number; mounted: number }>).detail;
      out.textContent = d.mounted + ' of ' + d.total + ' rows mounted.';
    });
  },
});
