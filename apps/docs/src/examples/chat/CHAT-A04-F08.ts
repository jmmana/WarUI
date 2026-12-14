import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A04-F08",
  title: "Math rendering hook",
  description: "A renderer registered by the host (KaTeX, MathJax) draws formulas. Without one the source is shown as text.",
  expectedBehavior: "The formula appears as text, or through the renderer when registered.",
  tag: "war-chat-math",
  attributes: [["source","E = mc^2"]] as const,
  async render(target, values) {
    void values;
    mount(target, 'war-chat-math', { source: 'E = mc^2', display: true });
  },
});
