import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A09-F03",
  title: "Anchor the sent message to the top",
  description: "After sending, the new message is scrolled to the top of the viewport so the answer grows below it.",
  expectedBehavior: "Pressing Send scrolls the new message to the top.",
  tag: "war-chat-history",
  attributes: [["estimate","80"]] as const,
  render(target, values) {
    void values;
    const msgs = Array.from({ length: 2000 }, (_, i) => ({ id: 'm' + i, role: i % 2 ? 'assistant' : 'user', status: 'complete', parts: [{ type: 'text', text: 'Message number ' + i }] }));
    const h = mount<HTMLElement & { messages: unknown[]; anchorToTop(id: string): void; updateComplete: Promise<boolean> }>(target, 'war-chat-history', { messages: msgs });
    button(target, 'Send', async () => {
      h.messages = [...h.messages, { id: 'new', role: 'user', status: 'complete', parts: [{ type: 'text', text: 'New question' }] }];
      await h.updateComplete;
      h.anchorToTop('new');
    });
  },
});
