import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A07-F08",
  title: "Progress for long-running tools",
  description: "A determinate or indeterminate progress bar for a tool that takes a while.",
  expectedBehavior: "The bar advances to 100%; without a value it is indeterminate.",
  tag: "war-chat-progress",
  attributes: [["label","Indexing"]] as const,
  render(target, values) {
    void values;
    const p = mount<HTMLElement & { value: number | undefined }>(target, 'war-chat-progress', { label: 'Indexing', value: 0 });
    mount(target, 'war-chat-progress', { label: 'Waiting' });
    const t = setInterval(() => { p.value = Math.min(1, (p.value ?? 0) + 0.1); if (p.value >= 1) clearInterval(t); }, 400);
  },
});
