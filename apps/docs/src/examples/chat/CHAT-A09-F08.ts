import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A09-F08",
  title: "Performance budget for long conversations",
  description: "The component reports how many rows are mounted so a budget can be checked; 10000 messages stay under the budget.",
  expectedBehavior: "The status reports within budget for 10000 messages.",
  tag: "war-chat-history",
  attributes: [] as const,
  render(target, values) {
    void values;
    const msgs = Array.from({ length: 10000 }, (_, i) => ({ id: 'm' + i, role: 'assistant', status: 'complete', parts: [{ type: 'text', text: 'Message ' + i }] }));
    const out = status(target);
    const h = mount<HTMLElement & { stats: { mounted: number; withinBudget: boolean } }>(target, 'war-chat-history', { messages: msgs });
    h.addEventListener('war-chat-history-window', () => {
      out.textContent = h.stats.mounted + ' rows mounted, within budget: ' + h.stats.withinBudget;
    });
  },
});
