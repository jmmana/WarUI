import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A09-F04",
  title: "Load older messages on scroll up",
  description: "Reaching the top asks the host for older messages; the reader keeps their place when they are prepended.",
  expectedBehavior: "Scrolling to the top loads ten older messages without jumping.",
  tag: "war-chat-history",
  attributes: [["has-older",true]] as const,
  render(target, values) {
    void values;
    const make = (from: number, n: number) => Array.from({ length: n }, (_, i) => ({ id: 'm' + (from + i), role: 'assistant', status: 'complete', parts: [{ type: 'text', text: 'Message ' + (from + i) }] }));
    const h = mount<HTMLElement & { messages: unknown[]; loadingOlder: boolean; hasOlder: boolean }>(target, 'war-chat-history', { messages: make(100, 30), hasOlder: true });
    let oldest = 100;
    h.addEventListener('war-chat-load-older', () => {
      h.loadingOlder = true;
      setTimeout(() => {
        oldest -= 10;
        h.messages = [...make(oldest, 10), ...h.messages];
        h.loadingOlder = false;
        h.hasOlder = oldest > 0;
      }, 600);
    });
  },
});
