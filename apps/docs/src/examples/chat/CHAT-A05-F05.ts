import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A05-F05",
  title: "Attachments: pick, paste and drop",
  description: "Attach files with a button, by pasting or by dropping them. Accepted files are reported to the host, which keeps the list.",
  expectedBehavior: "Picked, pasted or dropped files appear as chips; each chip has a remove button.",
  tag: "war-chat-attachments",
  attributes: [["accept","image/*,.pdf"],["max-count","4"]] as const,
  render(target, values) {
    void values;
    const out = status(target, 'Pick, paste or drop files.');
    const el = mount<HTMLElement & { items: unknown[] }>(target, 'war-chat-attachments', { accept: 'image/*,.pdf,.txt', maxCount: 4, items: [] });
    let n = 0;
    el.addEventListener('war-chat-attach', (e) => {
      const files = (e as CustomEvent<{ files: File[] }>).detail.files;
      el.items = [...el.items, ...files.map((f) => ({ id: 'f' + (n += 1), name: f.name, size: f.size, type: f.type }))];
      out.textContent = el.items.length + ' attached.';
    });
    el.addEventListener('war-chat-attach-remove', (e) => {
      const id = (e as CustomEvent<{ id: string }>).detail.id;
      el.items = (el.items as { id: string }[]).filter((i) => i.id !== id);
      out.textContent = el.items.length + ' attached.';
    });
  },
});
