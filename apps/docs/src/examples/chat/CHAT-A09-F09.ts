import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A09-F09",
  title: "Scroll state and restore",
  description: "The scroll position is saved under a key and restored when the conversation is shown again.",
  expectedBehavior: "Scroll, press Remount, and the list returns to the same place.",
  tag: "war-chat-history",
  attributes: [["store-key","demo"]] as const,
  render(target, values) {
    void values;
    const msgs = Array.from({ length: 2000 }, (_, i) => ({ id: 'm' + i, role: i % 2 ? 'assistant' : 'user', status: 'complete', parts: [{ type: 'text', text: 'Message number ' + i }] }));
    const store = new Map<string, string>();
    const storage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) };
    let h = mount(target, 'war-chat-history', { messages: msgs, storeKey: 'demo', storage });
    button(target, 'Remount', () => {
      h.remove();
      h = mount(target, 'war-chat-history', { messages: msgs, storeKey: 'demo', storage });
    });
  },
});
