import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A05-F06",
  title: "Attachment validation and upload progress",
  description: "Files are checked against type, size and count before they are accepted. The host reports upload progress and errors on each attachment.",
  expectedBehavior: "Rejected files explain why in a live region; progress bars advance; a failed upload shows an alert.",
  tag: "war-chat-attachments",
  attributes: [["accept",".txt,.pdf"],["max-size","1048576"],["max-count","3"]] as const,
  controls: [{"name":"maxSize","label":"Max size (KB)","type":"number","default":1024,"min":1,"max":10240}],
  render(target, values) {
    void values;
    const el = mount<HTMLElement & { items: Record<string, unknown>[] }>(target, 'war-chat-attachments', { accept: '.txt,.pdf', maxSize: Number(values.maxSize) * 1024, maxCount: 3, items: [
      { id: 'a', name: 'notes.txt', size: 2048, type: 'text/plain', progress: 0.4 },
      { id: 'b', name: 'broken.pdf', size: 4096, type: 'application/pdf', progress: 1, error: 'network' },
    ] });
    const timer = setInterval(() => {
      el.items = el.items.map((i) => (i.id === 'a' && (i.progress as number) < 1 ? { ...i, progress: Math.min(1, (i.progress as number) + 0.1) } : i));
    }, 600);
    el.addEventListener('war-chat-attach-remove', (e) => {
      const id = (e as CustomEvent<{ id: string }>).detail.id;
      el.items = el.items.filter((i) => i.id !== id);
    });
    new MutationObserver(() => { if (!el.isConnected) clearInterval(timer); }).observe(target, { childList: true });
  },
});
