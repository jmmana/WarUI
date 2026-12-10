import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A02-F10",
  title: "Optimistic send transition",
  description: "A sent message shows immediately as pending and settles when the host confirms it.",
  expectedBehavior: "The bubble is dimmed and busy until Confirm is pressed.",
  tag: "war-chat-bubble",
  attributes: [["pending",true]] as const,
  render(target, values) {
    void values;
    const b = mount(target, 'war-chat-bubble', { roleKind: 'user', pending: true, textContent: 'Sending...' });
    button(target, 'Confirm', () => { b.removeAttribute('pending'); b.setAttribute('settle', ''); b.textContent = 'Sent'; });
  },
});
