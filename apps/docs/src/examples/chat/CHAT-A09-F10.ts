import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A09-F10",
  title: "Search within the conversation",
  description: "Search the conversation text, accent and case insensitive, and step through the results with Enter or the buttons.",
  expectedBehavior: "Typing shows the number of results; Enter jumps to each one.",
  tag: "war-chat-search",
  attributes: [] as const,
  render(target, values) {
    void values;
    const msgs = Array.from({ length: 200 }, (_, i) => ({ id: 'm' + i, role: 'assistant', status: 'complete', parts: [{ type: 'text', text: i % 25 === 0 ? 'La canción ' + i : 'Message ' + i }] }));
    const out = status(target, 'Search for "cancion".');
    const s = mount(target, 'war-chat-search', { messages: msgs, query: 'cancion' });
    const h = mount<HTMLElement & { scrollToMessage(id: string, o?: object): boolean }>(target, 'war-chat-history', { messages: msgs });
    s.addEventListener('war-chat-search-hit', (e) => {
      const d = (e as CustomEvent<{ hit: { messageId: string }; index: number; count: number }>).detail;
      out.textContent = 'Result ' + (d.index + 1) + ' of ' + d.count;
      h.scrollToMessage(d.hit.messageId, { block: 'center' });
    });
  },
});
