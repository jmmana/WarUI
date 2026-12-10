import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A05-F08",
  title: "Length counter and limit",
  description: "A character counter that turns to a warning near the limit and announces only when the limit is crossed.",
  expectedBehavior: "Typing updates the remaining count; the counter changes state near and over the limit.",
  tag: "war-chat-counter",
  attributes: [["limit","100"],["warn-at","20"]] as const,
  controls: [{"name":"limit","label":"Limit","type":"number","default":100,"min":10,"max":500}],
  render(target, values) {
    void values;
    const field = target.ownerDocument.createElement('textarea');
    field.setAttribute('aria-label', 'Message');
    const counter = mount<HTMLElement & { value: string }>(target, 'war-chat-counter', { limit: Number(values.limit), warnAt: 20, value: '' });
    field.addEventListener('input', () => { counter.value = field.value; });
    target.prepend(field);
  },
});
