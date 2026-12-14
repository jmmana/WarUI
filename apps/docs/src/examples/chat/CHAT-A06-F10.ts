import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A06-F10",
  title: "Export conversation",
  description: "Serializes the conversation as markdown, JSON, text or HTML. The event is cancelable so the host can send the file elsewhere.",
  expectedBehavior: "Pressing Export reports the serialized text in the selected format.",
  tag: "war-chat-export",
  attributes: [["format","markdown"]] as const,
  controls: [{"name":"format","label":"Format","type":"select","default":"markdown","options":[{"value":"markdown","label":"markdown"},{"value":"json","label":"json"},{"value":"text","label":"text"},{"value":"html","label":"html"}]}],
  render(target, values) {
    void values;
    const out = target.ownerDocument.createElement('pre');
    const el = mount(target, 'war-chat-export', { messages: sampleMessages, format: String(values.format) });
    el.addEventListener('war-chat-export', (e) => {
      e.preventDefault();
      out.textContent = (e as CustomEvent<{ content: string }>).detail.content;
    });
    target.append(out);
  },
});
