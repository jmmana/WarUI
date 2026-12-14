import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A11-F05",
  title: "Keyboard shortcuts",
  description: "Global shortcuts with a help dialog opened by ?. Shortcuts are ignored while typing in a field.",
  expectedBehavior: "Press ? outside a field to see the list; Escape closes it.",
  tag: "war-chat-shortcuts",
  attributes: [] as const,
  render(target, values) {
    void values;
    const out = status(target, 'Press ? for help.');
    const s = mount(target, 'war-chat-shortcuts');
    s.addEventListener('war-chat-shortcut', (e) => { out.textContent = 'Action: ' + (e as CustomEvent<{ action: string }>).detail.action; });
  },
});
