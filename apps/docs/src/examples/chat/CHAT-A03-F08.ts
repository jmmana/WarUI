import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A03-F08",
  title: "Busy state and send queue",
  description: "Prompts sent while the assistant is busy wait in a queue the reader can edit; they run in order.",
  expectedBehavior: "Queued prompts appear with a remove button.",
  tag: "war-chat-queue",
  attributes: [] as const,
  render(target, values) {
    void values;
    const q = mount<HTMLElement & { items: string[] }>(target, 'war-chat-queue', { items: ['Summarize it', 'Now in Spanish'] });
    q.addEventListener('war-chat-queue-remove', (e) => { const i = (e as CustomEvent<{ index: number }>).detail.index; q.items = q.items.filter((_, n) => n !== i); });
  },
});
