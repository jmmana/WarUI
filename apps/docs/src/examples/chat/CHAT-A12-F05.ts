import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A12-F05",
  title: "Bubble styling",
  description: "Message bubbles with filled, outlined and plain variants, an optional tail and theming tokens for background, color, radius and width.",
  expectedBehavior: "Variants and the tail change the look; tokens override it.",
  tag: "war-chat-bubble",
  attributes: [["variant","filled"],["tail",true]] as const,
  controls: [{"name":"variant","label":"Variant","type":"select","default":"filled","options":[{"value":"filled","label":"filled"},{"value":"outlined","label":"outlined"},{"value":"plain","label":"plain"}]}],
  render(target, values) {
    void values;
    mount(target, 'war-chat-bubble', { roleKind: 'user', variant: String(values.variant), tail: true, textContent: 'A user message' });
    mount(target, 'war-chat-bubble', { variant: String(values.variant), tail: true, textContent: 'An assistant answer' });
  },
});
