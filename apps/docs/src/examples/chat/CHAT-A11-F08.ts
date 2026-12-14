import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A11-F08",
  title: "High contrast and forced colors",
  description: "Bubbles and buttons switch to system colors and visible borders under forced-colors mode.",
  expectedBehavior: "In Windows high contrast mode the bubble keeps a visible border and text.",
  tag: "war-chat-bubble",
  attributes: [["role-kind","user"]] as const,
  render(target, values) {
    void values;
    mount(target, 'war-chat-bubble', { roleKind: 'assistant', textContent: 'Readable in high contrast.' });
    mount(target, 'war-chat-feedback');
  },
});
