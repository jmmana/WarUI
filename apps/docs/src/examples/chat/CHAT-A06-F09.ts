import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A06-F09",
  title: "Quote selection into the composer",
  description: "Select text inside an answer and a Quote button appears; the event carries the text as a markdown blockquote for the composer.",
  expectedBehavior: "Selecting text in the answer shows Quote; pressing it reports the blockquote.",
  tag: "war-chat-quote",
  attributes: [["target","#answer"]] as const,
  render(target, values) {
    void values;
    const p = target.ownerDocument.createElement('p');
    p.id = 'answer';
    p.textContent = 'Select any part of this sentence to quote it into your next message.';
    target.append(p);
    const out = status(target, 'Select some text.');
    const q = mount(target, 'war-chat-quote', { target: '#answer' });
    q.addEventListener('war-chat-quote', (e) => {
      out.textContent = JSON.stringify((e as CustomEvent<{ markdown: string }>).detail.markdown);
    });
  },
});
