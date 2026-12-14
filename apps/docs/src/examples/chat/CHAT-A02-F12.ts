import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A02-F12",
  title: "Completion and settle transition",
  description: "When an answer completes it settles with a short transition. Reduced motion removes it.",
  expectedBehavior: "Replay plays a short settle; with reduced motion nothing moves.",
  tag: "war-chat-bubble",
  attributes: [["settle",true]] as const,
  render(target, values) {
    void values;
    const b = mount(target, 'war-chat-bubble', { textContent: 'The finished answer.' });
    button(target, 'Replay', () => { b.removeAttribute('settle'); void b.offsetWidth; b.setAttribute('settle', ''); });
  },
});
