import {
  composerExample,
  composerSource,
  makeComposer,
  status,
} from '../../lib/chat-example.js';

void status;

export default composerExample(
  {
    featureId: 'CHAT-A05-F03',
    title: 'Send and stop button',
    description:
      'The send button is disabled for an empty draft and becomes Stop while busy. It can be replaced through the send slot.',
    expectedBehavior:
      'Send then Stop cross-fade; Stop stays enabled while busy and fires war-chat-stop.',
    controls: [[]],
    render(target, values) {
      const out = status(target);
      const c = makeComposer(target);
      c.addEventListener('war-chat-send', () => {
        c.busy = true;
        out.textContent = 'Generating...';
      });
      c.addEventListener('war-chat-stop', () => {
        c.busy = false;
        out.textContent = 'Stopped.';
      });
    },
  },
  (frame) => composerSource(frame),
);
