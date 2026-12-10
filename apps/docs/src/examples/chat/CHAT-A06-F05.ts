import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A06-F05",
  title: "Feedback: thumbs and reason",
  description: "Thumbs up and down with an optional reason after a thumbs down. Pressing the active thumb clears the rating.",
  expectedBehavior: "Each press fires war-chat-feedback; with ask-reason a thumbs down offers reasons first.",
  tag: "war-chat-feedback",
  attributes: [["message-id","a1"],["ask-reason",true]] as const,
  controls: [{"name":"askReason","label":"Ask for a reason","type":"checkbox","default":true}],
  render(target, values) {
    void values;
    const out = status(target, 'No rating yet.');
    const fb = mount(target, 'war-chat-feedback', { messageId: 'a1' }, { 'ask-reason': Boolean(values.askReason) });
    fb.addEventListener('war-chat-feedback', (e) => {
      out.textContent = 'Rating: ' + JSON.stringify((e as CustomEvent).detail);
    });
  },
});
