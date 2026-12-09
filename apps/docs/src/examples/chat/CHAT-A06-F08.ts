import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A06-F08",
  title: "Read aloud",
  description: "Reads the answer with the browser speech engine, sentence by sentence, so it stops quickly. Hidden when speech is unavailable.",
  expectedBehavior: "The button toggles reading and the events report start and end.",
  tag: "war-chat-read-aloud",
  attributes: [["text","A short answer to read."],["rate","1"]] as const,
  controls: [{"name":"rate","label":"Rate","type":"number","default":1,"min":0.5,"max":2}],
  render(target, values) {
    void values;
    const out = status(target, 'Idle.');
    const el = mount(target, 'war-chat-read-aloud', { text: 'A web component is a reusable element. It has its own markup and styles.', rate: Number(values.rate) });
    el.addEventListener('war-chat-read-start', () => { out.textContent = 'Reading...'; });
    el.addEventListener('war-chat-read-end', () => { out.textContent = 'Stopped.'; });
  },
});
