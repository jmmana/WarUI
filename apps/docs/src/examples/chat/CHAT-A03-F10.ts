import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A03-F10",
  title: "Stream metrics",
  description: "Time to first token, token count and tokens per second of the last answer.",
  expectedBehavior: "The line shows the three figures for a scripted stream.",
  tag: "war-chat-metrics",
  attributes: [] as const,
  async render(target, values) {
    void values;
    const { warChatExtras } = await import('@warlockcode/warui');
    const m = warChatExtras.createStreamMetrics();
    const el = mount<HTMLElement & { metrics: unknown }>(target, 'war-chat-metrics');
    let n = 0;
    const t = setInterval(() => { m.token(3); el.metrics = m.snapshot(); if ((n += 1) >= 12) clearInterval(t); }, 150);
  },
});
